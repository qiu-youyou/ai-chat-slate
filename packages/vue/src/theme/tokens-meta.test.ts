// @vitest-environment node

import css from '../styles/tokens.css?raw'
import { describe, expect, it } from 'vitest'
import { themePresets } from './presets'
import { themeTokens, tokenGroups } from './tokens-meta'

describe('theme tokens', () => {
  it('keeps the editor catalogue aligned with the shipped CSS defaults', () => {
    const clean = (value: string) => value.replace(/\s+/g, '')
    const declarations = new Map(
      Array.from(
        css.matchAll(/(--_?ai-chat-[\w-]+):\s*([^;]+);/g),
        ([, key, value]) => [key, clean(value)] as const,
      ).filter(([key]) => key !== '--_ai-chat-scheme'),
    )
    const primitives = new Set<string>(
      tokenGroups
        .filter(({ layer }) => layer === 'primitive')
        .flatMap(({ tokens }) => tokens.map(({ key }) => key)),
    )
    const defaults = (value: string) =>
      value.replace(/var\((--ai-chat-[\w-]+)\)/g, (match, key: string) =>
        primitives.has(key)
          ? match
          : `var(${key}, var(${key.replace('--ai-chat-', '--_ai-chat-')}))`,
      )

    expect(declarations.size).toBe(themeTokens.length)
    for (const { key, light, dark } of themeTokens) {
      const cssKey = primitives.has(key) ? key : key.replace('--ai-chat-', '--_ai-chat-')
      const expected =
        light === dark ? defaults(light) : `light-dark(${defaults(light)}, ${defaults(dark)})`
      expect(declarations.get(cssKey), key).toBe(clean(expected))
    }
    for (const [key, value] of Object.entries(themePresets.default.vars)) {
      expect(declarations.get(key)).toBe(value)
    }
  })
})
