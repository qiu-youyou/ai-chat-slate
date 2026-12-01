<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@aichatslate/core'

const props = defineProps<{ message: Message }>()

const roleLabel = computed(() => {
  switch (props.message.role) {
    case 'user':
      return '你'
    case 'assistant':
      return 'AI'
    default:
      return '系统'
  }
})
</script>

<template>
  <div class="ai-bubble" :class="`ai-bubble--${message.role}`">
    <div class="ai-bubble__avatar">
      <slot name="avatar">{{ roleLabel }}</slot>
    </div>
    <div class="ai-bubble__main">
      <div class="ai-bubble__content">
        <slot>{{ message.content }}</slot>
      </div>
      <div v-if="$slots.actions" class="ai-bubble__actions">
        <slot name="actions" :message="message" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-bubble {
  display: flex;
  gap: var(--ai-chat-gap, 12px);
  align-items: flex-start;
}

.ai-bubble__avatar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ai-chat-avatar-text-color, #ffffff);
  background: var(--ai-chat-avatar-bg, #6366f1);
  border-radius: 50%;
}

.ai-bubble__main {
  min-width: 0;
  max-width: 82%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ai-bubble__content {
  padding: 10px 14px;
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
  background: var(--ai-chat-bubble-bg, #f3f4f6);
  border-radius: var(--ai-chat-bubble-radius, 12px);
}

.ai-bubble--user {
  flex-direction: row-reverse;
}

.ai-bubble--user .ai-bubble__content {
  color: var(--ai-chat-user-bubble-text-color, #ffffff);
  background: var(--ai-chat-user-bubble-bg, #6366f1);
}

.ai-bubble--system .ai-bubble__content {
  font-size: 13px;
  color: var(--ai-chat-system-text-color, #6b7280);
  background: var(--ai-chat-system-bubble-bg, #f9fafb);
}

.ai-bubble__actions {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: var(--ai-chat-muted-color, #6b7280);
}

.ai-bubble--user .ai-bubble__actions {
  justify-content: flex-end;
}
</style>
