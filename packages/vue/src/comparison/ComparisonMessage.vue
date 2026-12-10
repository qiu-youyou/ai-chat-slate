<template>
  <div
    v-if="comparison.left.content || comparison.right.content"
    class="ai-chat-comparison"
    :aria-label="comparison.label"
  >
    <p v-if="comparison.label" class="ai-chat-comparison__label">{{ comparison.label }}</p>
    <div class="ai-chat-comparison__grid">
      <div class="ai-chat-comparison__side">
        <p v-if="comparison.left.label" class="ai-chat-comparison__side-label">
          {{ comparison.left.label }}
        </p>
        <div class="ai-chat-comparison__content">
          <slot name="left">{{ comparison.left.content }}</slot>
        </div>
      </div>
      <div class="ai-chat-comparison__side">
        <p v-if="comparison.right.label" class="ai-chat-comparison__side-label">
          {{ comparison.right.label }}
        </p>
        <div class="ai-chat-comparison__content">
          <slot name="right">{{ comparison.right.content }}</slot>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ComparisonItem } from '@ai-chat/core'

defineProps<{
  comparison: { left: ComparisonItem; right: ComparisonItem; label?: string }
}>()
</script>

<style scoped>
@layer ai-chat-components {
  .ai-chat-comparison {
    width: 100%;
  }

  .ai-chat-comparison__label {
    margin: 0 0 8px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ai-chat-text-secondary, #888);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .ai-chat-comparison__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .ai-chat-comparison__side {
    min-width: 0;
    overflow-x: auto;
  }

  .ai-chat-comparison__side-label {
    margin: 0 0 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--ai-chat-text-secondary, #888);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .ai-chat-comparison__content {
    font-size: var(--ai-chat-font-size, 14px);
    color: var(--ai-chat-text, currentColor);
    line-height: 1.6;
  }

  @media (max-width: 480px) {
    .ai-chat-comparison__grid {
      grid-template-columns: 1fr;
    }
  }
}
</style>
