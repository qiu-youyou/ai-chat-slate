import {
  themeTokens,
  tokenGroups,
  tokenProperties,
  type ThemeMode,
  type ThemeOverrides,
  type ThemeToken,
} from '@ai-chat/vue'

export type ThemeDraft = Record<ThemeMode, ThemeOverrides>

export const modes = ['light', 'dark'] as const
export const emptyDraft = (): ThemeDraft => ({ light: {}, dark: {} })

const tokenByKey = new Map<string, ThemeToken>(themeTokens.map((token) => [token.key, token]))
const reference = /var\(\s*(--ai-chat-[\w-]+)\s*\)/g
const lightScope = ":root:not([data-theme='dark']), [data-theme='light']"
const darkScope = "[data-theme='dark']"

export function validTokenValue(token: ThemeToken, value: string) {
  if (token.type === 'breakpoint') return /^[1-9]\d{0,4}px$/.test(value)
  if (token.type === 'duration' && !/^(?:\d+(?:\.\d+)?|\.\d+)(?:ms|s)$/.test(value)) return false
  return (
    value.length <= 500 &&
    !/^(?:initial|inherit|unset|revert(?:-layer)?)$/i.test(value) &&
    !/[;{}\r\n!]|\/\*|\*\/|\burl\s*\(/i.test(value) &&
    CSS.supports(tokenProperties[token.type], value)
  )
}

export function readThemeDraft(source: unknown): ThemeDraft {
  const draft = emptyDraft()
  if (typeof source !== 'object' || !source) return draft
  for (const mode of modes) {
    const entries = (source as Partial<ThemeDraft>)[mode]
    if (typeof entries !== 'object' || !entries) continue
    for (const [key, value] of Object.entries(entries)) {
      const token = tokenByKey.get(key)
      if (
        token &&
        typeof value === 'string' &&
        value !== token[mode] &&
        validTokenValue(token, value)
      ) {
        draft[mode][key] = value
      }
    }
  }
  return draft
}

function withDefaultReferences(value: string) {
  return value.replace(reference, (match, key: string) =>
    tokenByKey.has(key) && !themeTokensPrimitives.has(key)
      ? `var(${key}, var(${key.replace('--ai-chat-', '--_ai-chat-')}))`
      : match,
  )
}

export function themePreviewVars(overrides: ThemeOverrides): ThemeOverrides {
  return Object.fromEntries(
    Object.entries(overrides).map(([key, value]) => [key, withDefaultReferences(value)]),
  )
}

export function resolveTokenValue(token: ThemeToken, draft: ThemeDraft, mode: ThemeMode): string {
  const overrides = draft[mode]
  function resolve(entry: ThemeToken, seen: Set<string>): string {
    if (seen.has(entry.key)) return ''
    const next = new Set(seen).add(entry.key)
    return (overrides[entry.key] ?? entry[mode]).replace(reference, (match, key: string) => {
      const dependency = tokenByKey.get(key)
      return dependency ? resolve(dependency, next) : match
    })
  }
  return resolve(token, new Set())
}

const themeTokensPrimitives = new Set<string>(
  tokenGroups
    .filter(({ layer }) => layer === 'primitive')
    .flatMap(({ tokens }) => tokens.map(({ key }) => key)),
)

export function buildThemeCss(draft: ThemeDraft, { includeAll = false } = {}) {
  const changed = themeTokens.filter(
    ({ key, light, dark }) =>
      includeAll || (draft.light[key] ?? light) !== light || (draft.dark[key] ?? dark) !== dark,
  )
  const header = '/* AI Chatslate theme. Load after @ai-chat/vue/style.css. */\n'
  if (!changed.length) return header + '/* No custom variables. */\n'
  const blocks = modes.map((mode) => {
    const lines = changed.map((token) => {
      const custom = draft[mode][token.key]
      // A nested appearance must reset values that would otherwise inherit from the other mode.
      const fallback = includeAll || themeTokensPrimitives.has(token.key) ? token[mode] : 'initial'
      return `  ${token.key}: ${withDefaultReferences(custom ?? fallback)};`
    })
    return `${mode === 'light' ? lightScope : darkScope} {\n${lines.join('\n')}\n}`
  })
  return `${header}\n${blocks.join('\n\n')}\n`
}

export function buildOverridesFromCss(css: string) {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(css)
  const draft = emptyDraft()
  let matched = false
  const dark = /^\[\s*data-theme\s*=\s*['"]?dark['"]?\s*\]$/
  const light =
    /^(?::root(?::not\(\s*\[\s*data-theme\s*=\s*['"]?dark['"]?\s*\]\s*\))?|\[\s*data-theme\s*=\s*['"]?light['"]?\s*\])$/
  for (const rule of Array.from(sheet.cssRules)) {
    if (!(rule instanceof CSSStyleRule)) continue
    const scopes = rule.selectorText.split(',').map((scope) => scope.trim())
    const ruleModes = modes.filter((mode) =>
      scopes.some((scope) => (mode === 'dark' ? dark : light).test(scope)),
    )
    if (!ruleModes.length) continue
    for (const token of themeTokens) {
      const raw = rule.style.getPropertyValue(token.key).trim()
      if (!raw) continue
      const value = raw.replace(/var\((--ai-chat-[\w-]+), var\(--_ai-chat-[\w-]+\)\)/g, 'var($1)')
      for (const mode of ruleModes) {
        if (value === 'initial') delete draft[mode][token.key]
        else if (validTokenValue(token, value)) {
          matched = true
          draft[mode][token.key] = value
        }
      }
    }
  }
  return matched ? readThemeDraft(draft) : null
}
