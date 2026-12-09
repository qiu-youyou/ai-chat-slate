<script setup lang="ts">
import { inject } from 'vue'
import { scrollAnchorKey } from './useScrollAnchor'
withDefaults(defineProps<{ label?: string }>(), { label: '回到最新消息' })
const anchor = inject(scrollAnchorKey, null)

function returnToBottom() {
  anchor?.scrollToBottom()
  anchor?.viewport.value?.focus()
}
</script>

<template>
  <button
    v-if="anchor && !anchor.atBottom.value"
    type="button"
    class="ai-chat-conversation__scroll"
    :aria-label="label"
    :title="label"
    @click="returnToBottom"
  >
    <slot>↓</slot>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-conversation__scroll {
    position: absolute;
    bottom: 8px;
    left: 50%;
    translate: -50% 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    color: var(--ai-chat-primary, var(--_ai-chat-primary));
    background: var(
      --ai-chat-conversation-scroll-bg,
      var(--ai-chat-input-bg, var(--_ai-chat-conversation-scroll-bg))
    );
    cursor: pointer;
  }
}
</style>
