<script setup lang="ts">
withDefaults(defineProps<{ stream: string; showCursor?: boolean }>(), {
  showCursor: true,
})
</script>

<template>
  <span class="ai-stream-text">
    <span class="ai-stream-text__content">{{ stream }}</span>
    <span v-if="showCursor" class="ai-stream-text__cursor" aria-hidden="true" />
  </span>
</template>

<style scoped>
.ai-stream-text__content {
  white-space: pre-wrap;
  word-break: break-word;
}

.ai-stream-text__cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: var(--ai-chat-primary, var(--_ai-chat-primary));
  animation: ai-stream-cursor 1s steps(2, start) infinite;
}

@keyframes ai-stream-cursor {
  to {
    visibility: hidden;
  }
}
</style>
