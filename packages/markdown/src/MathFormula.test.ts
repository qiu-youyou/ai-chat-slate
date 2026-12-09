import { flushPromises, mount } from '@vue/test-utils'
import MarkdownIt from 'markdown-it'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it, vi } from 'vitest'
import MathFormula from './MathFormula.vue'
import MarkdownRenderer from './MarkdownRenderer.vue'
import { registerMathRules, renderMath } from './math'

const parser = new MarkdownIt()
registerMathRules(parser)

function mathTokens(source: string) {
  return parser
    .parse(source, {})
    .flatMap((token) => token.children ?? [token])
    .filter((token) => token.type === 'math_inline' || token.type === 'math_block')
}

describe('公式语法', () => {
  it('只识别成对的单行 $ 和独占一行的 $$，保留带分隔符的源文', () => {
    const [inline, block] = mathTokens('前文 $x$ 后文\n$$  \n\\frac{1}{2}\n$$\n结束')
    expect(inline).toMatchObject({
      type: 'math_inline',
      content: 'x',
      meta: { source: '$x$', display: false, closed: true },
    })
    expect(block).toMatchObject({
      type: 'math_block',
      content: '\\frac{1}{2}',
      meta: { source: '$$  \n\\frac{1}{2}\n$$', display: true, closed: true },
    })
  })

  it.each([
    '$20 和 $30',
    '$ x$',
    '$x $',
    '$x$1',
    '$x\ny$',
    '$未结束',
    '$$x$$',
    '\\$x$',
    '`$x$`',
    '```md\n$x$\n$$\ny\n$$\n```',
    '    $$\n    y\n    $$',
  ])('保留普通 Markdown %j', (source) => {
    expect(mathTokens(source)).toEqual([])
  })

  it('保留公式内部的转义美元符号', () => {
    expect(mathTokens('$x + \\$2$')[0]?.content).toBe('x + \\$2')
  })

  it('区分未闭合公式块并保留原文', () => {
    const [block] = mathTokens('$$\n\\sum_{n=0}')
    expect(block?.meta).toEqual({
      source: '$$\n\\sum_{n=0}',
      display: true,
      closed: false,
    })
  })
})

describe('KaTeX 输出', () => {
  it('MarkdownRenderer 默认保留普通 Markdown，启用后才挂载公式', async () => {
    const content = '行内 $x$ 后文\n\n> $$\n> y^2\n> $$'
    const wrapper = mount(MarkdownRenderer, { props: { content } })
    expect(wrapper.find('[data-math-source]').exists()).toBe(false)
    expect(wrapper.text()).toContain('行内 $x$ 后文')
    await wrapper.setProps({ math: true })
    expect(wrapper.get('p [data-math-source]').text()).toBe('$x$')
    expect(wrapper.get('blockquote [data-math-source]').text()).toBe('$$\ny^2\n$$')
    await vi.waitFor(() => expect(wrapper.findAll('math')).toHaveLength(2))
    wrapper.unmount()
  })

  it('挂载后输出视觉文本、SVG 和一份 MathML，同时保留复制源码', async () => {
    const source = '$\\sqrt{\\frac{1}{2}}$'
    const wrapper = mount(MathFormula, {
      props: { source, tex: source.slice(1, -1), closed: true, display: false },
    })
    expect(wrapper.text()).toBe(source)
    await vi.waitFor(() => expect(wrapper.findAll('math')).toHaveLength(1))
    expect(wrapper.find('.katex-html[aria-hidden="true"]').exists()).toBe(true)
    expect(wrapper.find('svg path').exists()).toBe(true)
    expect(wrapper.find('.katex-strut[style]').exists()).toBe(true)
    expect(wrapper.attributes('data-math-source')).toBe(source)
    wrapper.unmount()
  })

  it.each([
    { tex: '\\undefinedCommand', closed: true },
    { tex: '中'.repeat(683), closed: true },
    { tex: '\\sqrt{2}', closed: false },
  ])('失败、超限或未闭合时显示原文', async ({ tex, closed }) => {
    const source = '$$\n' + tex + (closed ? '\n$$' : '')
    const wrapper = mount(MathFormula, { props: { tex, source, closed, display: true } })
    await flushPromises()
    expect(wrapper.text()).toBe(source)
    expect(wrapper.find('math').exists()).toBe(false)
    expect(wrapper.attributes('data-math-source')).toBe(source)
    wrapper.unmount()
  })

  it('按 UTF-8 字节限制正文', async () => {
    expect(await renderMath('\\text{' + 'é'.repeat(1020) + 'x}', false)).not.toBeNull()
    expect(await renderMath('\\text{' + 'é'.repeat(1021) + 'x}', false)).toBeNull()
  })

  it('每个公式使用独立宏表并限制展开次数', async () => {
    expect(await renderMath('\\gdef\\sampleMacro{y}\\sampleMacro', false)).not.toBeNull()
    expect(await renderMath('\\sampleMacro', false)).toBeNull()
    expect(await renderMath('\\def\\loop{\\loop}\\loop', false)).toBeNull()
  })

  it('公式不能输出可交互节点、外部资源或自定义属性', async () => {
    const originalWarn = console.warn.bind(console)
    const warn = vi.spyOn(console, 'warn').mockImplementation((message, ...args) => {
      // KaTeX warns about the intentional \htmlId input in this test.
      if (typeof message === 'string' && message.endsWith('[htmlExtension]')) return
      originalWarn(message, ...args)
    })
    try {
      const result = await renderMath(
        '\\href{https://example.com}{x}\\includegraphics{https://example.com/sample.png}\\htmlId{demo}{y}',
        false,
      )
      expect(result).not.toBeNull()
      expect(result?.querySelector('a, img, iframe, [href], [src], [id], [data-demo]')).toBeNull()
    } finally {
      warn.mockRestore()
    }
  })

  it('过期排版结果不能覆盖最新源码', async () => {
    const wrapper = mount(MathFormula, {
      props: { tex: 'x', source: '$x$', closed: true, display: false },
    })
    await wrapper.setProps({ tex: 'y', source: '$y', closed: false })
    await flushPromises()
    expect(wrapper.text()).toBe('$y')
    expect(wrapper.find('math').exists()).toBe(false)
    wrapper.unmount()
  })

  it('SSR 和首次水合一致，挂载后才开始排版', async () => {
    const makeApp = () =>
      createSSRApp({
        render: () => h(MathFormula, { tex: 'x^2', source: '$x^2$', display: false, closed: true }),
      })
    const container = document.createElement('div')
    container.innerHTML = await renderToString(makeApp())
    expect(container.textContent).toBe('$x^2$')
    expect(container.querySelector('math')).toBeNull()
    const app = makeApp()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      app.mount(container)
      expect(warn).not.toHaveBeenCalled()
      expect(container.textContent).toBe('$x^2$')
      await vi.waitFor(() => expect(container.querySelectorAll('math')).toHaveLength(1))
    } finally {
      app.unmount()
      warn.mockRestore()
    }
  })
})
