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
    class="ai-conversation__scroll"
    :aria-label="label"
    :title="label"
    @click="returnToBottom"
  >
    <slot>↓</slot>
  </button>
</template>

<style scoped>
.ai-conversation__scroll {
  position: absolute;
  bottom: 8px;
  left: 50%;
  translate: -50% 0;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  color: var(--ai-chat-primary, #6366f1);
  background: var(--ai-chat-input-bg, #fff);
  cursor: pointer;
}
</style>
