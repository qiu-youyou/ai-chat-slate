<script setup lang="ts">
import { useAiChatI18n } from '../i18n/index'

const { t } = useAiChatI18n()
</script>

<template>
  <p class="ai-chat-attachment__empty">
    <slot>{{ t('attachment.empty') }}</slot>
  </p>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-attachment__empty {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
}
</style>
