<script setup lang="ts">
defineProps<{ icon?: string; title?: string; description?: string }>()
</script>

<template>
  <div class="ai-chat-conversation__empty">
    <slot name="icon"
      ><span v-if="icon" aria-hidden="true">{{ icon }}</span></slot
    >
    <h1 v-if="title">{{ title }}</h1>
    <p v-if="description">{{ description }}</p>
    <slot />
    <slot name="suggestions" />
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-conversation__empty {
    display: grid;
    align-content: center;
    justify-items: start;
  }
  .ai-chat-conversation__empty h1 {
    margin: 12px 0 16px;
  }
  .ai-chat-conversation__empty p {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
}
</style>
