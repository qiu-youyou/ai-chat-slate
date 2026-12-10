<script setup lang="ts">
import { computed, provide } from 'vue'
import type { Message as ChatMessage } from '@ai-chat/core'
import MessageAvatar from './MessageAvatar.vue'
import { messageRoleKey } from './messageRole'

const props = defineProps<{ message: ChatMessage }>()
const role = computed(() => props.message.role)
provide(messageRoleKey, role)
</script>

<template>
  <div
    class="ai-chat-message ai-chat-message--legacy ai-chat-bubble"
    :class="[`ai-chat-message--${role}`, `ai-chat-bubble--${role}`]"
  >
    <div class="ai-chat-message__avatar ai-chat-bubble__avatar">
      <slot name="avatar"><MessageAvatar :role="role" /></slot>
    </div>
    <div class="ai-chat-message__main ai-chat-bubble__main">
      <div class="ai-chat-message__body">
        <div
          class="ai-chat-message-content ai-chat-message-content--legacy ai-chat-bubble__content"
          :class="`ai-chat-message-content--${role}`"
        >
          <slot>{{ message.content }}</slot>
        </div>
      </div>
      <div v-if="$slots.actions" class="ai-chat-bubble__actions">
        <slot name="actions" :message="message" />
      </div>
    </div>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-bubble {
    display: flex;
    gap: var(--ai-chat-gap, var(--_ai-chat-gap));
    align-items: flex-start;
  }

  .ai-chat-bubble__avatar {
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

  .ai-chat-bubble__main {
    min-width: 0;
    max-width: 82%;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ai-chat-bubble__content {
    padding: 10px 14px;
    font-size: 14px;
    line-height: 1.7;
    word-break: break-word;
    background: var(--ai-chat-bubble-bg, var(--_ai-chat-bubble-bg));
    border-radius: var(--ai-chat-bubble-radius, var(--_ai-chat-bubble-radius));
  }

  .ai-chat-bubble--user {
    flex-direction: row-reverse;
  }

  .ai-chat-bubble--user .ai-chat-bubble__content {
    color: var(--ai-chat-user-bubble-text-color, var(--_ai-chat-user-bubble-text-color));
    background: var(--ai-chat-user-bubble-bg, var(--_ai-chat-user-bubble-bg));
  }

  .ai-chat-bubble--system .ai-chat-bubble__content {
    font-size: 13px;
    color: var(--ai-chat-system-text-color, var(--_ai-chat-system-text-color));
    background: var(--ai-chat-system-bubble-bg, var(--_ai-chat-system-bubble-bg));
  }

  .ai-chat-bubble__actions {
    display: flex;
    gap: 8px;
    font-size: 12px;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }

  .ai-chat-bubble--user .ai-chat-bubble__actions {
    justify-content: flex-end;
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat (max-width: 480px) {
    .ai-chat-bubble {
      --_ai-chat-legacy-avatar-size: 24px;
      gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-bubble {
        --_ai-chat-legacy-avatar-size: 24px;
        gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
      }
    }
  }
}
</style>
