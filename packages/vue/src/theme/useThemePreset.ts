import { computed } from 'vue'
import { themePresets, type ThemeOverrides, type ThemePresetKey } from './presets'

export function useThemePreset(
  preset: () => ThemePresetKey | undefined,
  customTheme: () => ThemeOverrides | undefined,
) {
  return computed<ThemeOverrides>(() => {
    const key = preset()
    const presetVars = key && Object.hasOwn(themePresets, key) ? themePresets[key].vars : {}
    return {
      ...presetVars,
      ...Object.fromEntries(
        Object.entries(customTheme() ?? {}).filter(([name]) => /^--ai-chat-[\w-]+$/.test(name)),
      ),
    }
  })
}
