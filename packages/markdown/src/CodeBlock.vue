<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { getHighlighter, DEFAULT_THEME } from './highlighter'

const props = withDefaults(
  defineProps<{
    code: string
    language?: string
    theme?: string
  }>(),
  {
    language: 'text',
    theme: DEFAULT_THEME,
  },
)

const highlightedHtml = ref<string | null>(null)
const highlightFailed = ref(false)

async function highlight(): Promise<void> {
  highlightedHtml.value = null
  highlightFailed.value = false
  const rawLang = props.language.trim().toLowerCase()
  try {
    const highlighter = await getHighlighter()
    const loaded = highlighter.getLoadedLanguages()
    // 未预置的语言回退为纯文本，避免动态 import
    const lang = rawLang && loaded.includes(rawLang) ? rawLang : 'text'
    highlightedHtml.value = highlighter.codeToHtml(props.code, { lang, theme: props.theme })
  } catch {
    // 高亮失败时回退纯文本展示
    highlightFailed.value = true
  }
}

onMounted(highlight)

watch(
  () => [props.code, props.language, props.theme],
  () => {
    void highlight()
  },
)
</script>

<template>
  <div class="ai-code-block">
    <div class="ai-code-block__header">
      <span class="ai-code-block__lang">{{ language }}</span>
    </div>
    <div class="ai-code-block__body">
      <!-- 高亮输出由 Shiki 生成，代码内容已转义 -->
      <div v-if="highlightedHtml" class="ai-code-block__highlight" v-html="highlightedHtml" />
      <pre v-else class="ai-code-block__fallback"><code>{{ code }}</code></pre>
    </div>
  </div>
</template>

<style scoped>
.ai-code-block {
  margin: 8px 0;
  border-radius: var(--ai-chat-bubble-radius, 12px);
  overflow: hidden;
  background: var(--ai-chat-code-bg, #0d1117);
  border: 1px solid var(--ai-chat-code-border-color, #30363d);
}

.ai-code-block__header {
  display: flex;
  justify-content: flex-end;
  padding: 4px 10px;
  font-size: 12px;
  color: var(--ai-chat-code-lang-color, #8b949e);
  background: var(--ai-chat-code-header-bg, #161b22);
  border-bottom: 1px solid var(--ai-chat-code-border-color, #30363d);
}

.ai-code-block__body {
  overflow-x: auto;
}

.ai-code-block__highlight :deep(pre),
.ai-code-block__fallback {
  margin: 0;
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.6;
  font-family: var(
    --ai-chat-code-font-family,
    ui-monospace,
    SFMono-Regular,
    'SF Mono',
    Menlo,
    Consolas,
    monospace
  );
}

.ai-code-block__highlight :deep(code) {
  font-family: inherit;
}

.ai-code-block__fallback {
  color: var(--ai-chat-code-text-color, #c9d1d9);
}
</style>
