<script setup lang="ts">
import { computed, inject } from 'vue'
import { formatToolValue, toolCallKey } from './toolCallContext'
import { useAiChatI18n } from '../i18n/index'

const toolCall = inject(toolCallKey)
const { t } = useAiChatI18n()
const output = computed(() => {
  const call = toolCall?.value
  if (call?.id === undefined) return undefined
  if ('error' in call)
    return { label: t('toolCall.outputFailed'), text: call.error, duration: call.duration }
  if ('result' in call)
    return {
      label: t('toolCall.outputSuccess'),
      text: formatToolValue(call.result),
      duration: call.duration,
    }
  return undefined
})
</script>

<template>
  <div v-if="output" class="ai-chat-tool-call__output">
    <slot :output="output">
      <strong>{{ output.label }}</strong><span v-if="output.duration !== undefined">
        · {{ output.duration }} ms</span
      >
      <pre tabindex="0">{{ output.text }}</pre>
    </slot>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-tool-call__output pre {
    margin: 4px 0;
    overflow: auto;
  }
}
</style>
