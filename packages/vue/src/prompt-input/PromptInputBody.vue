<script setup lang="ts">
defineProps<{ inline?: boolean }>()
</script>

<template>
  <div class="ai-chat-prompt-input__body" :class="{ 'ai-chat-prompt-input__body--inline': inline }">
    <slot />
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-input__body--inline {
    grid-column: 1 / -1;
    display: flex;
    align-items: flex-end;
    gap: 6px;
    min-width: 0;
  }
  .ai-chat-prompt-input__body--inline > :slotted(.ai-chat-prompt-input__textarea) {
    flex: 1 1 0;
    min-width: 0;
    align-self: center;
  }
}
</style>
