<script setup lang="ts">
import { computed, inject, provide, toRef } from 'vue'
import { conversationSizeKey } from '../theme/breakpoints'
import { messageRoleKey, messageRoleLabels } from './messageRole'
import type { MessageRole } from '@ai-chat/core'

defineOptions({ name: 'ChatMessage' })
const props = defineProps<{ from: MessageRole }>()
provide(messageRoleKey, toRef(props, 'from'))
const size = inject(conversationSizeKey, null)
const layout = computed(() => {
  if (!size?.value || props.from !== 'assistant') return
  return size.value === 'compact' || size.value === 'sm' ? 'stacked' : 'inline'
})
</script>

<template>
  <article class="ai-message" :class="`ai-message--${from}`" :data-layout="layout">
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
.ai-message--assistant .ai-message__main {
  display: var(--_ai-chat-assistant-main-display, block);
}
.ai-message--assistant .ai-message__body,
.ai-message--assistant .ai-message__main > :deep(.ai-message-actions) {
  grid-column: var(--_ai-chat-assistant-body-column, auto);
}
.ai-message--assistant .ai-message__header {
  grid-area: var(--_ai-chat-assistant-header-area, auto);
}
.ai-message--assistant[data-layout='stacked'] {
  --_ai-chat-assistant-main-display: contents;
  --_ai-chat-assistant-body-column: 1 / -1;
  --_ai-chat-assistant-header-area: 1 / 2;
}
@media (max-width: 760px) {
  .ai-message--assistant:not([data-layout]) {
    --_ai-chat-assistant-main-display: contents;
    --_ai-chat-assistant-body-column: 1 / -1;
    --_ai-chat-assistant-header-area: 1 / 2;
  }
}
</style>
