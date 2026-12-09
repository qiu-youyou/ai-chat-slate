<script setup lang="ts">
defineOptions({ name: 'ChatShimmer' })
withDefaults(defineProps<{ as?: string; duration?: number }>(), { as: 'span', duration: 2000 })
</script>

<template>
  <component :is="as" class="ai-chat-shimmer" :style="{ animationDuration: duration + 'ms' }"
    ><slot
  /></component>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-shimmer {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    animation: ai-chat-shimmer 2000ms ease-in-out infinite alternate;
  }
  @media (prefers-reduced-motion: reduce) {
    .ai-chat-shimmer {
      animation: none;
    }
  }
}

@layer ai-chat-animations {
  @keyframes ai-chat-shimmer {
    from {
      opacity: 0.72;
    }
    to {
      opacity: 1;
    }
  }
}
</style>
