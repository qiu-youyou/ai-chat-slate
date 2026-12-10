<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { TokensResult, ThemedToken } from 'shiki/core'
import { markdownMessages, type MarkdownLocale } from './locale'
import { canHighlight, getHighlighter, DEFAULT_THEME } from './highlighter'

const props = withDefaults(
  defineProps<{
    code: string
    locale?: MarkdownLocale
    language?: string
    theme?: string
    filename?: string
    copyFeedback?: boolean
    highlight?: boolean
  }>(),
  {
    language: 'text',
    locale: 'zh-CN',
    filename: '',
    theme: DEFAULT_THEME,
    copyFeedback: true,
    highlight: true,
  },
)

const highlightResult = shallowRef<TokensResult | null>(null)
const lineNumbers = computed(() => {
  const lineCount =
    highlightResult.value?.tokens.length ?? props.code.replace(/\n$/, '').split('\n').length
  return Array.from({ length: lineCount }, (_, index) => index + 1).join('\n')
})
const emit = defineEmits<{ copy: [success: boolean] }>()
const messages = computed(() => markdownMessages[props.locale])
const copyStatus = ref<'copied' | 'copyFailed'>()
let highlightVersion = 0

async function copyCode() {
  copyStatus.value = undefined
  let success = false
  try {
    await navigator.clipboard.writeText(props.code)
    success = true
  } catch {
    // Clipboard access depends on the browser and its permissions.
  }
  copyStatus.value = success ? 'copied' : 'copyFailed'
  emit('copy', success)
}

function tokenStyle(token: ThemedToken) {
  // Shiki Theme fontStyle uses flags for italic, bold, underline and strikethrough.
  const fontStyle = Math.max(0, token.fontStyle ?? 0)
  const textDecoration = [fontStyle & 4 ? 'underline' : '', fontStyle & 8 ? 'line-through' : '']
    .filter(Boolean)
    .join(' ')
  return {
    color: token.color,
    fontStyle: fontStyle & 1 ? 'italic' : undefined,
    fontWeight: fontStyle & 2 ? 'bold' : undefined,
    textDecoration,
  }
}

onMounted(() => {
  watch(
    () => [props.code, props.language, props.theme, props.highlight] as const,
    async ([code, language, theme, enabled]) => {
      highlightResult.value = null
      const version = ++highlightVersion
      const lang = language.trim().toLowerCase()
      if (!enabled || !canHighlight(code, lang, theme)) return

      try {
        const highlighter = await getHighlighter()
        if (version === highlightVersion) {
          highlightResult.value = highlighter.codeToTokens(code, {
            lang,
            theme,
            // Long individual lines can block the JS regex engine even below the byte cap.
            tokenizeMaxLineLength: 2048,
          })
        }
      } catch {
        // Keep the source readable if initialization or highlighting fails.
      }
    },
    { immediate: true },
  )
})
onBeforeUnmount(() => {
  highlightVersion++
})
</script>

<template>
  <div class="ai-chat-code-block">
    <div class="ai-chat-code-block__header">
      <span class="ai-chat-code-block__lang"
        ><slot name="icon"
          ><svg
            class="ai-chat-code-block__icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14" /></svg></slot
        >{{ filename || language }}</span
      >
      <button
        type="button"
        class="ai-chat-code-block__copy"
        :aria-label="messages.copy"
        :title="messages.copy"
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
    <div
      class="ai-chat-code-block__body"
      tabindex="0"
      role="region"
      :aria-label="filename || language"
    >
      <span class="ai-chat-code-block__line-numbers" aria-hidden="true">{{ lineNumbers }}</span>
      <div v-if="highlightResult" class="ai-chat-code-block__highlight">
        <pre
          class="ai-chat-code-block__highlighted-code"
          :data-ai-chat-code-theme="theme"
          :style="{
            '--_ai-chat-code-highlight-fg': highlightResult.fg,
            '--_ai-chat-code-highlight-bg': highlightResult.bg,
          }"
        ><code><template v-for="(line, index) in highlightResult.tokens" :key="index"><span class="ai-chat-code-block__line"><span v-for="token in line" :key="token.offset" :style="tokenStyle(token)">{{ token.content }}</span></span>{{ index + 1 < highlightResult.tokens.length ? '\n' : '' }}</template></code></pre>
      </div>
      <pre v-else class="ai-chat-code-block__fallback"><code>{{ code }}</code></pre>
    </div>
    <span v-if="copyFeedback" class="ai-chat-code-block__status" role="status">{{
      copyStatus ? messages[copyStatus] : ''
    }}</span>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-code-block {
    container: ai-chat-code / inline-size;
    min-width: 0;
    margin: 12px 0 10px;
    border-radius: var(--ai-chat-bubble-radius, var(--_ai-chat-bubble-radius, 12px));
    position: relative;
    overflow: hidden;
    background: var(--ai-chat-code-bg, var(--_ai-chat-code-bg, var(--_ai-chat-standalone-code-bg)));
    border: 1px solid
      var(
        --ai-chat-code-border-color,
        var(--_ai-chat-code-border-color, var(--_ai-chat-standalone-code-border))
      );
  }

  .ai-chat-code-block__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: var(--ai-chat-code-header-height, var(--_ai-chat-code-header-height, 44px));
    gap: 8px;
    padding: 0 8px 0 13px;
    font-size: 12px;
    color: var(
      --ai-chat-code-lang-color,
      var(--_ai-chat-code-lang-color, var(--_ai-chat-standalone-code-muted))
    );
    background: var(
      --ai-chat-code-header-bg,
      var(--_ai-chat-code-header-bg, var(--_ai-chat-standalone-code-header))
    );
    border-bottom: 1px solid
      var(
        --ai-chat-code-border-color,
        var(--_ai-chat-code-border-color, var(--_ai-chat-standalone-code-border))
      );
  }

  .ai-chat-code-block__lang {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    overflow-wrap: anywhere;
    font-family: var(--ai-chat-code-font-family, ui-monospace, SFMono-Regular, Consolas, monospace);
  }

  .ai-chat-code-block__icon {
    width: 15px;
    height: 15px;
    flex: none;
  }

  .ai-chat-code-block__copy {
    display: grid;
    place-items: center;
    width: var(--ai-chat-code-copy-size, var(--_ai-chat-code-copy-size, 44px));
    height: var(--ai-chat-code-copy-size, var(--_ai-chat-code-copy-size, 44px));
    flex: none;
    border: 0;
    border-radius: 9px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .ai-chat-code-block__copy:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg, var(--_ai-chat-standalone-hover)));
  }
  .ai-chat-code-block__copy:focus-visible {
    outline: 2px solid
      var(--ai-chat-primary, var(--_ai-chat-primary, var(--_ai-chat-standalone-accent)));
    outline-offset: -2px;
  }
  .ai-chat-code-block__status {
    position: absolute;
    inset: 0 auto auto 0;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .ai-chat-code-block__body:focus-visible {
    outline: 2px solid
      var(--ai-chat-primary, var(--_ai-chat-primary, var(--_ai-chat-standalone-accent)));
    outline-offset: -2px;
  }

  .ai-chat-code-block__body {
    display: var(--_ai-chat-code-body-display, block);
    grid-template-columns: auto minmax(max-content, 1fr);
    overflow-x: auto;
  }

  .ai-chat-code-block__highlighted-code,
  .ai-chat-code-block__fallback,
  .ai-chat-code-block__line-numbers {
    margin: 0;
    padding: var(--ai-chat-code-padding, var(--_ai-chat-code-padding, 12px 14px));
    white-space: pre;
    font-size: var(--_ai-chat-responsive-code-font-size, 13px);
    line-height: 1.6;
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
  }

  .ai-chat-code-block__body :deep(code) {
    font: inherit;
  }

  .ai-chat-code-block__highlighted-code {
    color: var(--ai-chat-code-highlight-fg, var(--_ai-chat-code-highlight-fg));
    background: var(--ai-chat-code-highlight-bg, var(--_ai-chat-code-highlight-bg));
  }

  .ai-chat-code-block__fallback {
    color: var(
      --ai-chat-code-text-color,
      var(--_ai-chat-code-text-color, var(--_ai-chat-standalone-code-text))
    );
  }
  .ai-chat-code-block__line-numbers {
    display: var(--_ai-chat-code-line-numbers-display, none);
    text-align: right;
    user-select: none;
    color: var(
      --ai-chat-code-lang-color,
      var(--_ai-chat-code-lang-color, var(--_ai-chat-standalone-code-muted))
    );
  }

  /* --ai-chat-breakpoint-sm */
  @container ai-chat-code (max-width: 480px) {
    .ai-chat-code-block__body {
      --_ai-chat-responsive-code-font-size: 12px;
    }
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat-code (min-width: 640px) {
    .ai-chat-code-block__body {
      --_ai-chat-code-body-display: grid;
      --_ai-chat-code-line-numbers-display: block;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-code-block__body {
        --_ai-chat-responsive-code-font-size: 12px;
      }
    }
    @media (min-width: 640px) {
      .ai-chat-code-block__body {
        --_ai-chat-code-body-display: grid;
        --_ai-chat-code-line-numbers-display: block;
      }
    }
  }
}
</style>
