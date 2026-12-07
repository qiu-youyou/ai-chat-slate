<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean; pressed?: boolean }>()
const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    type="button"
    class="ai-message-action"
    :aria-label="label"
    :title="label"
    :disabled="disabled"
    :aria-pressed="pressed"
    @click="emit('click', $event)"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<style scoped>
.ai-message-action {
  display: inline-grid;
  place-items: center;
  min-width: 44px;
  height: 44px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 9px;
  color: var(--ai-chat-muted-color, #6b7280);
  background: transparent;
  cursor: pointer;
}
.ai-message-action:hover:not(:disabled) {
  background: var(--ai-chat-hover-bg, rgba(128, 128, 128, 0.15));
}
.ai-message-action[aria-pressed='true'] {
  color: var(--ai-chat-primary, #6366f1);
  background: var(--ai-chat-active-bg, #eef2ff);
}
.ai-message-action :deep(svg) {
  width: 16px;
  height: 16px;
}
</style>
