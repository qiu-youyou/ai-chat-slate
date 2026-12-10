<script setup lang="ts">
import { computed } from 'vue'
import { useAiChatI18n } from './index'
import type { SupportedLocale } from './types'

const { t, locale } = useAiChatI18n()

const locales: { value: SupportedLocale; label: string }[] = [
  { value: 'zh-CN', label: t('languageToggle.zhCN') },
  { value: 'en', label: t('languageToggle.en') },
]

const currentLocaleLabel = computed(() => {
  return locales.find((l) => l.value === locale.value)?.label ?? locale.value
})

function toggleLocale() {
  const currentIndex = locales.findIndex((l) => l.value === locale.value)
  const nextIndex = (currentIndex + 1) % locales.length
  locale.value = locales[nextIndex].value

  // 持久化到 localStorage
  try {
    localStorage.setItem('ai-chat-locale', locale.value)
  } catch {
    // ignore storage errors
  }
}
</script>

<template>
  <button
    type="button"
    class="ai-chat-language-toggle"
    :aria-label="t('languageToggle.ariaLabel')"
    @click="toggleLocale"
  >
    <svg
      class="ai-chat-language-toggle__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.65"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z" />
      <path d="M2 12h20" />
    </svg>
    <span class="ai-chat-language-toggle__label">{{ currentLocaleLabel }}</span>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-language-toggle {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 10px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--ai-chat-text-primary, var(--_ai-chat-text-primary));
    background: var(--ai-chat-surface-elevated, var(--_ai-chat-surface-elevated));
    cursor: pointer;
    transition:
      background 0.15s,
      opacity 0.15s;
  }

  .ai-chat-language-toggle:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }

  .ai-chat-language-toggle:active {
    opacity: 0.8;
  }

  .ai-chat-language-toggle:focus-visible {
    outline: 2px solid var(--ai-chat-focus-ring, var(--_ai-chat-focus-ring));
    outline-offset: 2px;
  }

  .ai-chat-language-toggle__icon {
    width: 16px;
    height: 16px;
    flex: none;
  }

  .ai-chat-language-toggle__label {
    white-space: nowrap;
  }
}
</style>
