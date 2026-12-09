<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: '移除附件' })
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <button
    type="button"
    class="ai-chat-attachment__remove"
    :aria-label="label"
    :title="label"
    @click="emit('remove')"
  >
    <slot>×</slot>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-attachment__remove {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    flex: none;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .ai-chat-attachment__remove:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
}
</style>
