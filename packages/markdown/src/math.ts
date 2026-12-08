import type { MarkdownIt, StateBlock, StateInline } from 'markdown-it'
import type { Config } from 'dompurify'
import { fitsByteLimit } from './byte-limit'

export interface MathTokenMeta {
  source: string
  display: boolean
  closed: boolean
}

const mathByteLimit = 2 * 1024

function isEscaped(source: string, position: number): boolean {
  let backslashes = 0
  while (source[position - backslashes - 1] === '\\') backslashes++
  return backslashes % 2 === 1
}

function inlineMath(state: StateInline, silent: boolean): boolean {
  const { src, pos, posMax } = state
  if (src[pos] !== '$' || pos + 1 >= posMax || /[\s$]/.test(src[pos + 1]!)) return false
  if (src[pos - 1] === '$' && !isEscaped(src, pos - 1)) return false

  // Leave escapes and backtick spans at the opening position to markdown-it.
  let end = pos + 1
  for (; end < posMax && src[end] !== '\n'; end++) {
    if (src[end] === '$' && !isEscaped(src, end)) break
  }
  if (end === posMax || src[end] !== '$' || /[\s]/.test(src[end - 1]!)) return false
  if (end + 1 < posMax && /[\d$]/.test(src[end + 1]!)) return false

  if (!silent) {
    const token = state.push('math_inline', '', 0)
    token.content = src.slice(pos + 1, end)
    token.meta = {
      source: src.slice(pos, end + 1),
      display: false,
      closed: true,
    } satisfies MathTokenMeta
  }
  state.pos = end + 1
  return true
}

function isBlockMarker(state: StateBlock, line: number): boolean {
  if (state.sCount[line]! - state.blkIndent >= 4) return false
  const start = state.bMarks[line]! + state.tShift[line]!
  return /^\$\$[ \t]*$/.test(state.src.slice(start, state.eMarks[line]))
}

function blockMath(state: StateBlock, start: number, end: number, silent: boolean): boolean {
  if (!isBlockMarker(state, start)) return false
  if (silent) return true

  let closingLine = start + 1
  let closed = false
  for (; closingLine < end; closingLine++) {
    if (!state.isEmpty(closingLine) && state.sCount[closingLine]! < state.blkIndent) break
    if (isBlockMarker(state, closingLine)) {
      closed = true
      break
    }
  }

  state.line = closingLine + Number(closed)
  const token = state.push('math_block', '', 0)
  token.map = [start, state.line]
  token.content = state.getLines(start + 1, closingLine, state.blkIndent, false)
  token.meta = {
    source: state.getLines(start, state.line, state.blkIndent, false),
    display: true,
    closed,
  } satisfies MathTokenMeta
  return true
}

export function registerMathRules(parser: MarkdownIt): void {
  parser.inline.ruler.after('backticks', 'math_inline', inlineMath)
  parser.block.ruler.before('fence', 'math_block', blockMath, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  })
}

const formulaMarkup: Config = {
  ALLOWED_TAGS: [
    'span',
    'math',
    'annotation',
    'semantics',
    'mtext',
    'mn',
    'mo',
    'mi',
    'mspace',
    'mover',
    'munder',
    'munderover',
    'msup',
    'msub',
    'msubsup',
    'mfrac',
    'mroot',
    'msqrt',
    'mtable',
    'mtr',
    'mtd',
    'mlabeledtr',
    'mrow',
    'menclose',
    'mstyle',
    'mpadded',
    'mphantom',
    'svg',
    'path',
    'line',
  ],
  ALLOWED_ATTR: [
    'class',
    'style',
    'aria-hidden',
    'xmlns',
    'encoding',
    'display',
    'displaystyle',
    'accent',
    'accentunder',
    'scriptlevel',
    'columnalign',
    'columnlines',
    'columnspacing',
    'rowalign',
    'rowlines',
    'rowspacing',
    'depth',
    'height',
    'width',
    'fence',
    'largeop',
    'linebreak',
    'linethickness',
    'lspace',
    'rspace',
    'mathbackground',
    'mathcolor',
    'mathsize',
    'mathvariant',
    'maxsize',
    'minsize',
    'notation',
    'separator',
    'stretchy',
    'valign',
    'voffset',
    'd',
    'preserveaspectratio',
    'viewbox',
    'stroke',
    'stroke-width',
    'x1',
    'x2',
    'y1',
    'y2',
  ],
  ALLOW_ARIA_ATTR: false,
  ALLOW_DATA_ATTR: false,
  ALLOW_UNKNOWN_PROTOCOLS: false,
}

const lengths = new Set([
  'height',
  'width',
  'min-width',
  'bottom',
  'top',
  'left',
  'margin-left',
  'margin-right',
  'margin-top',
  'padding-left',
  'vertical-align',
  'border-width',
  'border-bottom-width',
  'border-right-width',
  'border-top-width',
])
const colors = new Set(['color', 'background-color', 'border-color'])
const length = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:em|ex|px|%)?$/
const color = /^(?:#[0-9a-f]{3,8}|[a-z]+)$/i

function allowedStyle(property: string, value: string): boolean {
  if (lengths.has(property)) return length.test(value)
  if (colors.has(property)) return color.test(value)
  if (property === 'position') return value === 'relative'
  if (property === 'border-style' || property === 'border-right-style') {
    return value === 'solid' || value === 'dashed'
  }
  if (property === 'margin' || property === 'text-shadow') {
    const values = value.split(/\s+/)
    return values.length <= 4 && values.every((part) => length.test(part))
  }
  return false
}

function sanitizeStyle(style: string): string {
  return style
    .split(';')
    .filter((declaration) => {
      const [property, value, extra] = declaration.split(':')
      return !!value && extra === undefined && allowedStyle(property!.trim(), value.trim())
    })
    .join(';')
}

async function initializeMath() {
  const [katex, { default: createPurifier }] = await Promise.all([
    import('katex'),
    import('dompurify'),
  ])
  const purifier = createPurifier(window)
  purifier.addHook('uponSanitizeAttribute', (_node, attr) => {
    if (attr.attrName === 'style') {
      attr.attrValue = sanitizeStyle(attr.attrValue)
      attr.keepAttr = !!attr.attrValue
    } else if (['stroke', 'mathcolor', 'mathbackground'].includes(attr.attrName)) {
      attr.keepAttr = color.test(attr.attrValue)
    }
  })
  return { katex, purifier }
}

let mathRuntime: ReturnType<typeof initializeMath> | undefined

export async function renderMath(tex: string, display: boolean): Promise<DocumentFragment | null> {
  if (typeof window === 'undefined' || !fitsByteLimit(tex, mathByteLimit) || !tex.trim())
    return null

  try {
    mathRuntime ??= initializeMath().catch((error: unknown) => {
      mathRuntime = undefined
      throw error
    })
    const { katex, purifier } = await mathRuntime
    if (!purifier.isSupported) return null

    const markup = katex.renderToString(tex, {
      displayMode: display,
      output: 'htmlAndMathml',
      throwOnError: true,
      trust: false,
      maxExpand: 1000,
      maxSize: 20,
      macros: {},
    })
    const formula = purifier.sanitize(markup, { ...formulaMarkup, RETURN_DOM_FRAGMENT: true })
    if (
      !formula ||
      formula.querySelectorAll('.katex-mathml math').length !== 1 ||
      !formula.querySelector('.katex-html[aria-hidden="true"]')
    ) {
      return null
    }
    return formula
  } catch {
    // A load, parse or sanitizer failure leaves the original TeX readable.
    return null
  }
}
