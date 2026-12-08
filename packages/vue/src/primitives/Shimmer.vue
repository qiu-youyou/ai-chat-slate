<script setup lang="ts">
defineOptions({ name: 'ChatShimmer' })
withDefaults(defineProps<{ as?: string; duration?: number }>(), { as: 'span', duration: 2000 })
</script>

<template>
  <component :is="as" class="ai-shimmer" :style="{ animationDuration: duration + 'ms' }"
    ><slot
  /></component>
</template>

<style scoped>
.ai-shimmer {
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  animation: ai-shimmer 2000ms ease-in-out infinite alternate;
}
@keyframes ai-shimmer {
  from {
    opacity: 0.72;
  }
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ai-shimmer {
    animation: none;
  }
}
</style>
