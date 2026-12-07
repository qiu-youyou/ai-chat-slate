<script setup lang="ts">
import { computed, provide } from 'vue'
import type { Attachment } from '@aichatslate/core'
import { promptInputKey } from './promptInputContext'

const props = withDefaults(
  defineProps<{
    status?: 'ready' | 'streaming'
    disabled?: boolean
    attachments?: Attachment[]
    legacy?: boolean
  }>(),
  { status: 'ready', attachments: () => [] },
)
const draft = defineModel<string>({ default: '' })
const emit = defineEmits<{ send: [text: string, attachments?: Attachment[]]; abort: [] }>()
const streaming = computed(() => props.status === 'streaming')
const disabled = computed(() => props.disabled)
const canSend = computed(() => !!draft.value.trim() && !streaming.value && !disabled.value)

function submit() {
  if (!canSend.value) return
  const text = draft.value.trim()
  draft.value = ''
  if (props.attachments.length) emit('send', text, [...props.attachments])
  else emit('send', text)
}
function abort() {
  if (streaming.value) emit('abort')
}
provide(promptInputKey, { draft, streaming, disabled, canSend, submit, abort })
</script>

<template>
  <component
    :is="legacy ? 'div' : 'form'"
    class="ai-prompt-input"
    :class="{ 'ai-prompt-input--legacy': legacy }"
    @submit.prevent="submit"
  >
    <slot />
  </component>
</template>

<style scoped>
.ai-prompt-input:not(.ai-prompt-input--legacy) {
  container-type: inline-size;
  display: grid;
  gap: 8px;
  min-width: 0;
  padding: 9px 10px 8px;
  border: 1px solid var(--ai-chat-input-border-color, #ced8e8);
  border-radius: var(--ai-chat-input-radius, 19px);
  background: var(--ai-chat-input-bg, #fff);
  box-shadow: var(--ai-chat-input-shadow, none);
}
.ai-prompt-input:not(.ai-prompt-input--legacy):has(textarea:focus) {
  border-color: var(--ai-chat-primary, #2858d6);
  box-shadow:
    0 0 0 2px var(--ai-chat-input-focus-bg, #edf3ff),
    var(--ai-chat-input-shadow, 0 0 transparent);
}
</style>
