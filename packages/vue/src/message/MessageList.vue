<script setup lang="ts">
import { inject, watch } from 'vue'
import type { Message } from '@ai-chat/core'
import Conversation from '../conversation/Conversation.vue'
import ConversationContent from '../conversation/ConversationContent.vue'
import MessageBubble from './MessageBubble.vue'
import { scrollAnchorKey } from '../conversation/useScrollAnchor'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{ messages: Message[] }>()
const anchor = inject(scrollAnchorKey, null)
const { t } = useAiChatI18n()

// ResizeObserver handles layout changes. Also follow content mutations in environments without it.
watch(
  () => [props.messages.length, props.messages.at(-1)?.content],
  () => anchor?.follow(),
  { flush: 'post' },
)
</script>

<template>
  <component :is="anchor ? 'div' : Conversation">
    <component
      :is="anchor ? 'div' : ConversationContent"
      :unbounded="anchor ? undefined : true"
      :log="anchor ? undefined : false"
    >
      <div
        class="ai-chat-message-list"
        role="log"
        :aria-label="t('messageList.ariaLabel')"
        aria-live="polite"
      >
        <div
          v-for="(message, index) in messages"
          :key="message.id"
          class="ai-chat-message-list__item"
        >
          <slot :message="message" :index="index">
            <MessageBubble :message="message" />
          </slot>
        </div>
      </div>
    </component>
  </component>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message-list {
    display: flex;
    flex-direction: column;
    gap: var(--ai-chat-gap, var(--_ai-chat-gap));
    padding: var(--ai-chat-gap, var(--_ai-chat-gap));
  }

  .ai-chat-message-list__item {
    flex-shrink: 0;
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat (max-width: 480px) {
    .ai-chat-message-list {
      gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-message-list {
        gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
      }
    }
  }
}
</style>
