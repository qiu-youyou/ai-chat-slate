<script setup lang="ts">
import { useAiChatI18n } from './index'

const { t, locale } = useAiChatI18n()

function toggleLocale() {
  locale.value = locale.value === 'zh-CN' ? 'en' : 'zh-CN'
}
</script>

<template>
  <button
    type="button"
    class="ai-chat-language-toggle"
    :aria-label="t('languageToggle.ariaLabel')"
    :lang="locale"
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
    <span class="ai-chat-language-toggle__label">
      {{ t(locale === 'zh-CN' ? 'languageToggle.zhCN' : 'languageToggle.en') }}
    </span>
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
