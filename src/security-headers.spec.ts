import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

interface VercelHeader {
  key: string
  value: string
}

interface VercelHeaderRule {
  source: string
  headers: VercelHeader[]
}

interface VercelConfig {
  headers?: VercelHeaderRule[]
}

const ROOT_DIR = resolve(import.meta.dirname, '..')

function readVercelConfig(): VercelConfig {
  return JSON.parse(readFileSync(resolve(ROOT_DIR, 'vercel.json'), 'utf8')) as VercelConfig
}

function getInlineScriptHash(): string {
  const html = readFileSync(resolve(ROOT_DIR, 'index.html'), 'utf8').replace(/\r\n/g, '\n')
  const matches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  expect(matches).toHaveLength(1)

  const scriptBody = matches[0]![1]!
  const digest = createHash('sha256').update(scriptBody, 'utf8').digest('base64')
  return `'sha256-${digest}'`
}

describe('vercel.json security headers', () => {
  it('defines global security headers on /(.*)', () => {
    const config = readVercelConfig()
    const globalRule = config.headers?.find((rule) => rule.source === '/(.*)')

    expect(globalRule).toBeDefined()

    const headerMap = new Map(globalRule!.headers.map((header) => [header.key, header.value]))

    expect(headerMap.get('Strict-Transport-Security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )
    expect(headerMap.get('X-Content-Type-Options')).toBe('nosniff')
    expect(headerMap.get('X-Frame-Options')).toBe('DENY')
    expect(headerMap.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(headerMap.get('Permissions-Policy')).toBe(
      'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    )

    const csp = headerMap.get('Content-Security-Policy')
    expect(csp).toBeDefined()
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("connect-src 'self' https://vitals.vercel-insights.com")
    expect(csp).toContain("object-src 'none'")
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("font-src 'self'")
  })

  it('keeps the CSP script-src SHA-256 hash synchronized with the inline script in index.html', () => {
    const config = readVercelConfig()
    const globalRule = config.headers?.find((rule) => rule.source === '/(.*)')
    const csp = globalRule?.headers.find((header) => header.key === 'Content-Security-Policy')?.value
    const expectedHash = getInlineScriptHash()

    expect(csp).toBeDefined()
    expect(csp).toContain(`script-src 'self' ${expectedHash}`)
  })
})
