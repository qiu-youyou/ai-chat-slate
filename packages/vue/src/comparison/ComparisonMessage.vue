<template>
  <div v-if="comparison.left.content || comparison.right.content" class="ai-chat-comparison">
    <p v-if="comparison.label" class="ai-chat-comparison__label">{{ comparison.label }}</p>
    <div class="ai-chat-comparison__grid">
      <div class="ai-chat-comparison__side">
        <div
          v-if="comparison.left.label || $slots['left-actions']"
          class="ai-chat-comparison__side-header"
        >
          <span v-if="comparison.left.label" class="ai-chat-comparison__side-label">
            {{ comparison.left.label }}
          </span>
          <slot name="left-actions" />
        </div>
        <div class="ai-chat-comparison__content">
          <slot name="left">{{ comparison.left.content }}</slot>
        </div>
        <div v-if="$slots['left-footer']" class="ai-chat-comparison__side-footer">
          <slot name="left-footer" />
        </div>
      </div>
      <div class="ai-chat-comparison__side">
        <div
          v-if="comparison.right.label || $slots['right-actions']"
          class="ai-chat-comparison__side-header"
        >
          <span v-if="comparison.right.label" class="ai-chat-comparison__side-label">
            {{ comparison.right.label }}
          </span>
          <slot name="right-actions" />
        </div>
        <div class="ai-chat-comparison__content">
          <slot name="right">{{ comparison.right.content }}</slot>
        </div>
        <div v-if="$slots['right-footer']" class="ai-chat-comparison__side-footer">
          <slot name="right-footer" />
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
    margin: 6px 0;
  }

  .ai-chat-comparison__label {
    margin: 0 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    letter-spacing: 0.03em;
  }

  .ai-chat-comparison__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    align-items: start;
  }

  .ai-chat-comparison__side {
    min-width: 0;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: var(--ai-chat-radius-lg, var(--_ai-chat-radius-lg, 12px));
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .ai-chat-comparison__side-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px 8px;
    border-bottom: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  }

  .ai-chat-comparison__side-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    letter-spacing: 0.02em;
  }

  .ai-chat-comparison__content {
    padding: 12px 14px;
    font-size: var(--ai-chat-markdown-font-size, 14px);
    line-height: 1.65;
    overflow-x: auto;
    flex: 1;
  }

  .ai-chat-comparison__side-footer {
    padding: 10px 14px;
    border-top: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* 窄屏降为单列 */
  @container ai-chat (max-width: 480px) {
    .ai-chat-comparison__grid {
      grid-template-columns: 1fr;
    }
  }

  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-comparison__grid {
        grid-template-columns: 1fr;
      }
    }
  }
}
</style>
