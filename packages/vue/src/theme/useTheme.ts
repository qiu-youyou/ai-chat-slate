import { computed, onMounted, onUnmounted, ref, shallowRef, watch, type Ref } from 'vue'
import type { ThemeMode } from './tokens-meta'

export type ThemePreference = ThemeMode | 'system'

export interface UseThemeOptions {
  target?: 'html' | 'component'
  persist?: boolean
  storageKey?: string
}

export const themeStorageKey = 'ai-chatslate-theme'
const systemDark = ref(false)
const preferences = new Map<string, Ref<ThemePreference>>()
let media: MediaQueryList | undefined
let subscribers = 0

function updateSystem(event: MediaQueryListEvent) {
  systemDark.value = event.matches
}

export function useSystemTheme() {
  onMounted(() => {
    if (subscribers++ !== 0 || typeof window.matchMedia !== 'function') return
    media = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = media.matches
    media.addEventListener('change', updateSystem)
  })
  onUnmounted(() => {
    if (--subscribers !== 0) return
    media?.removeEventListener('change', updateSystem)
    media = undefined
  })
  return computed<ThemeMode>(() => (systemDark.value ? 'dark' : 'light'))
}

export function useTheme({
  target = 'html',
  persist = true,
  storageKey = themeStorageKey,
}: UseThemeOptions = {}) {
  const system = useSystemTheme()
  // Each SSR instance starts in light mode. Browser instances share a preference by key.
  const active = ref(false)
  const localTheme = ref<ThemePreference>('system')
  let sharedTheme = localTheme
  const mountedTheme = shallowRef<Ref<ThemePreference>>()
  const theme = computed(() => (mountedTheme.value ?? localTheme).value)
  const resolvedTheme = computed<ThemeMode>(() =>
    theme.value === 'system' ? (active.value ? system.value : 'light') : theme.value,
  )

  onMounted(() => {
    const existing = preferences.get(storageKey)
    if (existing) sharedTheme = existing
    else preferences.set(storageKey, sharedTheme)
    if (persist && (!existing || sharedTheme.value === 'system')) {
      try {
        const saved = window.localStorage.getItem(storageKey)
        if (saved === 'light' || saved === 'dark' || saved === 'system') sharedTheme.value = saved
      } catch {
        // Storage may be disabled.
      }
    }
    mountedTheme.value = sharedTheme
    active.value = true
  })

  watch([active, resolvedTheme], ([ready, mode]) => {
    if (ready && target === 'html') document.documentElement.dataset.theme = mode
  })
  watch([active, theme], ([ready, preference]) => {
    if (!ready || !persist) return
    try {
      window.localStorage.setItem(storageKey, preference)
    } catch {
      // The current preference still applies for this visit.
    }
  })

  function setTheme(preference: ThemePreference) {
    sharedTheme.value = preference
  }

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme: () => setTheme(resolvedTheme.value === 'dark' ? 'light' : 'dark'),
  }
}
