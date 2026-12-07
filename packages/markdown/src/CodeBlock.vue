<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { getHighlighter, DEFAULT_THEME } from './highlighter'

const props = withDefaults(
  defineProps<{
    code: string
    language?: string
    theme?: string
    filename?: string
    copyFeedback?: boolean
  }>(),
  {
    language: 'text',
    filename: '',
    theme: DEFAULT_THEME,
    copyFeedback: true,
  },
)

const highlightedHtml = ref<string | null>(null)
const emit = defineEmits<{ copy: [success: boolean] }>()
const copyStatus = ref('')
let highlightVersion = 0

async function copyCode() {
  copyStatus.value = ''
  let success = false
  try {
    await navigator.clipboard.writeText(props.code)
    success = true
  } catch {
    // Clipboard access depends on the browser and its permissions.
  }
  copyStatus.value = success ? '已复制代码' : '浏览器未允许复制'
  emit('copy', success)
}

async function highlight(): Promise<void> {
  highlightedHtml.value = null
  const version = ++highlightVersion
  const rawLang = props.language.trim().toLowerCase()
  try {
    const highlighter = await getHighlighter()
    const loaded = highlighter.getLoadedLanguages()
    // 未预置的语言回退为纯文本，避免动态 import
    const lang = rawLang && loaded.includes(rawLang) ? rawLang : 'text'
    if (version === highlightVersion) {
      highlightedHtml.value = highlighter.codeToHtml(props.code, { lang, theme: props.theme })
    }
  } catch {
    // 高亮失败时回退纯文本展示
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
      <span class="ai-code-block__lang"><slot name="icon" />{{ filename || language }}</span>
      <button
        type="button"
        class="ai-code-block__copy"
        aria-label="复制代码"
        title="复制代码"
        @click="copyCode"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.65"
          aria-hidden="true"
        >
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 5a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1" />
        </svg>
      </button>
    </div>
    <div class="ai-code-block__body" tabindex="0" role="region" :aria-label="filename || language">
      <!-- 高亮输出由 Shiki 生成，代码内容已转义 -->
      <div v-if="highlightedHtml" class="ai-code-block__highlight" v-html="highlightedHtml" />
      <pre v-else class="ai-code-block__fallback"><code>{{ code }}</code></pre>
    </div>
    <span v-if="copyFeedback" class="ai-code-block__status" role="status">{{ copyStatus }}</span>
  </div>
</template>

<style scoped>
.ai-code-block {
  margin: 8px 0;
  border-radius: var(--ai-chat-bubble-radius, 12px);
  position: relative;
  overflow: hidden;
  background: var(--ai-chat-code-bg, #0d1117);
  border: 1px solid var(--ai-chat-code-border-color, #30363d);
}

.ai-code-block__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: var(--ai-chat-code-header-height, 44px);
  gap: 8px;
  padding: 0 8px 0 13px;
  font-size: 12px;
  color: var(--ai-chat-code-lang-color, #8b949e);
  background: var(--ai-chat-code-header-bg, #161b22);
  border-bottom: 1px solid var(--ai-chat-code-border-color, #30363d);
}

.ai-code-block__lang {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.ai-code-block__copy {
  display: grid;
  place-items: center;
  width: var(--ai-chat-code-copy-size, 44px);
  height: var(--ai-chat-code-copy-size, 44px);
  flex: none;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.ai-code-block__copy:hover {
  background: var(--ai-chat-hover-bg, rgba(128, 128, 128, 0.15));
}
.ai-code-block__copy:focus-visible {
  outline: 2px solid var(--ai-chat-primary, #6366f1);
  outline-offset: -2px;
}
.ai-code-block__status {
  position: absolute;
  inset: 0 auto auto 0;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.ai-code-block__body:focus-visible {
  outline: 2px solid var(--ai-chat-primary, #6366f1);
  outline-offset: -2px;
}

.ai-code-block__body {
  overflow-x: auto;
}

.ai-code-block__highlight :deep(pre),
.ai-code-block__fallback {
  margin: 0;
  padding: var(--ai-chat-code-padding, 12px 14px);
  white-space: pre;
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
