<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: '移除附件' })
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <button
    type="button"
    class="ai-attachment__remove"
    :aria-label="label"
    :title="label"
    @click="emit('remove')"
  >
    <slot>×</slot>
  </button>
</template>

<style scoped>
.ai-attachment__remove {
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
.ai-attachment__remove:hover {
  background: var(--ai-chat-hover-bg, rgba(128, 128, 128, 0.15));
}
</style>
