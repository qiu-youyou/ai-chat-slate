<script setup lang="ts">
import { useAiChatI18n } from './index'

const { t, locale } = useAiChatI18n()
</script>

<template>
  <select
    v-model="locale"
    class="ai-chat-language-toggle"
    :aria-label="t('languageToggle.ariaLabel')"
    :lang="locale"
  >
    <option value="zh-CN" lang="zh-CN">{{ t('languageToggle.zhCN') }}</option>
    <option value="en" lang="en">{{ t('languageToggle.en') }}</option>
  </select>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-language-toggle {
    box-sizing: border-box;
    min-height: 32px;
    padding-inline: 8px;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: 8px;
    font: inherit;
    font-size: 13px;
    color: var(--ai-chat-text-primary, var(--_ai-chat-text-primary));
    background: var(--ai-chat-surface-elevated, var(--_ai-chat-surface-elevated));
    cursor: pointer;
  }

  .ai-chat-language-toggle:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }

  .ai-chat-language-toggle:focus-visible {
    outline: 2px solid var(--ai-chat-focus-ring, var(--_ai-chat-focus-ring));
    outline-offset: 2px;
  }
}
</style>
