<script setup lang="ts">
defineProps<{ tone: 'error' | 'warning' | 'success' }>()
</script>

<template>
  <span class="ai-chat-status-badge" :class="`ai-chat-status-badge--${tone}`"><slot /></span>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-status-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: var(--ai-chat-radius-sm, 8px);
    color: var(--_ai-chat-status-color);
    background: color-mix(in srgb, var(--_ai-chat-status-color) 13%, transparent);
    font-size: 12px;
    font-weight: 650;
  }
  .ai-chat-status-badge--error {
    --_ai-chat-status-color: var(--ai-chat-color-error, var(--_ai-chat-color-error));
  }
  .ai-chat-status-badge--warning {
    --_ai-chat-status-color: var(--ai-chat-color-warning, var(--_ai-chat-color-warning));
  }
  .ai-chat-status-badge--success {
    --_ai-chat-status-color: var(--ai-chat-color-success, var(--_ai-chat-color-success));
  }
}
</style>
