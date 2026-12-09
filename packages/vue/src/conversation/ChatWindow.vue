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
@layer ai-chat-components {
  .ai-chat-window {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-height: 0;
    overflow: hidden;
    background: var(--ai-chat-bg, var(--_ai-chat-bg));
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: var(--ai-chat-radius, var(--_ai-chat-radius));
  }

  .ai-chat-window__body {
    flex: 1 1 auto;
    min-height: 0;
    --_ai-chat-conversation-gutter: auto;
  }

  .ai-chat-window__footer {
    flex-shrink: 0;
    padding: var(--ai-chat-gap, var(--_ai-chat-gap));
    border-top: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  }
}
</style>
