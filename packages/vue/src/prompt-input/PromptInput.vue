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
  <form class="ai-chat-prompt-input" @submit.prevent="submit">
    <div class="ai-chat-prompt-input__layout"><slot /></div>
  </form>
</template>

<style scoped>
@layer ai-chat-components {
  form.ai-chat-prompt-input {
    container: ai-chat-prompt / inline-size;
    min-width: 0;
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
  .ai-chat-prompt-input__layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: 8px;
    padding: 9px 10px 8px;
  }
  .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__header) {
    grid-column: 1 / -1;
  }
  form.ai-chat-prompt-input:has(textarea:focus) {
    border-color: var(--ai-chat-primary, var(--_ai-chat-primary));
    box-shadow:
      0 0 0 2px var(--ai-chat-input-focus-bg, var(--_ai-chat-input-focus-bg)),
      var(--ai-chat-input-shadow, var(--_ai-chat-input-shadow));
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat-prompt (max-width: 640px) {
    .ai-chat-prompt-input__layout {
      padding-inline: 8px;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 640px) {
      .ai-chat-prompt-input__layout {
        padding-inline: 8px;
      }
    }
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat-prompt (max-width: 480px) {
    .ai-chat-prompt-input__layout {
      grid-template-columns: minmax(0, 1fr);
    }
    .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__submit) {
      justify-self: end;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-prompt-input__layout {
        grid-template-columns: minmax(0, 1fr);
      }
      .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__submit) {
        justify-self: end;
      }
    }
  }
}
</style>
