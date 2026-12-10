<script setup lang="ts">
defineProps<{
  label: string
  disabled?: boolean
  pressed?: boolean
  activeIcon?: string
  inactiveIcon?: string
}>()
const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    type="button"
    class="ai-chat-message-action"
    :class="{ 'ai-chat-message-action--pressed': pressed }"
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
@layer ai-chat-components {
  .ai-chat-message-action {
    display: inline-grid;
    place-items: center;
    min-width: 44px;
    height: 44px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: 9px;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    background: transparent;
    cursor: pointer;
  }
  .ai-chat-message-action:hover:not(:disabled) {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
  .ai-chat-message-action--pressed {
    color: var(--ai-chat-primary, var(--_ai-chat-primary));
  }
  .ai-chat-message-action:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: -2px;
  }
  .ai-chat-message-action:disabled {
    cursor: default;
    opacity: 0.5;
  }
  .ai-chat-message-action :deep(svg) {
    width: 18px;
    height: 18px;
  }
}
</style>
