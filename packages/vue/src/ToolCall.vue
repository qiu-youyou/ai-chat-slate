<script setup lang="ts">
import { provide, ref, toRef } from 'vue'
import type { ToolCall, LegacyToolCall } from '@aichatslate/core'
import { toolCallKey } from './toolCallContext'

const props = defineProps<{ toolCall?: ToolCall | LegacyToolCall; defaultOpen?: boolean }>()
provide(toolCallKey, toRef(props, 'toolCall'))
const open = ref(props.defaultOpen ?? false)
</script>

<template>
  <details
    class="ai-tool-call"
    :open="open"
    @toggle="open = ($event.currentTarget as HTMLDetailsElement).open"
  >
    <slot />
  </details>
</template>

<style scoped>
.ai-tool-call {
  margin: 12px 0;
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: 10px;
  color: var(--ai-chat-muted-color, #6b7280);
  background: var(--ai-chat-tool-bg, #f0f4fa);
}
</style>
