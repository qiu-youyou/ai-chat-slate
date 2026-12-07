<script setup lang="ts">
import { computed, inject } from 'vue'
import { messageRoleKey } from './messageRole'
import type { MessageRole } from '@aichatslate/core'
const props = defineProps<{ from?: MessageRole; legacy?: boolean }>()
const parentRole = inject(messageRoleKey)
const role = computed(() => props.from ?? parentRole?.value)
</script>

<template>
  <div
    class="ai-message-content"
    :class="[role && 'ai-message-content--' + role, { 'ai-message-content--legacy': legacy }]"
  >
    <slot />
  </div>
</template>

<style scoped>
.ai-message-content:not(.ai-message-content--legacy) {
  font-size: 15px;
  line-height: 1.74;
  overflow-wrap: anywhere;
}
.ai-message-content--user:not(.ai-message-content--legacy) {
  border: 1px solid var(--ai-chat-user-bubble-border-color, #dbeafe);
  border-radius: var(--ai-chat-user-bubble-radius, 17px 17px 5px 17px);
  padding: 12px 16px;
  color: var(--ai-chat-user-bubble-text-color, #203b67);
  background: var(--ai-chat-user-bubble-bg, #edf3ff);
  white-space: pre-wrap;
}
.ai-message-content--system:not(.ai-message-content--legacy) {
  padding: 10px 14px;
  border-radius: var(--ai-chat-bubble-radius, 12px);
  color: var(--ai-chat-system-text-color, #6b7280);
  background: var(--ai-chat-system-bubble-bg, #f9fafb);
  white-space: pre-wrap;
}
</style>
