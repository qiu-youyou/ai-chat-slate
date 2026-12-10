<script setup lang="ts">
import { computed, inject } from 'vue'
import { toolCallKey } from './toolCallContext'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{ summary?: string; count?: string | number }>()
const toolCall = inject(toolCallKey)
const { t } = useAiChatI18n()
const title = computed(() => {
  const call = toolCall?.value
  return (
    props.summary ??
    (call?.id === undefined ? call?.content : call.name) ??
    t('toolCall.defaultTitle')
  )
})
</script>

<template>
  <summary class="ai-chat-tool-call__header">
    <slot name="icon"
      ><svg
        class="ai-chat-tool-call__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.65"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m7 9 3 3-3 3m6 0h4" /></svg
    ></slot>
    <slot
      >{{ title }}<template v-if="count !== undefined"> · {{ count }}</template></slot
    >
    <svg
      class="ai-chat-tool-call__chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </summary>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-tool-call__header {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--ai-chat-tool-header-height, var(--_ai-chat-tool-header-height));
    padding: 0 11px;
    border-radius: 9px;
    cursor: pointer;
    font-size: 12px;
    overflow-wrap: anywhere;
    list-style: none;
  }
  .ai-chat-tool-call__header::-webkit-details-marker {
    display: none;
  }
  .ai-chat-tool-call__header:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
  .ai-chat-tool-call__icon {
    width: 15px;
    height: 15px;
    flex: none;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
  .ai-chat-tool-call__chevron {
    width: 15px;
    height: 15px;
    flex: none;
    margin-left: auto;
  }
  details[open] > .ai-chat-tool-call__header .ai-chat-tool-call__chevron {
    transform: rotate(180deg);
  }
}
</style>
