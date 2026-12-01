<script setup lang="ts">
defineOptions({ name: 'AiChatButton' })

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  {
    variant: 'primary',
    type: 'button',
    disabled: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()
</script>

<template>
  <button
    class="ai-button"
    :class="`ai-button--${variant}`"
    :type="type"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.ai-button {
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid transparent;
  border-radius: var(--ai-chat-button-radius, 8px);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.ai-button--primary {
  color: var(--ai-chat-user-bubble-text-color, #fff);
  background: var(--ai-chat-primary, #4f46e5);
}

.ai-button--secondary {
  color: var(--ai-chat-text-color, #1f2328);
  background: var(--ai-chat-input-bg, #f9fafb);
  border-color: var(--ai-chat-border-color, #e5e7eb);
}

.ai-button:enabled:hover {
  filter: brightness(0.94);
}

.ai-button:focus-visible {
  outline: 2px solid var(--ai-chat-primary, #4f46e5);
  outline-offset: 2px;
}

.ai-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
