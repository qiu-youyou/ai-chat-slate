<script setup lang="ts">
import { onMounted, ref, shallowRef, watch, watchPostEffect } from 'vue'
import { renderMath } from './math'
import type { MathTokenMeta } from './math'

const props = defineProps<MathTokenMeta & { tex: string }>()

const preview = ref<HTMLElement>()
const markup = shallowRef<DocumentFragment | null>(null)

onMounted(() => {
  watch(
    () => [props.tex, props.display, props.closed] as const,
    async ([tex, display, closed], _previous, onCleanup) => {
      markup.value = null
      if (!closed) return

      let current = true
      onCleanup(() => {
        current = false
      })
      const formula = await renderMath(tex, display)
      if (current) markup.value = formula
    },
    { immediate: true },
  )
})

watchPostEffect(() => {
  if (preview.value && markup.value) preview.value.replaceChildren(markup.value)
})
</script>

<template>
  <component
    :is="display ? 'div' : 'span'"
    class="ai-chat-math"
    :class="{ 'ai-chat-math--display': display }"
    :data-math-source="source"
  >
    <span v-if="markup" ref="preview" />
    <span v-else class="ai-chat-math__source">{{ source }}</span>
  </component>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-math {
    display: inline-block;
    max-width: 100%;
    overflow-x: auto;
    vertical-align: middle;
  }

  .ai-chat-math--display {
    display: block;
  }

  .ai-chat-math--display :deep(.katex-display) {
    min-width: max-content;
  }

  .ai-chat-math__source {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
}
</style>
