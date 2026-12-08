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
    class="ai-math"
    :class="{ 'ai-math--display': display }"
    :data-math-source="source"
  >
    <span v-if="markup" ref="preview" />
    <span v-else class="ai-math__source">{{ source }}</span>
  </component>
</template>

<style scoped>
.ai-math {
  display: inline-block;
  max-width: 100%;
  overflow-x: auto;
  vertical-align: middle;
}

.ai-math--display {
  display: block;
}

.ai-math--display :deep(.katex-display) {
  min-width: max-content;
}

.ai-math__source {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
