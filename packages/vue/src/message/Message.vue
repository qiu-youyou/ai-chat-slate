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
  <article class="ai-chat-message" :class="`ai-chat-message--${from}`" :data-layout="layout">
    <div class="ai-chat-message__avatar">
      <slot name="avatar">{{ messageRoleLabels[from] }}</slot>
    </div>
    <div class="ai-chat-message__main">
      <div v-if="$slots.header" class="ai-chat-message__header"><slot name="header" /></div>
      <div class="ai-chat-message__body"><slot /></div>
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message {
    --_ai-chat-responsive-avatar-size: var(
      --ai-chat-message-avatar-size,
      var(--_ai-chat-message-avatar-size)
    );
    display: grid;
    align-items: start;
    gap: var(--_ai-chat-responsive-message-gap, var(--ai-chat-gap, var(--_ai-chat-gap)));
    grid-template-columns:
      var(--_ai-chat-responsive-avatar-size)
      minmax(0, 1fr);
  }
  .ai-chat-message--user {
    grid-template-columns: minmax(0, 1fr) var(--_ai-chat-responsive-avatar-size);
    justify-self: end;
    max-width: min(100%, var(--ai-chat-user-message-width, var(--_ai-chat-user-message-width)));
  }
  .ai-chat-message--user .ai-chat-message__avatar {
    grid-area: 1 / 2;
  }
  .ai-chat-message--user .ai-chat-message__main {
    grid-area: 1 / 1;
  }
  .ai-chat-message--user .ai-chat-message__header {
    justify-content: flex-end;
  }
  .ai-chat-message__avatar {
    display: grid;
    place-items: center;
    height: var(--_ai-chat-responsive-avatar-size);
    border-radius: 50%;
    color: var(--ai-chat-avatar-text-color, var(--_ai-chat-avatar-text-color));
    background: var(--ai-chat-avatar-bg, var(--_ai-chat-avatar-bg));
    font-size: 12px;
    font-weight: 750;
  }
  .ai-chat-message__main {
    min-width: 0;
  }
  .ai-chat-message__header {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--_ai-chat-responsive-avatar-size);
    font-size: 14px;
    font-weight: 730;
  }
  .ai-chat-message--assistant .ai-chat-message__main {
    display: var(--_ai-chat-assistant-main-display, block);
  }
  .ai-chat-message--assistant .ai-chat-message__body,
  .ai-chat-message--assistant .ai-chat-message__main > :deep(.ai-chat-message-actions) {
    grid-column: var(--_ai-chat-assistant-body-column, auto);
  }
  .ai-chat-message--assistant .ai-chat-message__header {
    grid-area: var(--_ai-chat-assistant-header-area, auto);
  }
  .ai-chat-message--assistant[data-layout='stacked'] {
    --_ai-chat-assistant-main-display: contents;
    --_ai-chat-assistant-body-column: 1 / -1;
    --_ai-chat-assistant-header-area: 1 / 2;
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat (max-width: 640px) {
    .ai-chat-message--assistant:not([data-layout]) {
      --_ai-chat-assistant-main-display: contents;
      --_ai-chat-assistant-body-column: 1 / -1;
      --_ai-chat-assistant-header-area: 1 / 2;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 640px) {
      .ai-chat-message--assistant:not([data-layout]) {
        --_ai-chat-assistant-main-display: contents;
        --_ai-chat-assistant-body-column: 1 / -1;
        --_ai-chat-assistant-header-area: 1 / 2;
      }
    }
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat (min-width: 640px) {
    .ai-chat-message {
      --_ai-chat-responsive-message-gap: var(--ai-chat-gap, calc(var(--_ai-chat-gap) + 4px));
    }
  }
  @supports not (container-type: inline-size) {
    @media (min-width: 640px) {
      .ai-chat-message {
        --_ai-chat-responsive-message-gap: var(--ai-chat-gap, calc(var(--_ai-chat-gap) + 4px));
      }
    }
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat (max-width: 480px) {
    .ai-chat-message {
      --_ai-chat-responsive-avatar-size: min(
        28px,
        var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size))
      );
      gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-message {
        --_ai-chat-responsive-avatar-size: min(
          28px,
          var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size))
        );
        gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
      }
    }
  }
}
</style>
