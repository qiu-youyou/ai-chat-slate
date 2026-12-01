import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import type { HighlighterCore } from 'shiki/core'

/** 预置主题 */
const themes = [import('shiki/themes/github-dark.mjs'), import('shiki/themes/github-light.mjs')]

/**
 * 预置常用语言；未在列表中的语言回退为纯文本展示，
 * 避免 bundle 动态 import 无法静态分析的问题。
 */
const langs = [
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
]

/** 默认主题名 */
export const DEFAULT_THEME = 'github-dark'

let highlighterPromise: Promise<HighlighterCore> | null = null

/** 获取共享的 highlighter 单例（纯 JS 正则引擎，无 wasm 依赖） */
export function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes,
      langs,
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
  }
  return highlighterPromise
}
