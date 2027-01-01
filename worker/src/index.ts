import type { ExecutionContext, ExportedHandler, KVNamespace } from '@cloudflare/workers-types'

export interface Env {
  THEME_STATE: KVNamespace
  THEME_ADMIN_TOKEN: string
  PUBLIC_SITE_ORIGIN?: string
}

type Theme = 'default' | 'christmas'

const THEME_KEY = 'theme'
const THEME_COOKIE = 'ech_theme'
const THEMES: readonly Theme[] = ['default', 'christmas']
const NO_STORE = 'no-store'
// The cookie is per-visitor state: HTML that carries it must never be shared-cached.
const HTML_CACHE_CONTROL = 'private, no-cache'
// Mobile browsers drop session cookies when the tab is closed; keep the admin choice.
const THEME_COOKIE_MAX_AGE = 31536000
const MAX_THEME_BODY_BYTES = 512
const MAX_INSIGHTS_BODY_BYTES = 32 * 1024
const UPSTREAM_TIMEOUT_MS = 10_000

const BASE_SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

function generateNonce(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary)
}

function withSecurityHeaders(response: Response, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(BASE_SECURITY_HEADERS)) {
    headers.set(key, value)
  }
  if (extraHeaders) {
    new Headers(extraHeaders).forEach((value, key) => {
      headers.set(key, value)
    })
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function themeCookie(theme: Theme): string {
  return `${THEME_COOKIE}=${theme}; Path=/; Max-Age=${THEME_COOKIE_MAX_AGE}; SameSite=Lax; Secure`
}

function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value)
}

/** Hashes both inputs so a wrong length cannot short-circuit the comparison. */
export async function themeTokenMatches(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder()
  const [providedDigest, expectedDigest] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ])

  const providedBytes = new Uint8Array(providedDigest)
  const expectedBytes = new Uint8Array(expectedDigest)
  let difference = 0

  for (let index = 0; index < providedBytes.length; index += 1) {
    difference |= providedBytes[index]! ^ expectedBytes[index]!
  }

  return difference === 0
}

async function readTheme(env: Env): Promise<Theme> {
  try {
    const stored = await env.THEME_STATE.get(THEME_KEY)
    return isTheme(stored) ? stored : 'default'
  } catch {
    return 'default'
  }
}

function withThemeCookie(
  response: Response,
  theme: Theme,
  cacheControl = HTML_CACHE_CONTROL,
): Response {
  const headers = new Headers(response.headers)
  headers.set('Set-Cookie', themeCookie(theme))
  headers.set('Cache-Control', cacheControl)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function withNoStore(response: Response): Response {
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', NO_STORE)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function isHtml(response: Response): boolean {
  return (response.headers.get('content-type') ?? '').toLowerCase().includes('text/html')
}

async function readBoundedBody(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; body: Uint8Array } | { ok: false }> {
  const contentLengthHeader = request.headers.get('content-length')
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader)
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return { ok: false }
    }
  }

  if (!request.body) {
    return { ok: true, body: new Uint8Array(0) }
  }

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        break
      }
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel()
        return { ok: false }
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }

  return { ok: true, body: merged }
}

async function proxy(request: Request, env: Env): Promise<Response> {
  const allowedOrigin = new URL(env.PUBLIC_SITE_ORIGIN ?? 'https://jonathanech.dev')
  const incoming = new URL(request.url)

  if (incoming.pathname.startsWith('//')) {
    return invalidThemeResponse(400, 'Bad Request')
  }

  const target = new URL(allowedOrigin.origin)
  target.pathname = incoming.pathname
  target.search = incoming.search

  if (target.origin !== allowedOrigin.origin) {
    return invalidThemeResponse(400, 'Bad Request')
  }

  const headers = new Headers(request.headers)
  headers.delete('host')
  headers.delete('authorization')
  headers.delete('cookie')

  let body: BodyInit | null = null
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const result = await readBoundedBody(request, MAX_INSIGHTS_BODY_BYTES)
    if (!result.ok) {
      return invalidThemeResponse(413, 'Payload too large')
    }
    body = result.body
  }

  const upstream = new Request(target.toString(), {
    method: request.method,
    headers,
    body,
    redirect: 'manual',
  })

  try {
    return await fetch(upstream, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) })
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'TimeoutError'
    return invalidThemeResponse(
      isTimeout ? 504 : 502,
      isTimeout ? 'Gateway Timeout' : 'Bad Gateway',
    )
  }
}

function invalidThemeResponse(status: number, message: string): Response {
  return withSecurityHeaders(
    withNoStore(
      new Response(message, {
        status,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      }),
    ),
  )
}

function methodNotAllowedResponse(allow: string): Response {
  return withSecurityHeaders(
    withNoStore(
      new Response('Method Not Allowed', {
        status: 405,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          Allow: allow,
        },
      }),
    ),
  )
}

function unauthorizedResponse(): Response {
  return withSecurityHeaders(
    withNoStore(
      new Response('Unauthorized', {
        status: 401,
        headers: { 'WWW-Authenticate': 'Bearer' },
      }),
    ),
  )
}

async function handleThemeUpdate(request: Request, env: Env): Promise<Response> {
  const authorization = request.headers.get('authorization') ?? ''
  const bearer = /^Bearer (.+)$/.exec(authorization)?.[1] ?? ''
  const expected = env.THEME_ADMIN_TOKEN

  if (!expected || !(await themeTokenMatches(bearer, expected))) {
    return unauthorizedResponse()
  }

  const bodyResult = await readBoundedBody(request, MAX_THEME_BODY_BYTES)
  if (!bodyResult.ok) {
    return invalidThemeResponse(413, 'Payload too large')
  }

  const rawBody = new TextDecoder().decode(bodyResult.body)

  let payload: unknown
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return invalidThemeResponse(422, 'Invalid JSON body')
  }

  const theme =
    payload && typeof payload === 'object' ? (payload as { theme?: unknown }).theme : undefined

  if (!isTheme(theme)) {
    return invalidThemeResponse(422, 'Invalid theme value')
  }

  await env.THEME_STATE.put(THEME_KEY, theme)
  return withSecurityHeaders(withThemeCookie(new Response(null, { status: 204 }), theme, NO_STORE))
}

function adminForm(theme: Theme): Response {
  const nonce = generateNonce()
  const csp = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    `style-src 'nonce-${nonce}'`,
    "connect-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ')

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="color-scheme" content="dark" />
    <title>Tema global — Jonathan ECH</title>
    <style nonce="${nonce}">
      :root { color-scheme: dark; font-family: ui-monospace, monospace; background: #0b0e14; color: #fff; }
      body { max-width: 36rem; margin: 4rem auto; padding: 0 1.25rem; line-height: 1.6; }
      fieldset { border: 1px solid #334155; border-radius: 0.75rem; padding: 1rem; }
      input, button { font: inherit; padding: 0.6rem 0.8rem; }
      button { cursor: pointer; margin-right: 0.5rem; }
      button:disabled { cursor: wait; opacity: 0.6; }
      #status { min-height: 1.5rem; margin-top: 1rem; }
    </style>
  </head>
  <body>
    <h1>Tema global del portafolio</h1>
    <p>Estado actual: <strong>${theme}</strong>. El cambio afecta a todos los visitantes sin deploy. En este dispositivo es inmediato; en otros puede tardar hasta 60 s por la consistencia de KV.</p>
    <form id="theme-form">
      <label for="token">Token de administrador</label><br />
      <input id="token" name="token" type="password" autocomplete="off" required /><br /><br />
      <fieldset>
        <legend>Activar para todos</legend>
        <button type="submit" name="theme" value="default">Predeterminado</button>
        <button type="submit" name="theme" value="christmas">Navideño</button>
      </fieldset>
      <p id="status" role="status" aria-live="polite"></p>
    </form>
    <script nonce="${nonce}">
      const form = document.getElementById('theme-form')
      const status = document.getElementById('status')
      const token = document.getElementById('token')
      form.addEventListener('submit', async (event) => {
        event.preventDefault()
        const button = event.submitter
        const selected = button.value
        button.disabled = true
        button.setAttribute('aria-busy', 'true')
        status.textContent = 'Aplicando tema…'
        try {
          const response = await fetch('/api/admin/theme', {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              Authorization: 'Bearer ' + token.value,
            },
            body: JSON.stringify({ theme: selected }),
          })
          status.textContent = response.status === 204
            ? (selected === 'christmas' ? 'Tema navideño activado para todos.' : 'Tema predeterminado restaurado para todos.')
            : response.status === 401 ? 'Token no válido.' : 'No se pudo actualizar el tema.'
        } catch {
          status.textContent = 'No se pudo actualizar el tema.'
        } finally {
          button.disabled = false
          button.removeAttribute('aria-busy')
        }
      })
    </script>
  </body>
</html>
`

  return withSecurityHeaders(
    withNoStore(
      new Response(html, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      }),
    ),
    { 'Content-Security-Policy': csp },
  )
}

const worker = {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const path = new URL(request.url).pathname

    if (path === '/api/admin/theme') {
      return request.method === 'POST' ? handleThemeUpdate(request, env) : unauthorizedResponse()
    }

    if (path === '/admin/theme') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return methodNotAllowedResponse('GET, HEAD')
      }
      const theme = await readTheme(env)
      return withThemeCookie(adminForm(theme), theme, NO_STORE)
    }

    const isInsightsEndpoint = path.startsWith('/_vercel/insights/')
    const isAllowedPublicMethod =
      request.method === 'GET' ||
      request.method === 'HEAD' ||
      (request.method === 'POST' && isInsightsEndpoint)

    if (!isAllowedPublicMethod) {
      return methodNotAllowedResponse(isInsightsEndpoint ? 'GET, HEAD, POST' : 'GET, HEAD')
    }

    const response = await proxy(request, env)
    if (!isHtml(response)) {
      return response
    }

    const theme = await readTheme(env)
    return withThemeCookie(response, theme)
  },
} satisfies ExportedHandler<Env>

export default worker
