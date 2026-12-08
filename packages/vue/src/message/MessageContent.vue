<script setup lang="ts">
import { computed, inject } from 'vue'
import { messageRoleKey } from './messageRole'
import type { MessageRole } from '@aichatslate/core'
const props = defineProps<{ from?: MessageRole }>()
const parentRole = inject(messageRoleKey)
const role = computed(() => props.from ?? parentRole?.value)
</script>

<template>
  <div class="ai-message-content" :class="role && 'ai-message-content--' + role">
    <slot />
  </div>
</template>

<style scoped>
.ai-message-content {
  font-size: 15px;
  line-height: 1.74;
  overflow-wrap: anywhere;
}
.ai-message-content--user {
  border: 1px solid
    var(--ai-chat-user-bubble-border-color, var(--_ai-chat-user-bubble-border-color));
  border-radius: var(--ai-chat-user-bubble-radius, var(--_ai-chat-user-bubble-radius));
  padding: 12px 16px;
  color: var(
    --ai-chat-message-user-text-color,
    var(--ai-chat-user-bubble-text-color, var(--_ai-chat-message-user-text-color))
  );
  background: var(
    --ai-chat-message-user-bg,
    var(--ai-chat-user-bubble-bg, var(--_ai-chat-message-user-bg))
  );
  white-space: pre-wrap;
}
.ai-message-content--system {
  padding: 10px 14px;
  border-radius: var(--ai-chat-bubble-radius, var(--_ai-chat-bubble-radius));
  color: var(--ai-chat-system-text-color, var(--_ai-chat-system-text-color));
  background: var(--ai-chat-system-bubble-bg, var(--_ai-chat-system-bubble-bg));
  white-space: pre-wrap;
}
</style>
