<script setup lang="ts">
import { inject } from 'vue'
import { promptInputKey } from './promptInputContext'

const props = defineProps<{ legacy?: boolean }>()
const { streaming, canSend, submit, abort } = inject(promptInputKey)!

function handleClick(event: MouseEvent) {
  if (streaming.value) {
    // Aborting can change the button back to submit during this click.
    event.preventDefault()
    abort()
  } else if (props.legacy) {
    submit()
  }
}
</script>

<template>
  <button
    class="ai-prompt-input__submit"
    :class="legacy && (streaming ? 'ai-input-area__stop' : 'ai-input-area__send')"
    :type="streaming || legacy ? 'button' : 'submit'"
    :disabled="!streaming && !canSend"
    :aria-label="streaming ? '停止回复' : '发送消息'"
    :title="streaming ? '停止回复' : '发送消息'"
    @click="handleClick"
  >
    <slot v-if="streaming" name="stop">停止</slot>
    <slot v-else>发送</slot>
  </button>
</template>

<style scoped>
.ai-prompt-input__submit:not(.ai-input-area__send, .ai-input-area__stop) {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: none;
  border: 0;
  border-radius: var(--ai-chat-send-radius, 12px);
  cursor: pointer;
  color: var(--ai-chat-send-text-color, #fff);
  background: var(--ai-chat-send-bg, #2858d6);
}
.ai-prompt-input__submit:not(:disabled, .ai-input-area__send, .ai-input-area__stop):hover {
  background: var(--ai-chat-send-hover-bg, #2049b9);
}
.ai-prompt-input__submit:not(.ai-input-area__send, .ai-input-area__stop):disabled {
  background: var(--ai-chat-send-disabled-bg, #e5e7eb);
  color: var(--ai-chat-send-disabled-color, #6b7280);
  cursor: default;
}
.ai-prompt-input__submit :deep(svg) {
  width: 19px;
  height: 19px;
}
</style>
