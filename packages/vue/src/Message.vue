<script setup lang="ts">
import { provide, toRef } from 'vue'
import { messageRoleKey } from './messageRole'
import type { MessageRole } from '@aichatslate/core'

defineOptions({ name: 'ChatMessage' })
const props = defineProps<{ from: MessageRole; legacy?: boolean }>()
provide(messageRoleKey, toRef(props, 'from'))
</script>

<template>
  <component
    :is="legacy ? 'div' : 'article'"
    class="ai-message"
    :class="[`ai-message--${from}`, { 'ai-message--legacy': legacy }]"
  >
    <div class="ai-message__avatar" :class="{ 'ai-bubble__avatar': legacy }">
      <slot name="avatar">{{ from === 'user' ? '你' : from === 'assistant' ? 'AI' : '系统' }}</slot>
    </div>
    <div class="ai-message__main" :class="{ 'ai-bubble__main': legacy }">
      <div v-if="$slots.header" class="ai-message__header"><slot name="header" /></div>
      <div class="ai-message__body"><slot /></div>
      <slot name="actions" />
    </div>
  </component>
</template>

<style scoped>
.ai-message:not(.ai-message--legacy) {
  display: grid;
  align-items: start;
  gap: var(--ai-chat-gap, 12px);
  grid-template-columns: var(--ai-chat-message-avatar-size, 36px) minmax(0, 1fr);
}
.ai-message--user:not(.ai-message--legacy) {
  grid-template-columns: minmax(0, 1fr) var(--ai-chat-message-avatar-size, 36px);
  justify-self: end;
  max-width: min(100%, var(--ai-chat-user-message-width, 596px));
}
.ai-message--user:not(.ai-message--legacy) .ai-message__avatar {
  grid-area: 1 / 2;
}
.ai-message--user:not(.ai-message--legacy) .ai-message__main {
  grid-area: 1 / 1;
}
.ai-message--user .ai-message__header {
  justify-content: flex-end;
}
.ai-message:not(.ai-message--legacy) .ai-message__avatar {
  display: grid;
  place-items: center;
  height: var(--ai-chat-message-avatar-size, 36px);
  border-radius: 50%;
  color: var(--ai-chat-avatar-text-color, #ffffff);
  background: var(--ai-chat-avatar-bg, #6366f1);
  font-size: 12px;
  font-weight: 750;
}
.ai-message__main {
  min-width: 0;
}
.ai-message__header {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: var(--ai-chat-message-avatar-size, 36px);
  font-size: 14px;
  font-weight: 730;
}
@media (max-width: 760px) {
  .ai-message--assistant:not(.ai-message--legacy) .ai-message__main {
    display: contents;
  }
  .ai-message--assistant:not(.ai-message--legacy) .ai-message__body,
  .ai-message--assistant:not(.ai-message--legacy) .ai-message__main > :deep(.ai-message-actions) {
    grid-column: 1 / -1;
  }
  .ai-message--assistant:not(.ai-message--legacy) .ai-message__header {
    grid-area: 1 / 2;
  }
}
</style>
