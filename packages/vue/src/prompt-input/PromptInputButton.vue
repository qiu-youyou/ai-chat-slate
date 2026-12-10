<script setup lang="ts">
defineProps<{ label: string; active?: boolean; disabled?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="ai-chat-prompt-input__button"
    :aria-label="label"
    :aria-pressed="active"
    :disabled="disabled"
    :title="label"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-input__button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    min-width: var(--_ai-chat-prompt-control-size, 38px);
    height: var(--_ai-chat-prompt-control-size, 38px);
    padding: 0 7px;
    border: 1px solid transparent;
    border-radius: 9px;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    background: transparent;
    font-size: 13px;
    white-space: nowrap;
    cursor: pointer;
  }
  .ai-chat-prompt-input__button:hover:not(:disabled) {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
  .ai-chat-prompt-input__button[aria-pressed='true'],
  .ai-chat-prompt-input__button[aria-expanded='true'] {
    background: var(--ai-chat-active-bg, var(--_ai-chat-active-bg));
    color: var(--ai-chat-primary, var(--_ai-chat-primary));
  }
  .ai-chat-prompt-input__button:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: 1px;
  }
  .ai-chat-prompt-input__button :deep(svg) {
    width: 16px;
    height: 16px;
  }
}
</style>
