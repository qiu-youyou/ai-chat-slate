<script setup lang="ts">
import { computed, ref } from 'vue'
import PromptInputTextarea from './PromptInputTextarea.vue'
import PromptInputSubmit from './PromptInputSubmit.vue'
import { providePromptInput } from './promptInputContext'
import { useAiChatI18n } from '../i18n/index'

const { t } = useAiChatI18n()
const props = withDefaults(defineProps<{ disabled?: boolean; placeholder?: string }>(), {
  disabled: false,
  placeholder: undefined,
})
const defaultPlaceholder = t('promptInput.placeholder')
const emit = defineEmits<{ send: [content: string]; abort: [] }>()
const draft = ref('')
const disabled = computed(() => props.disabled)
const { submit } = providePromptInput(
  { draft, streaming: disabled, disabled, submission: 'manual' },
  (text) => {
    draft.value = ''
    emit('send', text.trim())
  },
  () => emit('abort'),
)
</script>

<template>
  <div
    class="ai-chat-prompt-input ai-chat-prompt-input--legacy ai-chat-input-area"
    :class="{ 'ai-chat-input-area--disabled': disabled }"
    @submit.prevent="submit"
  >
    <div class="ai-chat-input-area__layout">
      <div v-if="$slots.prepend" class="ai-chat-input-area__prepend"><slot name="prepend" /></div>
      <PromptInputTextarea
        class="ai-chat-input-area__textarea"
        :placeholder="placeholder ?? defaultPlaceholder"
        :max-height="200"
      />
      <PromptInputSubmit />
    </div>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-input-area {
    container: ai-chat-input / inline-size;
    min-width: 0;
    background: var(--ai-chat-input-bg, var(--_ai-chat-input-bg));
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: var(--ai-chat-input-radius, var(--_ai-chat-input-radius));
  }

  .ai-chat-input-area__layout {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding: 8px;
  }

  .ai-chat-input-area__prepend {
    align-self: center;
    display: flex;
    gap: 8px;
  }

  .ai-chat-input-area__layout :deep(.ai-chat-input-area__textarea) {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 40px;
    max-height: 200px;
    padding: 8px 10px;
    font: inherit;
    font-size: 14px;
    line-height: 1.6;
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    background: transparent;
    border: none;
    outline: none;
    resize: none;
  }

  .ai-chat-input-area__layout :deep(.ai-chat-input-area__textarea):focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: -1px;
    border-radius: 8px;
  }

  .ai-chat-input-area__layout :deep(.ai-chat-input-area__send),
  .ai-chat-input-area__layout :deep(.ai-chat-input-area__stop) {
    flex-shrink: 0;
    min-width: 64px;
    height: 40px;
    padding: 0 16px;
    font-size: 14px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }

  .ai-chat-input-area__layout :deep(.ai-chat-input-area__send) {
    color: var(--ai-chat-send-text-color, var(--_ai-chat-send-text-color));
    background: var(--ai-chat-primary, var(--_ai-chat-primary));
  }

  .ai-chat-input-area__layout :deep(.ai-chat-input-area__send):disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .ai-chat-input-area__layout :deep(.ai-chat-input-area__stop) {
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    background: var(--ai-chat-border-color, var(--_ai-chat-border-color));
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat-input (max-width: 480px) {
    .ai-chat-input-area__layout {
      flex-direction: column;
      align-items: stretch;
    }
    .ai-chat-input-area__prepend {
      align-self: flex-start;
    }
    .ai-chat-input-area__layout :deep(.ai-chat-prompt-input__submit) {
      align-self: flex-end;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-input-area__layout {
        flex-direction: column;
        align-items: stretch;
      }
      .ai-chat-input-area__prepend {
        align-self: flex-start;
      }
      .ai-chat-input-area__layout :deep(.ai-chat-prompt-input__submit) {
        align-self: flex-end;
      }
    }
  }
}
</style>
