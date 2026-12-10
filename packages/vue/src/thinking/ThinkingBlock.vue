<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { ThinkingInfo } from '@ai-chat/core'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{ info: ThinkingInfo }>()

const { t } = useAiChatI18n()
const expanded = ref(false)
const userTouched = ref(false)

// 未被用户触碰时，跟随 active 自动展开/折叠
watch(
  () => props.info.active,
  (active) => {
    if (!userTouched.value) {
      expanded.value = active === true
    }
  },
  { immediate: true },
)

function toggle() {
  userTouched.value = true
  expanded.value = !expanded.value
}

const label = computed(() => {
  if (props.info.active === true) return t('thinking.active')
  if (props.info.active === false && props.info.duration != null) {
    const secs =
      props.info.duration < 10000
        ? (props.info.duration / 1000).toFixed(1)
        : String(Math.round(props.info.duration / 1000))
    return t('thinking.completed', { seconds: secs })
  }
  return t('thinking.defaultTitle')
})
</script>

<template>
  <div class="ai-chat-thinking-block">
    <button
      type="button"
      class="ai-chat-thinking-block__trigger"
      :class="{ 'ai-chat-thinking-block__trigger--active': info.active }"
      @click="toggle"
    >
      <span class="ai-chat-thinking-block__icon" aria-hidden="true">
        <svg
          v-if="info.active"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            class="ai-chat-thinking-block__pulse"
            cx="7"
            cy="7"
            r="5"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
          />
          <circle cx="7" cy="7" r="2.5" fill="currentColor" />
        </svg>
        <svg
          v-else
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            :d="expanded ? 'M3 5.5L7 9.5L11 5.5' : 'M5.5 3L9.5 7L5.5 11'"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span class="ai-chat-thinking-block__label">{{ label }}</span>
    </button>
    <div v-show="expanded" class="ai-chat-thinking-block__body">
      <p class="ai-chat-thinking-block__content">{{ info.content }}</p>
    </div>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-thinking-block {
    margin: 4px 0 8px;
  }

  .ai-chat-thinking-block__trigger {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 4px;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    font-size: 12px;
    line-height: 1.5;
    border-radius: 4px;
    transition: color 0.15s ease;
  }

  .ai-chat-thinking-block__trigger:hover {
    color: var(--ai-chat-color-text-primary, var(--_ai-chat-text-color));
    background: rgba(128, 128, 128, 0.15);
  }

  .ai-chat-thinking-block__trigger--active .ai-chat-thinking-block__icon {
    color: var(--ai-chat-color-accent, var(--_ai-chat-primary));
  }

  .ai-chat-thinking-block__icon {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .ai-chat-thinking-block__label {
    white-space: nowrap;
  }

  .ai-chat-thinking-block__body {
    margin-top: 6px;
    padding-left: 12px;
    border-left: 2px solid var(--ai-chat-color-border, var(--_ai-chat-border-color));
  }

  .ai-chat-thinking-block__content {
    margin: 0;
    font-size: 13px;
    line-height: 1.65;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  /* 呼吸动画：pulse 圆圈 */
  @keyframes ai-chat-thinking-pulse {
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

  .ai-chat-thinking-block__pulse {
    transform-origin: center;
    animation: ai-chat-thinking-pulse 1.4s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .ai-chat-thinking-block__pulse {
      animation: none;
    }
  }
}
</style>
