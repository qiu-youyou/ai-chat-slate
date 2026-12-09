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
    class="ai-chat-button"
    :class="`ai-chat-button--${variant}`"
    :type="type"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-button {
    min-height: 40px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: var(--ai-chat-button-radius, var(--_ai-chat-button-radius));
    font: inherit;
    font-size: 14px;
    cursor: pointer;
    transition:
      filter var(--ai-chat-duration-fast, 0.12s) var(--ai-chat-easing, ease),
      color var(--ai-chat-duration-fast, 0.12s) var(--ai-chat-easing, ease),
      background-color var(--ai-chat-duration-fast, 0.12s) var(--ai-chat-easing, ease);
  }

  .ai-chat-button--primary {
    color: var(--ai-chat-button-text-color, var(--_ai-chat-button-text-color));
    background: var(--ai-chat-primary, var(--_ai-chat-primary));
  }

  .ai-chat-button--secondary {
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    background: var(--ai-chat-input-bg, var(--_ai-chat-input-bg));
    border-color: var(--ai-chat-border-color, var(--_ai-chat-border-color));
  }

  .ai-chat-button:enabled:hover {
    filter: brightness(0.94);
  }

  .ai-chat-button:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: 2px;
  }

  .ai-chat-button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  @media (prefers-reduced-motion: reduce) {
    .ai-chat-button {
      transition: none;
    }
  }
}
</style>
