<script setup lang="ts">
import { inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { promptInputKey } from './promptInputContext'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    label?: string
    maxHeight?: number
  }>(),
  { label: '消息', maxHeight: 130, placeholder: '' },
)
const { draft, disabled, submit, submission } = inject(promptInputKey)!
const textarea = ref<HTMLTextAreaElement | null>(null)
let observer: ResizeObserver | undefined

function resize() {
  const node = textarea.value
  if (!node) return
  node.style.height = 'auto'
  node.style.height = Math.min(node.scrollHeight, props.maxHeight) + 'px'
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  submit()
}

watch([draft, () => props.maxHeight], resize, { flush: 'post' })
onMounted(() => {
  resize()
  if (typeof ResizeObserver === 'undefined' || !textarea.value) return
  let width = textarea.value.clientWidth
  observer = new ResizeObserver(() => {
    const nextWidth = textarea.value?.clientWidth
    if (nextWidth === undefined || nextWidth === width) return
    width = nextWidth
    resize()
  })
  observer.observe(textarea.value)
})
onUnmounted(() => observer?.disconnect())
defineExpose({ focus: () => textarea.value?.focus() })
</script>

<template>
  <textarea
    ref="textarea"
    v-model="draft"
    class="ai-chat-prompt-input__textarea"
    :class="{ 'ai-chat-prompt-input__textarea--legacy': submission === 'manual' }"
    :aria-label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    rows="1"
    :style="{ maxHeight: maxHeight + 'px' }"
    @keydown="handleKeydown"
  />
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-input__textarea:not(.ai-chat-prompt-input__textarea--legacy) {
    box-sizing: border-box;
    display: block;
    width: 100%;
    min-height: var(--ai-chat-textarea-min-height, var(--_ai-chat-textarea-min-height));
    resize: none;
    overflow-y: auto;
    padding: 6px 6px 4px;
    border: 0;
    background: transparent;
    font: inherit;
    font-size: var(--ai-chat-textarea-font-size, var(--_ai-chat-textarea-font-size));
    line-height: 1.55;
    color: inherit;
    outline: none;
  }
  .ai-chat-prompt-input__textarea::placeholder {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
}
</style>
