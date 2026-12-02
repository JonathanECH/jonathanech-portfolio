import { computed, ref, watch } from 'vue'
import {
  parsePreferences,
  resolveLocale,
  resolveTheme,
  serializePreferences,
} from '@/composables/preferences'
import type {
  LocaleMode,
  Preferences,
  ResolvedLocale,
  ResolvedTheme,
  ThemeMode,
} from '@/types/portfolio'
import { isEnglishPath } from '@/utils/localized-path'

export const PREFERENCES_STORAGE_KEY = 'ech:preferences'
export const CHRISTMAS_THEME_COLOR = '#071410'
export const CHRISTMAS_LIGHT_THEME_COLOR = '#F7F4EC'

type ForcedTheme = 'default' | 'christmas' | null

const themeMode = ref<ThemeMode>('system')
const localeMode = ref<LocaleMode>('system')
const systemDark = ref(false)
const systemLanguage = ref('es')

let initialized = false

const resolvedTheme = computed<ResolvedTheme>(() =>
  resolveTheme(themeMode.value, systemDark.value),
)

const resolvedLocale = computed<ResolvedLocale>(() =>
  resolveLocale(localeMode.value, systemLanguage.value),
)

function currentPreferences(): Preferences {
  return { theme: themeMode.value, locale: localeMode.value }
}

function readStoredPreferences(): Preferences {
  if (typeof window === 'undefined') {
    return { theme: 'system', locale: 'system' }
  }

  try {
    return parsePreferences(window.localStorage.getItem(PREFERENCES_STORAGE_KEY))
  } catch {
    return { theme: 'system', locale: 'system' }
  }
}

function readForcedTheme(): ForcedTheme {
  if (typeof document === 'undefined') {
    return null
  }

  const entry = document.cookie.split('; ').find((part) => part.startsWith('ech_theme='))
  const value = entry?.slice('ech_theme='.length) ?? ''
  return value === 'default' || value === 'christmas' ? value : null
}

function applyToDocument(): void {
  if (typeof document === 'undefined') {
    return
  }

  const root = document.documentElement
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')

  root.lang = isEnglishPath(window.location?.pathname ?? '') ? 'en' : resolvedLocale.value
  root.classList.toggle('dark', resolvedTheme.value === 'dark')
  root.classList.toggle('light', resolvedTheme.value === 'light')

  if (readForcedTheme() === 'christmas') {
    root.dataset.theme = 'christmas'
    if (themeColor) {
      themeColor.content =
        resolvedTheme.value === 'dark' ? CHRISTMAS_THEME_COLOR : CHRISTMAS_LIGHT_THEME_COLOR
    }
    return
  }

  root.dataset.theme = resolvedTheme.value

  if (themeColor) {
    themeColor.content = resolvedTheme.value === 'dark' ? '#0B0E14' : '#EDF0F8'
  }
}

function persistPreferences(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      serializePreferences(currentPreferences()),
    )
  } catch {
    // Storage can be unavailable in private mode; preferences stay in memory.
  }
}

export function initPreferences(): void {
  if (initialized || typeof window === 'undefined') {
    return
  }

  initialized = true

  const stored = readStoredPreferences()
  themeMode.value = stored.theme
  localeMode.value = stored.locale

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
  systemDark.value = darkQuery.matches
  systemLanguage.value = navigator.language || 'es'

  darkQuery.addEventListener('change', (event) => {
    systemDark.value = event.matches
  })

  window.addEventListener('languagechange', () => {
    systemLanguage.value = navigator.language || 'es'
  })

  watch([themeMode, localeMode], persistPreferences, { flush: 'post' })

  watch([resolvedTheme, resolvedLocale], applyToDocument, { flush: 'post' })

  applyToDocument()
}

export function setTheme(mode: ThemeMode): void {
  themeMode.value = mode
}

export function setLocale(mode: LocaleMode): void {
  localeMode.value = mode
}

export function usePreferences() {
  return {
    themeMode,
    localeMode,
    resolvedTheme,
    resolvedLocale,
    setTheme,
    setLocale,
    initPreferences,
  }
}
