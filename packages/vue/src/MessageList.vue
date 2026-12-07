<script setup lang="ts">
import { inject, watch } from 'vue'
import type { Message } from '@aichatslate/core'
import Conversation from './Conversation.vue'
import ConversationContent from './ConversationContent.vue'
import MessageBubble from './MessageBubble.vue'
import { scrollAnchorKey } from './useScrollAnchor'

const props = defineProps<{ messages: Message[] }>()
const anchor = inject(scrollAnchorKey, null)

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
      <div class="ai-message-list" role="log" aria-label="对话消息" aria-live="polite">
        <div v-for="(message, index) in messages" :key="message.id" class="ai-message-list__item">
          <slot :message="message" :index="index">
            <MessageBubble :message="message" />
          </slot>
        </div>
      </div>
    </component>
  </component>
</template>

<style scoped>
.ai-message-list {
  display: flex;
  flex-direction: column;
  gap: var(--ai-chat-gap, 12px);
  padding: var(--ai-chat-gap, 12px);
}

.ai-message-list__item {
  flex-shrink: 0;
}
</style>
