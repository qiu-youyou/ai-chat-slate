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
    gap: 8px;
    min-width: 44px;
    height: 44px;
    padding: 0 9px;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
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
  .ai-chat-prompt-input__button :deep(svg) {
    width: 16px;
    height: 16px;
  }
}
</style>
