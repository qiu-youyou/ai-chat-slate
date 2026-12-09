<script setup lang="ts">
import { inject } from 'vue'
import { promptInputKey } from './promptInputContext'

const { streaming, canSend, submit, abort, submission } = inject(promptInputKey)!

function handleClick(event: MouseEvent) {
  if (streaming.value) {
    // Aborting can change the button back to submit during this click.
    event.preventDefault()
    abort()
  } else if (submission === 'manual') {
    submit()
  }
}
</script>

<template>
  <button
    class="ai-chat-prompt-input__submit"
    :class="
      submission === 'manual' &&
      (streaming ? 'ai-chat-input-area__stop' : 'ai-chat-input-area__send')
    "
    :type="streaming || submission === 'manual' ? 'button' : 'submit'"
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
@layer ai-chat-components {
  .ai-chat-prompt-input__submit:not(.ai-chat-input-area__send, .ai-chat-input-area__stop) {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    flex: none;
    border: 0;
    border-radius: var(--ai-chat-send-radius, var(--_ai-chat-send-radius));
    cursor: pointer;
    color: var(--ai-chat-send-text-color, var(--_ai-chat-send-text-color));
    background: var(--ai-chat-send-bg, var(--_ai-chat-send-bg));
    transition:
      background-color var(--ai-chat-duration-fast, 0.12s) var(--ai-chat-easing, ease),
      color var(--ai-chat-duration-fast, 0.12s) var(--ai-chat-easing, ease);
  }
  .ai-chat-prompt-input__submit:not(
      :disabled,
      .ai-chat-input-area__send,
      .ai-chat-input-area__stop
    ):hover {
    background: var(--ai-chat-send-hover-bg, var(--_ai-chat-send-hover-bg));
  }
  .ai-chat-prompt-input__submit:not(.ai-chat-input-area__send, .ai-chat-input-area__stop):disabled {
    background: var(--ai-chat-send-disabled-bg, var(--_ai-chat-send-disabled-bg));
    color: var(--ai-chat-send-disabled-color, var(--_ai-chat-send-disabled-color));
    cursor: default;
  }
  .ai-chat-prompt-input__submit :deep(svg) {
    width: 19px;
    height: 19px;
  }
  @media (prefers-reduced-motion: reduce) {
    .ai-chat-prompt-input__submit:not(.ai-chat-input-area__send, .ai-chat-input-area__stop) {
      transition: none;
    }
  }
}
</style>
