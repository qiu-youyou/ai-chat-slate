<script setup lang="ts">
import { computed, provide } from 'vue'
import type { Message as ChatMessage } from '@ai-chat/core'
import { messageRoleKey, messageRoleLabels } from './messageRole'

const props = defineProps<{ message: ChatMessage }>()
const role = computed(() => props.message.role)
provide(messageRoleKey, role)
</script>

<template>
  <div
    class="ai-message ai-message--legacy ai-bubble"
    :class="[`ai-message--${role}`, `ai-bubble--${role}`]"
  >
    <div class="ai-message__avatar ai-bubble__avatar">
      <slot name="avatar">{{ messageRoleLabels[role] }}</slot>
    </div>
    <div class="ai-message__main ai-bubble__main">
      <div class="ai-message__body">
        <div
          class="ai-message-content ai-message-content--legacy ai-bubble__content"
          :class="`ai-message-content--${role}`"
        >
          <slot>{{ message.content }}</slot>
        </div>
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
  gap: var(--ai-chat-gap, var(--_ai-chat-gap));
  align-items: flex-start;
}

.ai-bubble__avatar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--_ai-chat-legacy-avatar-size, 32px);
  height: var(--_ai-chat-legacy-avatar-size, 32px);
  font-size: 12px;
  font-weight: 600;
  color: var(--ai-chat-avatar-text-color, var(--_ai-chat-avatar-text-color));
  background: var(--ai-chat-avatar-bg, var(--_ai-chat-avatar-bg));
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
  background: var(--ai-chat-bubble-bg, var(--_ai-chat-bubble-bg));
  border-radius: var(--ai-chat-bubble-radius, var(--_ai-chat-bubble-radius));
}

.ai-bubble--user {
  flex-direction: row-reverse;
}

.ai-bubble--user .ai-bubble__content {
  color: var(--ai-chat-user-bubble-text-color, var(--_ai-chat-user-bubble-text-color));
  background: var(--ai-chat-user-bubble-bg, var(--_ai-chat-user-bubble-bg));
}

.ai-bubble--system .ai-bubble__content {
  font-size: 13px;
  color: var(--ai-chat-system-text-color, var(--_ai-chat-system-text-color));
  background: var(--ai-chat-system-bubble-bg, var(--_ai-chat-system-bubble-bg));
}

.ai-bubble__actions {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
}

.ai-bubble--user .ai-bubble__actions {
  justify-content: flex-end;
}
/* --ai-chat-breakpoint-sm */
@container ai-chat (max-width: 480px) {
  .ai-bubble {
    --_ai-chat-legacy-avatar-size: 24px;
    gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
  }
}
@supports not (container-type: inline-size) {
  @media (max-width: 480px) {
    .ai-bubble {
      --_ai-chat-legacy-avatar-size: 24px;
      gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
    }
  }
}
</style>
