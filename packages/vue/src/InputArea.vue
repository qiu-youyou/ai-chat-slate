<script setup lang="ts">
import { ref } from 'vue'
import PromptInput from './PromptInput.vue'
import PromptInputTextarea from './PromptInputTextarea.vue'
import PromptInputSubmit from './PromptInputSubmit.vue'

withDefaults(defineProps<{ disabled?: boolean; placeholder?: string }>(), {
  disabled: false,
  placeholder: '输入消息，Enter 发送，Shift+Enter 换行',
})
const emit = defineEmits<{ send: [content: string]; abort: [] }>()
const draft = ref('')
</script>

<template>
  <PromptInput
    v-model="draft"
    legacy
    class="ai-input-area"
    :class="{ 'ai-input-area--disabled': disabled }"
    :status="disabled ? 'streaming' : 'ready'"
    :disabled="disabled"
    @send="emit('send', $event)"
    @abort="emit('abort')"
  >
    <div v-if="$slots.prepend" class="ai-input-area__prepend"><slot name="prepend" /></div>
    <PromptInputTextarea
      legacy
      class="ai-input-area__textarea"
      :placeholder="placeholder"
      :max-height="200"
    />
    <PromptInputSubmit legacy />
  </PromptInput>
</template>

<style scoped>
.ai-input-area {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: var(--ai-chat-input-bg, #f9fafb);
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: var(--ai-chat-input-radius, 12px);
  padding: 8px;
}

.ai-input-area__prepend {
  align-self: center;
  display: flex;
  gap: 8px;
}

:deep(.ai-input-area__textarea) {
  flex: 1 1 auto;
  min-height: 40px;
  max-height: 200px;
  padding: 8px 10px;
  font: inherit;
  font-size: 14px;
  line-height: 1.6;
  color: var(--ai-chat-text-color, #1f2328);
  background: transparent;
  border: none;
  outline: none;
  resize: none;
}

:deep(.ai-input-area__textarea):focus-visible {
  outline: 2px solid var(--ai-chat-primary, #6366f1);
  outline-offset: -1px;
  border-radius: 8px;
}

:deep(.ai-input-area__send),
:deep(.ai-input-area__stop) {
  flex-shrink: 0;
  min-width: 64px;
  height: 40px;
  padding: 0 16px;
  font-size: 14px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

:deep(.ai-input-area__send) {
  color: var(--ai-chat-user-bubble-text-color, #ffffff);
  background: var(--ai-chat-primary, #6366f1);
}

:deep(.ai-input-area__send):disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

:deep(.ai-input-area__stop) {
  color: var(--ai-chat-text-color, #1f2328);
  background: var(--ai-chat-border-color, #e5e7eb);
}
</style>
