import type { ResolvedLocale } from '@/types/portfolio'

export const EN_PATH_PREFIX = '/en'

export function isEnglishPath(path: string): boolean {
  return path === EN_PATH_PREFIX || path.startsWith(`${EN_PATH_PREFIX}/`)
}

/**
 * Maps a canonical Spanish path to its English counterpart and back.
 * Paths are expected without query or hash; callers append fragments themselves.
 */
export function localizedPath(path: string, locale: ResolvedLocale): string {
  const normalized = path.replace(/^\/+/, '/')
  if (locale === 'en') {
    if (normalized === '/') {
      return EN_PATH_PREFIX
    }
    return isEnglishPath(normalized) ? normalized : `${EN_PATH_PREFIX}${normalized}`
  }

  if (normalized === EN_PATH_PREFIX) {
    return '/'
  }
  const stripped = normalized.startsWith(`${EN_PATH_PREFIX}/`)
    ? normalized.slice(EN_PATH_PREFIX.length)
    : normalized
  return stripped.replace(/^\/+/, '/')
}
