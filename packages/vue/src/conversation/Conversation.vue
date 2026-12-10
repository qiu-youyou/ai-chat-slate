<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref } from 'vue'
import {
  conversationSizeKey,
  resolveConversationSize,
  themeBreakpoints,
  type ConversationSize,
} from '../theme/breakpoints'
import type { ThemeOverrides, ThemePresetKey } from '../theme/presets'
import { useSystemTheme } from '../theme/useTheme'
import { useThemePreset } from '../theme/useThemePreset'
import { scrollAnchorKey, useScrollAnchor } from './useScrollAnchor'
import { provideAiChatI18n } from '../i18n/index'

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
provideAiChatI18n()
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
const container = ref<HTMLElement | null>(null)
const breakpointProbe = ref<HTMLElement | null>(null)
const size = ref<ConversationSize>()
let observer: ResizeObserver | undefined
provide(conversationSizeKey, size)

onMounted(() => {
  const root = container.value
  const probe = breakpointProbe.value
  if (!root || !probe || typeof ResizeObserver === 'undefined') return
  const measures = Array.from(probe.querySelectorAll<HTMLElement>('span'))
  const update = () => {
    const width = root.offsetWidth
    if (width > 0)
      size.value = resolveConversationSize(
        width,
        measures.map((node) => node.offsetWidth),
      )
  }
  observer = new ResizeObserver(update)
  observer.observe(root)
  for (const measure of measures) observer.observe(measure)
  update()
})
onUnmounted(() => observer?.disconnect())

const { scrollToTop, scrollToBottom, ...anchor } = useScrollAnchor(() => props.autoScroll)
provide(scrollAnchorKey, { scrollToTop, scrollToBottom, ...anchor })
defineExpose({ scrollToTop, scrollToBottom })
</script>

<template>
  <div
    ref="container"
    class="ai-chat-conversation"
    :data-ai-chat-size="size"
    :data-theme="mode"
    :data-ai-chat-theme="theme || customTheme ? '' : undefined"
    :style="themeStyle"
  >
    <slot />
    <span ref="breakpointProbe" class="ai-chat-conversation__breakpoints" aria-hidden="true">
      <span
        v-for="{ name, width } in themeBreakpoints"
        :key="name"
        :style="{ width: `var(--ai-chat-breakpoint-${name}, ${width}px)` }"
      />
    </span>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-conversation {
    container: ai-chat / inline-size;
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    --_ai-chat-responsive-inset: var(--_ai-chat-conversation-inset);
    transition:
      color var(--ai-chat-duration-normal, 0.2s) var(--ai-chat-easing, ease),
      background-color var(--ai-chat-duration-normal, 0.2s) var(--ai-chat-easing, ease);
  }
  .ai-chat-conversation[data-ai-chat-size='compact'] {
    --_ai-chat-responsive-inset: 16px;
  }
  .ai-chat-conversation[data-ai-chat-size='sm'] {
    --_ai-chat-responsive-inset: 24px;
  }
  .ai-chat-conversation[data-ai-chat-size='md'] {
    --_ai-chat-responsive-inset: 36px;
  }
  .ai-chat-conversation[data-ai-chat-size='xl'] {
    --_ai-chat-responsive-inset: 64px;
  }

  .ai-chat-conversation__breakpoints {
    position: absolute;
    inset: 0 auto auto 0;
    width: 0;
    height: 0;
    overflow: hidden;
    visibility: hidden;
    pointer-events: none;
  }
  .ai-chat-conversation__breakpoints span {
    display: block;
    height: 1px;
  }

  @media (prefers-reduced-motion: reduce) {
    .ai-chat-conversation {
      transition: none;
    }
  }
}
</style>
