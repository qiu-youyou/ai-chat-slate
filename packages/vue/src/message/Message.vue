<script setup lang="ts">
import { provide, toRef } from 'vue'
import { messageRoleKey, messageRoleLabels } from './messageRole'
import type { MessageRole } from '@aichatslate/core'

defineOptions({ name: 'ChatMessage' })
const props = defineProps<{ from: MessageRole }>()
provide(messageRoleKey, toRef(props, 'from'))
</script>

<template>
  <article class="ai-message" :class="`ai-message--${from}`">
    <div class="ai-message__avatar">
      <slot name="avatar">{{ messageRoleLabels[from] }}</slot>
    </div>
    <div class="ai-message__main">
      <div v-if="$slots.header" class="ai-message__header"><slot name="header" /></div>
      <div class="ai-message__body"><slot /></div>
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.ai-message {
  display: grid;
  align-items: start;
  gap: var(--ai-chat-gap, var(--_ai-chat-gap));
  grid-template-columns:
    var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size))
    minmax(0, 1fr);
}
.ai-message--user {
  grid-template-columns: minmax(0, 1fr) var(
      --ai-chat-message-avatar-size,
      var(--_ai-chat-message-avatar-size)
    );
  justify-self: end;
  max-width: min(100%, var(--ai-chat-user-message-width, var(--_ai-chat-user-message-width)));
}
.ai-message--user .ai-message__avatar {
  grid-area: 1 / 2;
}
.ai-message--user .ai-message__main {
  grid-area: 1 / 1;
}
.ai-message--user .ai-message__header {
  justify-content: flex-end;
}
.ai-message__avatar {
  display: grid;
  place-items: center;
  height: var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size));
  border-radius: 50%;
  color: var(--ai-chat-avatar-text-color, var(--_ai-chat-avatar-text-color));
  background: var(--ai-chat-avatar-bg, var(--_ai-chat-avatar-bg));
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
  min-height: var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size));
  font-size: 14px;
  font-weight: 730;
}
@media (max-width: 760px) {
  .ai-message--assistant .ai-message__main {
    display: contents;
  }
  .ai-message--assistant .ai-message__body,
  .ai-message--assistant .ai-message__main > :deep(.ai-message-actions) {
    grid-column: 1 / -1;
  }
  .ai-message--assistant .ai-message__header {
    grid-area: 1 / 2;
  }
}
</style>
