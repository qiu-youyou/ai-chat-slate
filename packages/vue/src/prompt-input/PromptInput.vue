<script setup lang="ts">
import { computed } from 'vue'
import type { Attachment } from '@ai-chat/core'
import { providePromptInput } from './promptInputContext'

const props = withDefaults(
  defineProps<{
    status?: 'ready' | 'streaming'
    disabled?: boolean
    attachments?: Attachment[]
  }>(),
  { status: 'ready', attachments: () => [] },
)
const draft = defineModel<string>({ default: '' })
const emit = defineEmits<{ send: [text: string, attachments?: Attachment[]]; abort: [] }>()
const { submit } = providePromptInput(
  {
    draft,
    streaming: computed(() => props.status === 'streaming'),
    disabled: computed(() => props.disabled),
    submission: 'form',
  },
  (text) => {
    if (props.attachments.length) emit('send', text, [...props.attachments])
    else emit('send', text)
  },
  () => emit('abort'),
)
</script>

<template>
  <form class="ai-prompt-input" @submit.prevent="submit">
    <slot />
  </form>
</template>

<style scoped>
form.ai-prompt-input {
  container-type: inline-size;
  display: grid;
  gap: 8px;
  min-width: 0;
  padding: 9px 10px 8px;
  border: 1px solid var(--ai-chat-input-border-color, var(--_ai-chat-input-border-color));
  border-radius: var(
    --ai-chat-prompt-input-radius,
    var(--ai-chat-input-radius, var(--_ai-chat-prompt-input-radius))
  );
  background: var(
    --ai-chat-prompt-input-bg,
    var(--ai-chat-input-bg, var(--_ai-chat-prompt-input-bg))
  );
  box-shadow: var(--ai-chat-input-shadow, var(--_ai-chat-input-shadow));
}
form.ai-prompt-input:has(textarea:focus) {
  border-color: var(--ai-chat-primary, var(--_ai-chat-primary));
  box-shadow:
    0 0 0 2px var(--ai-chat-input-focus-bg, var(--_ai-chat-input-focus-bg)),
    var(--ai-chat-input-shadow, var(--_ai-chat-input-shadow));
}
</style>
