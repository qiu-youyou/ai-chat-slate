<script setup lang="ts">
import { computed, h, onBeforeUnmount, ref, watch } from 'vue'
import CodeBlock from './CodeBlock.vue'
import MathFormula from './MathFormula.vue'
import MermaidPreview from './MermaidPreview.vue'
import { DEFAULT_THEME } from './highlighter'
import { parseMarkdown, renderMarkdownNodes } from './markdown'
import type { MarkdownBlock } from './markdown'
import type { MarkdownLocale } from './locale'
import type { MathTokenMeta } from './math'
import { canPreviewMermaid, resolvePreviewUrl } from './mermaid-preview'

const props = withDefaults(
  defineProps<{
    content: string
    locale?: MarkdownLocale
    theme?: string
    copyFeedback?: boolean
    streaming?: boolean
    linkBaseUrl?: string
    imageOrigins?: readonly string[]
    math?: boolean
    mermaidPreviewUrl?: string
    mermaidTheme?: 'light' | 'dark'
  }>(),
  {
    copyFeedback: true,
    locale: 'zh-CN',
    theme: DEFAULT_THEME,
    streaming: false,
    linkBaseUrl: '',
    imageOrigins: () => [],
    math: false,
    mermaidPreviewUrl: '',
    mermaidTheme: undefined,
  },
)
const emit = defineEmits<{ copy: [success: boolean] }>()

const source = ref(props.content)
let frame: number | undefined

function cancelFrame() {
  if (frame === undefined) return
  cancelAnimationFrame(frame)
  frame = undefined
}

watch([() => props.content, () => props.streaming], ([content, streaming]) => {
  if (!streaming || typeof requestAnimationFrame === 'undefined') {
    cancelFrame()
    source.value = content
  } else if (frame === undefined) {
    const handle = requestAnimationFrame(() => {
      if (frame !== handle) return
      frame = undefined
      source.value = props.content
    })
    frame = handle
  }
})
onBeforeUnmount(cancelFrame)

const blocks = computed(() => parseMarkdown(source.value, { math: props.math }))
const previewUrl = computed(() => resolvePreviewUrl(props.mermaidPreviewUrl))
const RenderNodes = ({ block }: { block: Extract<MarkdownBlock, { kind: 'nodes' }> }) =>
  renderMarkdownNodes(block.tokens, props, ({ content, meta }) =>
    h(MathFormula, { tex: content, ...(meta as unknown as MathTokenMeta) }),
  )
</script>

<template>
  <div class="ai-chat-markdown">
    <template v-for="block in blocks" :key="block.key">
      <template v-if="block.kind === 'code'">
        <CodeBlock
          :code="block.code"
          :language="block.language"
          :filename="block.filename"
          :theme="theme"
          :locale="locale"
          :copy-feedback="copyFeedback"
          :highlight="block.closed"
          @copy="emit('copy', $event)"
        >
          <template v-if="$slots['code-icon']" #icon><slot name="code-icon" /></template>
        </CodeBlock>
        <MermaidPreview
          v-if="
            previewUrl &&
            block.closed &&
            block.language.toLowerCase() === 'mermaid' &&
            canPreviewMermaid(block.code)
          "
          :source="block.code"
          :url="previewUrl"
          :theme="mermaidTheme"
          :locale="locale"
        />
      </template>
      <div v-else class="ai-chat-markdown-html"><RenderNodes :block="block" /></div>
    </template>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-markdown {
    counter-reset: katexEqnNo mmlEqnNo;
    font-size: var(--ai-chat-markdown-font-size, var(--_ai-chat-markdown-font-size, 14px));
    line-height: var(--ai-chat-markdown-line-height, var(--_ai-chat-markdown-line-height, 1.7));
    min-width: 0;
    max-width: 100%;
    word-break: break-word;
  }

  .ai-chat-markdown-html :deep(h1),
  .ai-chat-markdown-html :deep(h2),
  .ai-chat-markdown-html :deep(h3),
  .ai-chat-markdown-html :deep(h4) {
    margin: 16px 0 8px;
    font-weight: 600;
    line-height: 1.4;
  }

  .ai-chat-markdown-html :deep(h1) {
    font-size: 1.4em;
  }

  .ai-chat-markdown-html :deep(h2) {
    font-size: 1.25em;
  }

  .ai-chat-markdown-html :deep(h3) {
    font-size: 1.1em;
  }

  .ai-chat-markdown-html :deep(p) {
    margin: 0;
  }

  .ai-chat-markdown-html :deep(p + p) {
    margin-top: 8px;
  }

  .ai-chat-markdown-html :deep(ul),
  .ai-chat-markdown-html :deep(ol) {
    margin: 8px 0;
    padding-left: 22px;
  }

  .ai-chat-markdown-html :deep(li) {
    margin: 2px 0;
  }

  .ai-chat-markdown-html :deep(a) {
    color: var(--ai-chat-primary, var(--_ai-chat-primary, var(--_ai-chat-standalone-accent)));
    text-decoration: none;
  }

  .ai-chat-markdown-html :deep(a:hover) {
    text-decoration: underline;
  }

  .ai-chat-markdown-html :deep(blockquote) {
    margin: 8px 0;
    padding: 4px 12px;
    border-left: 3px solid
      var(--ai-chat-border-color, var(--_ai-chat-border-color, var(--_ai-chat-standalone-border)));
    color: var(
      --ai-chat-muted-color,
      var(--_ai-chat-muted-color, var(--_ai-chat-standalone-muted))
    );
  }

  .ai-chat-markdown-html :deep(table) {
    margin: 8px 0;
    border-collapse: collapse;
    max-width: 100%;
    display: block;
    overflow-x: auto;
  }

  .ai-chat-markdown-html :deep(th),
  .ai-chat-markdown-html :deep(td) {
    padding: 6px 12px;
    border: 1px solid
      var(--ai-chat-border-color, var(--_ai-chat-border-color, var(--_ai-chat-standalone-border)));
  }

  .ai-chat-markdown-html :deep(th) {
    background: var(
      --ai-chat-system-bubble-bg,
      var(--_ai-chat-system-bubble-bg, var(--_ai-chat-standalone-surface))
    );
  }

  .ai-chat-markdown-html :deep(code) {
    padding: 2px 5px;
    font-size: 0.9em;
    font-family: var(
      --ai-chat-code-font-family,
      var(
        --_ai-chat-code-font-family,
        ui-monospace,
        SFMono-Regular,
        'SF Mono',
        Menlo,
        Consolas,
        monospace
      )
    );
    background: var(
      --ai-chat-system-bubble-bg,
      var(--_ai-chat-system-bubble-bg, var(--_ai-chat-standalone-surface))
    );
    border-radius: 4px;
  }

  .ai-chat-markdown-html :deep(pre) {
    overflow-x: auto;
  }

  .ai-chat-markdown-html :deep(pre > code) {
    padding: 0;
  }

  .ai-chat-markdown-html :deep(img) {
    max-width: 100%;
    height: auto;
  }

  .ai-chat-markdown-html :deep(hr) {
    margin: 12px 0;
    border: none;
    border-top: 1px solid
      var(--ai-chat-border-color, var(--_ai-chat-border-color, var(--_ai-chat-standalone-border)));
  }
}
</style>
