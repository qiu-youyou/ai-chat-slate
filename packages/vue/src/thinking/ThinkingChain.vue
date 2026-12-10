<script setup lang="ts">
import type { ThinkingStep } from '@ai-chat/core'

defineProps<{ steps?: ThinkingStep[] }>()

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return ms < 10000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms / 1000)}s`
}
</script>

<template>
  <ul v-if="steps?.length" class="ai-chat-thinking-chain">
    <li
      v-for="step in steps"
      :key="step.id"
      class="ai-chat-thinking-chain__step"
      :class="`ai-chat-thinking-chain__step--${step.status}`"
    >
      <span class="ai-chat-thinking-chain__icon" aria-hidden="true">
        <!-- pending: 灰色空圆圈 -->
        <svg
          v-if="step.status === 'pending'"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <!-- active: accent 色脉冲圆点 -->
        <svg
          v-else-if="step.status === 'active'"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            class="ai-chat-thinking-chain__active-ring"
            cx="7"
            cy="7"
            r="5"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
          />
          <circle cx="7" cy="7" r="2.5" fill="currentColor" />
        </svg>
        <!-- complete: 绿色对勾 -->
        <svg
          v-else-if="step.status === 'complete'"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="7" cy="7" r="6" fill="currentColor" />
          <path
            d="M4.5 7L6.5 9L9.5 5"
            stroke="white"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <!-- error: 红色叹号 -->
        <svg
          v-else-if="step.status === 'error'"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="7" cy="7" r="6" fill="currentColor" />
          <path d="M7 4.5V7.5" stroke="white" stroke-width="1.5" stroke-linecap="round" />
          <circle cx="7" cy="9.5" r="0.75" fill="white" />
        </svg>
      </span>
      <span class="ai-chat-thinking-chain__info">
        <span class="ai-chat-thinking-chain__label">{{ step.label }}</span>
        <span v-if="step.duration != null" class="ai-chat-thinking-chain__duration">
          {{ formatDuration(step.duration) }}
        </span>
        <span v-if="step.error" class="ai-chat-thinking-chain__error">{{ step.error }}</span>
      </span>
    </li>
  </ul>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-thinking-chain {
    list-style: none;
    margin: 4px 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ai-chat-thinking-chain__step {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    font-size: 13px;
    line-height: 1.5;
  }

  .ai-chat-thinking-chain__icon {
    flex-shrink: 0;
    margin-top: 1px;
    display: flex;
    align-items: center;
  }

  /* status 色 */
  .ai-chat-thinking-chain__step--pending .ai-chat-thinking-chain__icon {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }

  .ai-chat-thinking-chain__step--active .ai-chat-thinking-chain__icon {
    color: var(--ai-chat-color-accent, var(--_ai-chat-primary));
  }

  .ai-chat-thinking-chain__step--complete .ai-chat-thinking-chain__icon {
    color: var(--ai-chat-color-success, var(--_ai-chat-color-success));
  }

  .ai-chat-thinking-chain__step--error .ai-chat-thinking-chain__icon {
    color: var(--ai-chat-color-error, var(--_ai-chat-color-error));
  }

  /* complete 渐入 */
  @keyframes ai-chat-chain-fadein {
    from {
      opacity: 0;
      transform: scale(0.7);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .ai-chat-thinking-chain__step--complete .ai-chat-thinking-chain__icon {
    animation: ai-chat-chain-fadein 0.2s ease-out both;
  }

  /* active 脉冲 */
  @keyframes ai-chat-chain-pulse {
    0%,
    100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.4;
      transform: scale(1.3);
    }
  }

  .ai-chat-thinking-chain__active-ring {
    transform-origin: center;
    animation: ai-chat-chain-pulse 1.4s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .ai-chat-thinking-chain__step--complete .ai-chat-thinking-chain__icon {
      animation: none;
    }
    .ai-chat-thinking-chain__active-ring {
      animation: none;
    }
  }

  .ai-chat-thinking-chain__info {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 6px;
  }

  .ai-chat-thinking-chain__label {
    color: var(--ai-chat-color-text-primary, var(--_ai-chat-text-color));
  }

  .ai-chat-thinking-chain__step--pending .ai-chat-thinking-chain__label {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }

  .ai-chat-thinking-chain__duration {
    font-size: 11px;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }

  .ai-chat-thinking-chain__error {
    width: 100%;
    font-size: 11px;
    color: var(--ai-chat-color-error, var(--_ai-chat-color-error));
  }
}
</style>
