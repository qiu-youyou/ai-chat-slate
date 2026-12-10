<script setup lang="ts">
defineProps<{
  icon?: string
  title?: string
  description?: string
  suggestions?: readonly { label: string; prompt: string }[]
}>()
const emit = defineEmits<{ suggest: [prompt: string] }>()
</script>

<template>
  <div class="ai-chat-conversation__empty">
    <slot name="icon">
      <span class="ai-chat-conversation__empty-icon" aria-hidden="true">
        <template v-if="icon">{{ icon }}</template>
        <svg
          v-else
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.65"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3.5 20.5 8 12 12.5 3.5 8 12 3.5Z" />
          <path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />
        </svg>
      </span>
    </slot>
    <h1 v-if="title" class="ai-chat-conversation__empty-title">{{ title }}</h1>
    <p v-if="description" class="ai-chat-conversation__empty-description">{{ description }}</p>
    <slot />
    <div
      v-if="$slots.suggestions || suggestions?.length"
      class="ai-chat-conversation__empty-suggestions"
    >
      <slot name="suggestions">
        <button
          v-for="({ label, prompt }, index) in suggestions"
          :key="index"
          type="button"
          class="ai-chat-conversation__empty-suggestion"
          @click="emit('suggest', prompt)"
        >
          {{ label }}
        </button>
      </slot>
    </div>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-conversation__empty {
    display: grid;
    align-content: center;
    justify-items: start;
  }
  .ai-chat-conversation__empty-icon {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--ai-chat-primary, var(--_ai-chat-primary));
    color: var(--ai-chat-send-text-color, var(--_ai-chat-send-text-color));
  }
  .ai-chat-conversation__empty-icon svg {
    width: 22px;
    height: 22px;
    stroke-width: 1.5;
  }
  .ai-chat-conversation__empty-title {
    margin: 12px 0 16px;
    font-size: clamp(24px, 2.5vw, 33px);
    line-height: 1.28;
    letter-spacing: -0.035em;
    font-weight: 710;
  }
  .ai-chat-conversation__empty-description {
    margin: 0 0 12px;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
  .ai-chat-conversation__empty-suggestions {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }
  .ai-chat-conversation__empty-suggestion {
    min-height: 38px;
    padding-inline: 9px;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: 9px;
    background: transparent;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .ai-chat-conversation__empty-suggestion:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
  }
  .ai-chat-conversation__empty-suggestion:active {
    background: var(--ai-chat-active-bg, var(--_ai-chat-active-bg));
  }
  .ai-chat-conversation__empty-suggestion:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: 1px;
  }
  @media (pointer: coarse) {
    .ai-chat-conversation__empty-suggestion {
      min-height: 44px;
    }
  }
}
</style>
