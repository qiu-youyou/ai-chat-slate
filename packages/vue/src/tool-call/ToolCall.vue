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
  border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  border-radius: 10px;
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  background: var(--ai-chat-tool-bg, var(--_ai-chat-tool-bg));
}
</style>
