<script setup lang="ts">
defineProps<{ label: string; active?: boolean; disabled?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="ai-prompt-input__button"
    :aria-label="label"
    :aria-pressed="active"
    :disabled="disabled"
    :title="label"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<style scoped>
.ai-prompt-input__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 44px;
  height: 44px;
  padding: 0 9px;
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: 9px;
  color: var(--ai-chat-muted-color, #6b7280);
  background: transparent;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
.ai-prompt-input__button:hover:not(:disabled) {
  background: var(--ai-chat-hover-bg, rgba(128, 128, 128, 0.15));
}
.ai-prompt-input__button[aria-pressed='true'],
.ai-prompt-input__button[aria-expanded='true'] {
  background: var(--ai-chat-active-bg, #eef2ff);
  color: var(--ai-chat-primary, #2858d6);
}
.ai-prompt-input__button :deep(svg) {
  width: 16px;
  height: 16px;
}
</style>
