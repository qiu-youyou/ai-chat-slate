<script setup lang="ts">
import { computed, provide, ref, toRef } from 'vue'
import type { ToolCall, LegacyToolCall } from '@ai-chat/core'
import { toolCallKey } from './toolCallContext'
import ToolCallHeader from './ToolCallHeader.vue'
import ToolCallContent from './ToolCallContent.vue'
import ToolCallInput from './ToolCallInput.vue'
import ToolCallOutput from './ToolCallOutput.vue'
import StatusBadge from '../primitives/StatusBadge.vue'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{ toolCall?: ToolCall | LegacyToolCall; defaultOpen?: boolean }>()
provide(toolCallKey, toRef(props, 'toolCall'))
const open = ref(props.defaultOpen ?? false)
const { t } = useAiChatI18n()

/** 计算工具调用的状态 */
const status = computed(() => {
  const call = props.toolCall
  if (!call || call.id === undefined)
    return { label: t('toolCall.statusUnknown'), tone: 'warning' as const }
  if ('error' in call && call.error)
    return { label: t('toolCall.statusFailed'), tone: 'error' as const }
  if ('result' in call && call.result !== undefined)
    return { label: t('toolCall.statusCompleted'), tone: 'success' as const }
  return { label: t('toolCall.statusRunning'), tone: 'warning' as const }
})

/** 格式化耗时 */
const durationText = computed(() => {
  const call = props.toolCall
  if (!call || call.id === undefined || call.duration === undefined) return undefined
  return `${call.duration} ms`
})

/** 标题显示的工具名 */
const title = computed(() => {
  const call = props.toolCall
  return call?.id === undefined ? call?.content : (call?.name ?? t('toolCall.defaultTitle'))
})
</script>

<template>
  <details
    class="ai-chat-tool-call-panel"
    :open="open"
    @toggle="open = ($event.currentTarget as HTMLDetailsElement).open"
  >
    <ToolCallHeader>
      <template #icon>
        <svg
          class="ai-chat-tool-call-panel__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.65"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m7 9 3 3-3 3m6 0h4" />
        </svg>
      </template>
      {{ title }}
      <StatusBadge :tone="status.tone">{{ status.label }}</StatusBadge>
      <span v-if="durationText" class="ai-chat-tool-call-panel__duration">{{ durationText }}</span>
    </ToolCallHeader>
    <ToolCallContent>
      <ToolCallInput />
      <ToolCallOutput />
    </ToolCallContent>
  </details>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-tool-call-panel {
    margin: 12px 0;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: 10px;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    background: var(--ai-chat-tool-bg, var(--_ai-chat-tool-bg));
  }
  .ai-chat-tool-call-panel__icon {
    width: 15px;
    height: 15px;
    flex: none;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
  .ai-chat-tool-call-panel__duration {
    margin-left: auto;
    font-size: 11px;
    font-weight: 500;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
}
</style>
