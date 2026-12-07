<script setup lang="ts">
import Conversation from './Conversation.vue'
import ConversationContent from './ConversationContent.vue'

withDefaults(defineProps<{ height?: string }>(), { height: '100%' })
</script>

<template>
  <Conversation class="ai-chat-window" :style="{ height }">
    <ConversationContent class="ai-chat-window__body" unbounded :log="false">
      <slot />
    </ConversationContent>
    <div v-if="$slots.footer" class="ai-chat-window__footer">
      <slot name="footer" />
    </div>
  </Conversation>
</template>

<style scoped>
.ai-chat-window {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--ai-chat-bg, #ffffff);
  color: var(--ai-chat-text-color, #1f2328);
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: var(--ai-chat-radius, 12px);
}

.ai-chat-window__body {
  flex: 1 1 auto;
  min-height: 0;
  --ai-chat-conversation-gutter: auto;
}

.ai-chat-window__footer {
  flex-shrink: 0;
  padding: var(--ai-chat-gap, 12px);
  border-top: 1px solid var(--ai-chat-border-color, #e5e7eb);
}
</style>
