import type { HighlighterCore } from 'shiki/core'
import { fitsByteLimit } from './byte-limit'

export const DEFAULT_THEME = 'github-dark'
const knownThemes = new Set([DEFAULT_THEME, 'github-light'])
const knownLanguages = new Set([
  'javascript',
  'js',
  'cjs',
  'mjs',
  'typescript',
  'ts',
  'cts',
  'mts',
  'json',
  'html',
  'css',
  'vue',
  'html-derivative',
  'markdown-vue',
  'vue-directives',
  'vue-interpolations',
  'vue-sfc-style-variable-injection',
  'python',
  'py',
  'shellscript',
  'bash',
  'sh',
  'shell',
  'zsh',
  'markdown',
  'md',
  'yaml',
  'yml',
])

export function canHighlight(code: string, language: string, theme: string): boolean {
  return (
    !!code &&
    knownLanguages.has(language) &&
    knownThemes.has(theme) &&
    fitsByteLimit(code, 32 * 1024)
  )
}

let highlighterPromise: Promise<HighlighterCore> | undefined

async function initialize(): Promise<HighlighterCore> {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
  ])
  return createHighlighterCore({
    themes: [import('shiki/themes/github-dark.mjs'), import('shiki/themes/github-light.mjs')],
    langs: [
      import('shiki/langs/javascript.mjs'),
      import('shiki/langs/typescript.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/html.mjs'),
      import('shiki/langs/css.mjs'),
      import('shiki/langs/vue.mjs'),
      import('shiki/langs/python.mjs'),
      import('shiki/langs/bash.mjs'),
      import('shiki/langs/markdown.mjs'),
      import('shiki/langs/yaml.mjs'),
    ],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
}

export function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= initialize().catch((error: unknown) => {
    highlighterPromise = undefined
    throw error
  })
  return highlighterPromise
}
