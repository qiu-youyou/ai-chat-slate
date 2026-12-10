<script setup lang="ts">
import { useData } from 'vitepress'

const { isDark } = useData()
</script>

<template>
  <div class="demo-container" :data-theme="isDark ? 'dark' : 'light'">
    <slot />
  </div>
</template>

<style scoped>
.demo-container {
  min-width: 0;
  color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  padding: clamp(12px, 3vw, 24px);
  margin: 16px 0;
  background: var(--vp-c-bg-soft);
}
</style>
