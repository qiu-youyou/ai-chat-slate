<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    placeholder?: string
  }>(),
  {
    disabled: false,
    placeholder: '输入消息，Enter 发送，Shift+Enter 换行',
  },
)

const emit = defineEmits<{
  send: [content: string]
  abort: []
}>()

const draft = ref('')
const textareaRef = ref<HTMLTextAreaElement | null>(null)

function submit(): void {
  const content = draft.value.trim()
  if (!content || props.disabled) return
  emit('send', content)
  draft.value = ''
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Enter') return
  if (event.shiftKey) return
  // 输入法组合（如中文候选词确认）期间不发送
  if (event.isComposing) return
  event.preventDefault()
  submit()
}

// 内容随输入高度自适应
watch(draft, async () => {
  await nextTick()
  const el = textareaRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 200)}px`
})
</script>

<template>
  <div class="ai-input-area" :class="{ 'ai-input-area--disabled': disabled }">
    <div v-if="$slots.prepend" class="ai-input-area__prepend">
      <slot name="prepend" />
    </div>
    <textarea
      ref="textareaRef"
      v-model="draft"
      class="ai-input-area__textarea"
      :placeholder="placeholder"
      :disabled="disabled"
      rows="1"
      @keydown="handleKeydown"
    />
    <button v-if="disabled" class="ai-input-area__stop" type="button" @click="emit('abort')">
      停止
    </button>
    <button
      v-else
      class="ai-input-area__send"
      type="button"
      :disabled="!draft.trim()"
      @click="submit"
    >
      发送
    </button>
  </div>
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

.ai-input-area__textarea {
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

.ai-input-area__textarea:focus-visible {
  outline: 2px solid var(--ai-chat-primary, #6366f1);
  outline-offset: -1px;
  border-radius: 8px;
}

.ai-input-area__send,
.ai-input-area__stop {
  flex-shrink: 0;
  min-width: 64px;
  height: 40px;
  padding: 0 16px;
  font-size: 14px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.ai-input-area__send {
  color: var(--ai-chat-user-bubble-text-color, #ffffff);
  background: var(--ai-chat-primary, #6366f1);
}

.ai-input-area__send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ai-input-area__stop {
  color: var(--ai-chat-text-color, #1f2328);
  background: var(--ai-chat-border-color, #e5e7eb);
}
</style>
