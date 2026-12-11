<script setup lang="ts">
import { computed } from 'vue'
import { useAiChatI18n } from '../i18n/index'
import type { LanguageOption } from './languageOption'

const props = defineProps<{
  locales?: readonly LanguageOption[]
  modelValue?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [locale: string] }>()

const { t, locale } = useAiChatI18n()
const options = computed(
  () =>
    props.locales ?? [
      { value: 'zh-CN', label: t('languageToggle.zhCN') },
      { value: 'en', label: t('languageToggle.en') },
    ],
)
const selectedLocale = computed(() => props.modelValue ?? locale.value)

function selectLocale(event: Event) {
  const select = event.currentTarget as HTMLSelectElement
  const value = select.value
  if (props.modelValue === undefined) {
    locale.value = value
  } else {
    select.value = props.modelValue
  }
  emit('update:modelValue', value)
}
</script>

<template>
  <select
    :value.prop="selectedLocale"
    class="ai-chat-language-toggle"
    :aria-label="t('languageToggle.ariaLabel')"
    :lang="locale"
    @change="selectLocale"
  >
    <option
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :selected="option.value === selectedLocale"
      :lang="option.value"
    >
      {{ option.label }}
    </option>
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
