<script setup lang="ts">
import { inject } from 'vue'
import { promptInputKey } from './promptInputContext'
import { useAiChatI18n } from '../i18n/index'

const { streaming, canSend, submit, abort, submission } = inject(promptInputKey)!
const { t } = useAiChatI18n()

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
    :aria-label="streaming ? t('promptInput.stop') : t('promptInput.send')"
    :title="streaming ? t('promptInput.stop') : t('promptInput.send')"
    @click="handleClick"
  >
    <slot v-if="streaming" name="stop"
      ><svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.65"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor" stroke="none" /></svg
    ></slot>
    <slot v-else
      ><svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.65"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5m-6 6 6-6 6 6" /></svg
    ></slot>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-input__submit:not(.ai-chat-input-area__send, .ai-chat-input-area__stop) {
    display: inline-grid;
    place-items: center;
    width: var(--_ai-chat-prompt-control-size, 38px);
    height: var(--_ai-chat-prompt-control-size, 38px);
    flex: none;
    border: 0;
    border-radius: var(--ai-chat-send-radius, 50%);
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
  .ai-chat-prompt-input__submit:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: 1px;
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
