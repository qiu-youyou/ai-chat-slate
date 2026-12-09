<script setup lang="ts">
import { computed, inject } from 'vue'
import { formatToolValue, toolCallKey } from './toolCallContext'

const toolCall = inject(toolCallKey)
const input = computed(() => {
  const call = toolCall?.value
  if (call?.id === undefined) return call?.content
  try {
    const json = JSON.parse(call.arguments)
    return JSON.stringify(json, null, 2)
  } catch {
    return formatToolValue(call.arguments)
  }
})
</script>

<template>
  <div v-if="input" class="ai-chat-tool-call__input">
    <slot :input="input"
      ><strong>参数</strong>
      <pre tabindex="0">{{ input }}</pre>
    </slot>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-tool-call__input pre {
    margin: 4px 0;
    overflow: auto;
  }
}
</style>
