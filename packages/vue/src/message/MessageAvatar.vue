<script setup lang="ts">
import type { MessageRole } from '@ai-chat/core'
import { useAiChatI18n } from '../i18n/index'

defineProps<{ role: MessageRole }>()
const { t } = useAiChatI18n()
</script>

<template>
  <svg
    v-if="role === 'user'"
    class="ai-chat-message-avatar"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.65"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="8" r="3.2" />
    <path d="M5.5 19v-1a4.5 4.5 0 0 1 4.5-4.5h4a4.5 4.5 0 0 1 4.5 4.5v1" />
  </svg>
  <svg
    v-else-if="role === 'assistant'"
    class="ai-chat-message-avatar"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.65"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3.5 20.5 8 12 12.5 3.5 8 12 3.5Z" />
    <path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5" />
  </svg>
  <span v-else>{{ t('message.system') }}</span>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message-avatar {
    width: 18px;
    height: 18px;
  }
}
</style>
