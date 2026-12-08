<script setup lang="ts">
import { computed, provide } from 'vue'
import type { ThemeOverrides, ThemePresetKey } from '../theme/presets'
import { useSystemTheme } from '../theme/useTheme'
import { useThemePreset } from '../theme/useThemePreset'
import { scrollAnchorKey, useScrollAnchor } from './useScrollAnchor'

defineOptions({ name: 'ChatConversation' })
const props = withDefaults(
  defineProps<{
    autoScroll?: boolean
    theme?: ThemePresetKey
    customTheme?: ThemeOverrides
    darkMode?: boolean | 'auto'
  }>(),
  { autoScroll: true, darkMode: undefined, theme: undefined, customTheme: undefined },
)
const systemTheme = useSystemTheme()
const mode = computed(() =>
  props.darkMode === 'auto'
    ? systemTheme.value
    : props.darkMode === undefined
      ? undefined
      : props.darkMode
        ? 'dark'
        : 'light',
)
const themeStyle = useThemePreset(
  () => props.theme,
  () => props.customTheme,
)
const { scrollToTop, scrollToBottom, ...anchor } = useScrollAnchor(() => props.autoScroll)
provide(scrollAnchorKey, { scrollToTop, scrollToBottom, ...anchor })
defineExpose({ scrollToTop, scrollToBottom })
</script>

<template>
  <div
    class="ai-conversation"
    :data-theme="mode"
    :data-ai-chat-theme="theme || customTheme ? '' : undefined"
    :style="themeStyle"
  >
    <slot />
  </div>
</template>

<style scoped>
.ai-conversation {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
</style>
