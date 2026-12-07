<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import CodeBlock from './CodeBlock.vue'
import { DEFAULT_THEME } from './highlighter'

const props = withDefaults(
  defineProps<{ content: string; theme?: string; copyFeedback?: boolean }>(),
  {
    copyFeedback: true,
    theme: DEFAULT_THEME,
  },
)
const emit = defineEmits<{ copy: [success: boolean] }>()

// html: false —— 不解析内嵌 HTML，防止 XSS
const md = new MarkdownIt({ html: false, linkify: true })

type Block =
  { kind: 'html'; html: string } | { kind: 'code'; code: string; lang: string; filename?: string }

/**
 * 解析为块序列：fence 代码块交给 CodeBlock 组件渲染，
 * 其余块级 token 组渲染为 HTML 片段。
 */
const blocks = computed<Block[]>(() => {
  const tokens = md.parse(props.content, {})
  const result: Block[] = []
  let i = 0
  while (i < tokens.length) {
    const token = tokens[i]!
    if (token.type === 'fence') {
      const [, language, filename] = token.info.trim().match(/^(\S+)(?:\s+(.+))?$/) ?? []
      result.push({
        kind: 'code',
        code: token.content,
        lang: language || 'text',
        filename,
      })
      i += 1
    } else {
      const group = [token]
      i += 1
      // 连续非 fence 的块级 token 一起渲染（open/inline/close 不会跨越 fence）
      while (i < tokens.length && tokens[i]!.type !== 'fence') {
        group.push(tokens[i]!)
        i += 1
      }
      const html = md.renderer.render(group, md.options, {})
      if (html.trim()) {
        result.push({ kind: 'html', html })
      }
    }
  }
  return result
})
</script>

<template>
  <div class="ai-markdown">
    <template v-for="(block, index) in blocks" :key="index">
      <CodeBlock
        v-if="block.kind === 'code'"
        :code="block.code"
        :language="block.lang"
        :filename="block.filename"
        :theme="theme"
        :copy-feedback="copyFeedback"
        @copy="emit('copy', $event)"
      >
        <template #icon><slot name="code-icon" /></template>
      </CodeBlock>
      <!-- markdown-it 以 html:false 渲染，输出已转义 -->
      <div v-else class="ai-markdown-html" v-html="block.html" />
    </template>
  </div>
</template>

<style scoped>
.ai-markdown {
  font-size: var(--ai-chat-markdown-font-size, 14px);
  line-height: var(--ai-chat-markdown-line-height, 1.7);
  word-break: break-word;
}

.ai-markdown-html :deep(h1),
.ai-markdown-html :deep(h2),
.ai-markdown-html :deep(h3),
.ai-markdown-html :deep(h4) {
  margin: 16px 0 8px;
  font-weight: 600;
  line-height: 1.4;
}

.ai-markdown-html :deep(h1) {
  font-size: 1.4em;
}

.ai-markdown-html :deep(h2) {
  font-size: 1.25em;
}

.ai-markdown-html :deep(h3) {
  font-size: 1.1em;
}

.ai-markdown-html :deep(p) {
  margin: 8px 0;
}

.ai-markdown-html :deep(ul),
.ai-markdown-html :deep(ol) {
  margin: 8px 0;
  padding-left: 22px;
}

.ai-markdown-html :deep(li) {
  margin: 2px 0;
}

.ai-markdown-html :deep(a) {
  color: var(--ai-chat-primary, #6366f1);
  text-decoration: none;
}

.ai-markdown-html :deep(a:hover) {
  text-decoration: underline;
}

.ai-markdown-html :deep(blockquote) {
  margin: 8px 0;
  padding: 4px 12px;
  border-left: 3px solid var(--ai-chat-border-color, #e5e7eb);
  color: var(--ai-chat-muted-color, #6b7280);
}

.ai-markdown-html :deep(table) {
  margin: 8px 0;
  border-collapse: collapse;
  max-width: 100%;
  display: block;
  overflow-x: auto;
}

.ai-markdown-html :deep(th),
.ai-markdown-html :deep(td) {
  padding: 6px 12px;
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
}

.ai-markdown-html :deep(th) {
  background: var(--ai-chat-system-bubble-bg, #f9fafb);
}

.ai-markdown-html :deep(code) {
  padding: 2px 5px;
  font-size: 0.9em;
  font-family: var(
    --ai-chat-code-font-family,
    ui-monospace,
    SFMono-Regular,
    'SF Mono',
    Menlo,
    Consolas,
    monospace
  );
  background: var(--ai-chat-system-bubble-bg, #f9fafb);
  border-radius: 4px;
}

.ai-markdown-html :deep(hr) {
  margin: 12px 0;
  border: none;
  border-top: 1px solid var(--ai-chat-border-color, #e5e7eb);
}
</style>
