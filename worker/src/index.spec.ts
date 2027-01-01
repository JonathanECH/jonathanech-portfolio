import type { ExecutionContext } from '@cloudflare/workers-types'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { themeTokenMatches } from './index'

type WorkerEnv = Parameters<typeof worker.fetch>[1]

const CONTEXT = {} as ExecutionContext
const ADMIN_TOKEN = 'test-admin-token'

function createEnv(storedTheme: string | null = null, token: string = ADMIN_TOKEN) {
  const store = new Map<string, string>()
  if (storedTheme) {
    store.set('theme', storedTheme)
  }

  const get = vi.fn(async (key: string) => store.get(key) ?? null)
  const put = vi.fn(async (key: string, value: string) => {
    store.set(key, value)
  })

  const env = {
    THEME_STATE: { get, put },
    THEME_ADMIN_TOKEN: token,
    PUBLIC_SITE_ORIGIN: 'https://origin.test',
  } as unknown as WorkerEnv

  return { env, get, put, store }
}

function htmlResponse(): Response {
  return new Response('<!doctype html><html><body>origin html</body></html>', {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=604800, stale-while-revalidate=86400',
    },
  })
}

function postTheme(
  env: WorkerEnv,
  body: unknown,
  authorization?: string,
): Promise<Response> {
  return worker.fetch(
    new Request('https://worker.test/api/admin/theme', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(authorization ? { authorization } : {}),
      },
      body: JSON.stringify(body),
    }),
    env,
    CONTEXT,
  )
}

describe('theme worker', () => {
  let originFetch: ReturnType<typeof vi.fn>

  beforeEach(() => {
    originFetch = vi.fn(async () => htmlResponse())
    vi.stubGlobal('fetch', originFetch)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('passes Vercel HTML through and defaults the cookie when KV is empty', async () => {
    const { env, get, put } = createEnv(null)

    const response = await worker.fetch(
      new Request('https://worker.test/?from=home'),
      env,
      CONTEXT,
    )

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('origin html')
    expect(response.headers.get('set-cookie')).toBe('ech_theme=default; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
    expect(get).toHaveBeenCalledWith('theme')
    expect(put).not.toHaveBeenCalled()

    const upstream = originFetch.mock.calls[0]?.[0] as Request
    expect(new URL(upstream.url).origin).toBe('https://origin.test')
    expect(new URL(upstream.url).search).toBe('?from=home')
  })

  it('fixes the cookie from KV when the global theme is christmas', async () => {
    const { env } = createEnv('christmas')

    const response = await worker.fetch(new Request('https://worker.test/'), env, CONTEXT)

    expect(response.status).toBe(200)
    expect(response.headers.get('set-cookie')).toBe('ech_theme=christmas; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
  })

  it('ignores an invalid KV value and uses the default theme', async () => {
    const { env } = createEnv('halloween')

    const response = await worker.fetch(new Request('https://worker.test/'), env, CONTEXT)

    expect(response.headers.get('set-cookie')).toBe('ech_theme=default; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
  })

  it('does not let a shared cache freeze the theme cookie', async () => {
    const { env } = createEnv('christmas')

    const response = await worker.fetch(
      new Request('https://worker.test/proyectos/clima-vue'),
      env,
      CONTEXT,
    )

    expect(response.headers.get('set-cookie')).toBe('ech_theme=christmas; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
    expect(response.headers.get('cache-control')).toBe('private, no-cache')
  })

  it('rejects admin API requests other than POST without proxying them', async () => {
    const { env, put } = createEnv('default')

    for (const method of ['GET', 'HEAD']) {
      const response = await worker.fetch(
        new Request('https://worker.test/api/admin/theme', { method }),
        env,
        CONTEXT,
      )

      expect(response.status, method).toBe(401)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(put).not.toHaveBeenCalled()
      expect(originFetch).not.toHaveBeenCalled()
    }
  })

  it('rejects a missing token without writing to KV', async () => {
    const { env, put } = createEnv('default')

    const response = await postTheme(env, { theme: 'christmas' })

    expect(response.status).toBe(401)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(put).not.toHaveBeenCalled()
    expect(originFetch).not.toHaveBeenCalled()
  })

  it('rejects a wrong token of the same length without writing to KV', async () => {
    const { env, put } = createEnv('default')

    const response = await postTheme(env, { theme: 'christmas' }, 'Bearer test-admin-tokeN')

    expect(response.status).toBe(401)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(put).not.toHaveBeenCalled()
  })

  it('updates KV and returns 204 for an authorized enum value', async () => {
    const { env, put } = createEnv('default')

    const response = await postTheme(env, { theme: 'christmas' }, `Bearer ${ADMIN_TOKEN}`)

    expect(response.status).toBe(204)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('set-cookie')).toBe(
      'ech_theme=christmas; Path=/; Max-Age=31536000; SameSite=Lax; Secure',
    )
    expect(put).toHaveBeenCalledWith('theme', 'christmas')
  })

  it('rejects a value outside the enum without writing to KV', async () => {
    const { env, put } = createEnv('default')

    const response = await postTheme(env, { theme: 'halloween' }, `Bearer ${ADMIN_TOKEN}`)

    expect(response.status).toBe(422)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(put).not.toHaveBeenCalled()
  })

  it('serves a noindex, no-store admin form that never contains the token', async () => {
    const { env } = createEnv('default', 'super-secret-admin-token')

    const response = await worker.fetch(
      new Request('https://worker.test/admin/theme'),
      env,
      CONTEXT,
    )
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('set-cookie')).toBe('ech_theme=default; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
    expect(response.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('DENY')
    expect(response.headers.get('referrer-policy')).toBe('no-referrer')
    expect(response.headers.get('permissions-policy')).toBe(
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    )
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow')

    const csp = response.headers.get('content-security-policy') ?? ''
    const nonceMatch = /script-src 'nonce-([^']+)'/.exec(csp)
    expect(nonceMatch).not.toBeNull()
    const nonce = nonceMatch![1]!
    expect(csp).toBe(
      `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
    )
    expect(html).toContain(`<style nonce="${nonce}">`)
    expect(html).toContain(`<script nonce="${nonce}">`)
    expect(html).toContain('name="robots" content="noindex, nofollow"')
    expect(html).not.toContain('super-secret-admin-token')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('disabled')
    expect(html).toContain('/api/admin/theme')
    expect(originFetch).not.toHaveBeenCalled()
  })

  it('generates a fresh CSP nonce on every /admin/theme request', async () => {
    const { env } = createEnv('default')

    const first = await worker.fetch(new Request('https://worker.test/admin/theme'), env, CONTEXT)
    const second = await worker.fetch(new Request('https://worker.test/admin/theme'), env, CONTEXT)

    const firstNonce = /script-src 'nonce-([^']+)'/.exec(
      first.headers.get('content-security-policy') ?? '',
    )?.[1]
    const secondNonce = /script-src 'nonce-([^']+)'/.exec(
      second.headers.get('content-security-policy') ?? '',
    )?.[1]

    expect(firstNonce).toBeTruthy()
    expect(secondNonce).toBeTruthy()
    expect(firstNonce).not.toBe(secondNonce)
  })

  it('blocks protocol-relative SSRF paths such as //evil.example/test', async () => {
    const { env, get } = createEnv('default')

    const response = await worker.fetch(
      new Request('https://worker.test//evil.example/test'),
      env,
      CONTEXT,
    )

    expect(response.status).toBe(400)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(originFetch).not.toHaveBeenCalled()
    expect(get).not.toHaveBeenCalled()
  })

  it('returns 405 Method Not Allowed for unsupported methods on /admin/theme and public routes', async () => {
    const { env, get } = createEnv('default')

    const adminPost = await worker.fetch(
      new Request('https://worker.test/admin/theme', { method: 'POST' }),
      env,
      CONTEXT,
    )
    expect(adminPost.status).toBe(405)
    expect(adminPost.headers.get('allow')).toBe('GET, HEAD')
    expect(adminPost.headers.get('cache-control')).toBe('no-store')
    expect(adminPost.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
    expect(adminPost.headers.get('x-content-type-options')).toBe('nosniff')

    const publicPost = await worker.fetch(
      new Request('https://worker.test/proyectos/clima-vue', { method: 'POST' }),
      env,
      CONTEXT,
    )
    expect(publicPost.status).toBe(405)
    expect(publicPost.headers.get('allow')).toBe('GET, HEAD')
    expect(publicPost.headers.get('cache-control')).toBe('no-store')
    expect(publicPost.headers.get('x-content-type-options')).toBe('nosniff')

    const publicDelete = await worker.fetch(
      new Request('https://worker.test/', { method: 'DELETE' }),
      env,
      CONTEXT,
    )
    expect(publicDelete.status).toBe(405)
    expect(originFetch).not.toHaveBeenCalled()
    expect(get).not.toHaveBeenCalled()
  })

  it('allows POST on /_vercel/insights/ routes in the public proxy', async () => {
    originFetch.mockResolvedValueOnce(
      new Response(null, {
        status: 202,
        headers: { 'content-type': 'text/plain' },
      }),
    )
    const { env, get } = createEnv('default')

    const response = await worker.fetch(
      new Request('https://worker.test/_vercel/insights/view', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ o: 'https://jonathanech.dev/' }),
      }),
      env,
      CONTEXT,
    )

    expect(response.status).toBe(202)
    expect(originFetch).toHaveBeenCalledTimes(1)
    const upstream = originFetch.mock.calls[0]?.[0] as Request
    expect(upstream.method).toBe('POST')
    expect(new URL(upstream.url).origin).toBe('https://origin.test')
    expect(new URL(upstream.url).pathname).toBe('/_vercel/insights/view')
    expect(get).not.toHaveBeenCalled()
  })

  it('rejects oversized payloads on POST /_vercel/insights/* with 413', async () => {
    const { env } = createEnv('default')
    const oversized = 'x'.repeat(33 * 1024)

    const response = await worker.fetch(
      new Request('https://worker.test/_vercel/insights/view', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: oversized,
      }),
      env,
      CONTEXT,
    )

    expect(response.status).toBe(413)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(originFetch).not.toHaveBeenCalled()
  })

  it('strips Authorization and Cookie headers before forwarding to the static origin', async () => {
    const { env } = createEnv('default')

    await worker.fetch(
      new Request('https://worker.test/', {
        headers: {
          authorization: 'Bearer secret-token',
          cookie: 'ech_theme=christmas; session=abc',
          'accept-language': 'es-ES',
        },
      }),
      env,
      CONTEXT,
    )

    const upstream = originFetch.mock.calls[0]?.[0] as Request
    expect(upstream.headers.get('authorization')).toBeNull()
    expect(upstream.headers.get('cookie')).toBeNull()
    expect(upstream.headers.get('accept-language')).toBe('es-ES')
  })

  it('rejects oversized payloads on /api/admin/theme with 413 Payload too large', async () => {
    const { env, put } = createEnv('default')
    const oversizedBody = JSON.stringify({ theme: 'christmas', pad: 'x'.repeat(600) })

    const withContentLength = await worker.fetch(
      new Request('https://worker.test/api/admin/theme', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'content-length': String(oversizedBody.length),
          authorization: `Bearer ${ADMIN_TOKEN}`,
        },
        body: oversizedBody,
      }),
      env,
      CONTEXT,
    )

    expect(withContentLength.status).toBe(413)
    expect(withContentLength.headers.get('cache-control')).toBe('no-store')
    expect(withContentLength.headers.get('x-content-type-options')).toBe('nosniff')
    expect(withContentLength.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )

    const withoutContentLength = await worker.fetch(
      new Request('https://worker.test/api/admin/theme', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ADMIN_TOKEN}`,
        },
        body: oversizedBody,
      }),
      env,
      CONTEXT,
    )

    expect(withoutContentLength.status).toBe(413)
    expect(withoutContentLength.headers.get('cache-control')).toBe('no-store')
    expect(put).not.toHaveBeenCalled()
  })

  it('does not query KV when the upstream response is not HTML', async () => {
    originFetch.mockResolvedValueOnce(
      new Response('console.log("asset")', {
        status: 200,
        headers: {
          'content-type': 'application/javascript; charset=utf-8',
          'cache-control': 'public, max-age=31536000, immutable',
        },
      }),
    )
    const { env, get } = createEnv('christmas')

    const response = await worker.fetch(
      new Request('https://worker.test/assets/app.js'),
      env,
      CONTEXT,
    )

    expect(response.status).toBe(200)
    expect(response.headers.get('set-cookie')).toBeNull()
    expect(response.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect(get).not.toHaveBeenCalled()
  })

  it('includes security headers on 401 and 422 admin API error responses', async () => {
    const { env } = createEnv('default')

    const unauthorized = await postTheme(env, { theme: 'christmas' })
    expect(unauthorized.status).toBe(401)
    expect(unauthorized.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
    expect(unauthorized.headers.get('x-content-type-options')).toBe('nosniff')
    expect(unauthorized.headers.get('cache-control')).toBe('no-store')

    const invalid = await postTheme(env, { theme: 'halloween' }, `Bearer ${ADMIN_TOKEN}`)
    expect(invalid.status).toBe(422)
    expect(invalid.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
    expect(invalid.headers.get('x-content-type-options')).toBe('nosniff')
    expect(invalid.headers.get('cache-control')).toBe('no-store')
  })

  it('hashes both tokens before comparing so length cannot short-circuit', async () => {
    const digest = vi.spyOn(crypto.subtle, 'digest')

    expect(await themeTokenMatches('short', 'a-much-longer-token')).toBe(false)
    expect(digest).toHaveBeenCalledTimes(2)

    digest.mockClear()
    expect(await themeTokenMatches(ADMIN_TOKEN, ADMIN_TOKEN)).toBe(true)
    expect(digest).toHaveBeenCalledTimes(2)
  })

  it('falls back to the default theme when KV read throws', async () => {
    const { env, get } = createEnv('christmas')
    get.mockRejectedValueOnce(new Error('KV unavailable'))

    const response = await worker.fetch(new Request('https://worker.test/'), env, CONTEXT)

    expect(response.status).toBe(200)
    expect(response.headers.get('set-cookie')).toBe(
      'ech_theme=default; Path=/; Max-Age=31536000; SameSite=Lax; Secure',
    )
    expect(get).toHaveBeenCalledWith('theme')
  })

  it('returns 502 Bad Gateway with security headers when upstream fetch fails', async () => {
    originFetch.mockRejectedValueOnce(new Error('network failure'))
    const { env } = createEnv('default')

    const response = await worker.fetch(new Request('https://worker.test/'), env, CONTEXT)

    expect(response.status).toBe(502)
    expect(await response.text()).toBe('Bad Gateway')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
  })

  it('returns 504 Gateway Timeout with security headers when upstream fetch times out', async () => {
    const timeoutError = new Error('The operation timed out')
    timeoutError.name = 'TimeoutError'
    originFetch.mockRejectedValueOnce(timeoutError)
    const { env } = createEnv('default')

    const response = await worker.fetch(new Request('https://worker.test/'), env, CONTEXT)

    expect(response.status).toBe(504)
    expect(await response.text()).toBe('Gateway Timeout')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('strict-transport-security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
  })

  it('passes an AbortSignal to upstream fetch', async () => {
    const { env } = createEnv('default')

    await worker.fetch(new Request('https://worker.test/'), env, CONTEXT)

    const init = originFetch.mock.calls[0]?.[1] as RequestInit | undefined
    expect(init?.signal).toBeInstanceOf(AbortSignal)
  })
})
