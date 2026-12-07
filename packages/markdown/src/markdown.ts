import { h } from 'vue'
import type { VNode } from 'vue'
import MarkdownIt from 'markdown-it'
import type { Token } from 'markdown-it'
import { registerMathRules } from './math'

export interface MarkdownUrlPolicy {
  linkBaseUrl?: string
  imageOrigins?: readonly string[]
}

export type MarkdownBlock =
  | { kind: 'nodes'; key: string; tokens: Token[] }
  | {
      kind: 'code'
      key: string
      code: string
      language: string
      filename?: string
      closed: boolean
    }

type RenderMathNode = (token: Token) => VNode | string

const allowedTags = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'strong',
  'em',
  's',
  'ol',
  'ul',
  'li',
  'blockquote',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'a',
])

function httpsUrl(value?: string): URL | null {
  if (!value || !/^https:\/\/[^/]/i.test(value) || /[\s\\\p{Cc}]/u.test(value)) return null
  try {
    const url = new URL(value)
    return url.username || url.password ? null : url
  } catch {
    return null
  }
}

export function resolveMarkdownUrl(
  value: string,
  kind: 'link' | 'image',
  policy: MarkdownUrlPolicy,
): string | null {
  if (!value || /[\s\\\p{Cc}]/u.test(value) || value.startsWith('//')) return null
  if (kind === 'link' && value.startsWith('#')) return value

  const absolute = httpsUrl(value)
  if (kind === 'image') {
    if (!absolute) return null
    const allowed = policy.imageOrigins?.some((origin) => {
      const url = httpsUrl(origin)
      return url?.origin === absolute.origin && url.pathname === '/' && !url.search && !url.hash
    })
    return allowed ? absolute.href : null
  }
  if (absolute) return value
  if (/^[a-z][a-z\d+.-]*:/i.test(value)) return null

  const base = httpsUrl(policy.linkBaseUrl)
  if (!base) return null
  try {
    const url = new URL(value, base)
    return url.origin === base.origin ? url.href : null
  } catch {
    return null
  }
}

function createParser() {
  const parser = new MarkdownIt({ html: false, linkify: true })
  // Keep the label even when the renderer rejects the destination.
  parser.validateLink = () => true
  return parser
}

const markdown = createParser()
let mathMarkdown: typeof markdown | undefined

function parserFor(math: boolean) {
  if (!math) return markdown
  if (!mathMarkdown) {
    mathMarkdown = createParser()
    registerMathRules(mathMarkdown)
  }
  return mathMarkdown
}

function isClosedFence(token: Token, lines: string[]): boolean {
  const [first, end] = token.map!
  if (end - first < 2) return false
  const marker = /^ {0,3}(`+|~+)[ \t]*$/.exec(lines[end - 1] ?? '')?.[1]
  return !!marker && marker[0] === token.markup[0] && marker.length >= token.markup.length
}

export function parseMarkdown(source: string, { math }: { math: boolean }): MarkdownBlock[] {
  if (!source) return []
  const blocks: MarkdownBlock[] = []
  const tokens = parserFor(math).parse(source, {})
  let lines: string[] | undefined
  let start = 0

  function appendNodes(end: number) {
    if (start < end)
      blocks.push({ kind: 'nodes', key: `nodes:${start}`, tokens: tokens.slice(start, end) })
  }

  tokens.forEach((token, index) => {
    if (token.type !== 'fence' || token.level !== 0) return
    appendNodes(index)
    lines ??= source.split(/\r\n?|\n/)
    const [, language, filename] = token.info.trim().match(/^(\S+)(?:\s+(.+))?$/) ?? []
    blocks.push({
      kind: 'code',
      key: `fence:${token.map![0]}`,
      code: token.content,
      language: language || 'text',
      filename,
      closed: isClosedFence(token, lines),
    })
    start = index + 1
  })
  appendNodes(tokens.length)
  return blocks
}

type Children = (VNode | string)[]

function element(token: Token, children: Children, policy: MarkdownUrlPolicy): VNode | null {
  const tag = token.tag
  if (token.hidden || !allowedTags.has(tag)) return null
  if (tag === 'a') {
    const href = resolveMarkdownUrl(String(token.attrGet('href') ?? ''), 'link', policy)
    return href ? h('a', { href, title: token.attrGet('title') }, children) : null
  }
  if (tag === 'ol') {
    const start = String(token.attrGet('start') ?? '')
    return h('ol', { start: /^\d+$/.test(start) ? start : undefined }, children)
  }
  if (tag === 'th' || tag === 'td') {
    const textAlign = /^text-align:(left|center|right)$/.exec(
      String(token.attrGet('style') ?? ''),
    )?.[1]
    return h(tag, { style: textAlign ? { textAlign } : undefined }, children)
  }
  return h(tag, children)
}

function imageAlt(tokens: Token[]): string {
  return tokens
    .map((token) => {
      if (token.type === 'image') return imageAlt(token.children ?? [])
      if (token.type === 'softbreak' || token.type === 'hardbreak') return '\n'
      return token.content
    })
    .join('')
}

export function renderMarkdownNodes(
  tokens: Token[],
  policy: MarkdownUrlPolicy,
  renderMath?: RenderMathNode,
): Children {
  let index = 0

  function children(): Children {
    const nodes: Children = []
    while (index < tokens.length) {
      const token = tokens[index++]!
      if (token.nesting === -1) break
      if (token.nesting === 1) {
        const nested = children()
        const node = element(token, nested, policy)
        if (node) nodes.push(node)
        else for (const child of nested) nodes.push(child)
        continue
      }
      switch (token.type) {
        case 'inline':
          for (const child of renderMarkdownNodes(token.children ?? [], policy, renderMath)) {
            nodes.push(child)
          }
          break
        case 'image': {
          const alt = imageAlt(token.children ?? [])
          const src = resolveMarkdownUrl(String(token.attrGet('src') ?? ''), 'image', policy)
          nodes.push(src ? h('img', { src, alt, title: token.attrGet('title') }) : alt)
          break
        }
        case 'fence':
        case 'code_block':
          nodes.push(h('pre', [h('code', token.content)]))
          break
        case 'code_inline':
          nodes.push(h('code', token.content))
          break
        case 'hr':
          nodes.push(h('hr'))
          break
        case 'hardbreak':
          nodes.push(h('br'))
          break
        case 'softbreak':
          nodes.push('\n')
          break
        case 'math_inline':
        case 'math_block':
          nodes.push(renderMath?.(token) ?? token.content)
          break
        default:
          nodes.push(token.content)
      }
    }
    return nodes
  }
  return children()
}
