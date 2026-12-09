import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CodeBlock from './CodeBlock.vue'
import * as highlighter from './highlighter'

describe('CodeBlock', () => {
  it('渲染代码内容与语言标签', () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', language: 'js' } })
    expect(wrapper.find('.ai-chat-code-block__lang').text()).toBe('js')
    expect(wrapper.find('.ai-chat-code-block__fallback').text()).toContain('const a = 1')
  })

  it('挂载后异步完成语法高亮', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', language: 'js' } })
    await vi.waitFor(() => {
      expect(
        wrapper
          .find('.ai-chat-code-block__highlight .ai-chat-code-block__highlighted-code')
          .exists(),
      ).toBe(true)
    })
    expect(wrapper.text()).toContain('const a = 1')
  })

  it('未预置的语言回退为纯文本且不报错', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'xxxx', language: 'no-such-lang' } })
    expect(wrapper.get('.ai-chat-code-block__fallback').text()).toBe('xxxx')
    expect(wrapper.find('.ai-chat-code-block__highlighted-code').exists()).toBe(false)
  })

  it('code 变化后重新高亮', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', language: 'js' } })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-chat-code-block__highlighted-code').exists()).toBe(true)
    })
    await wrapper.setProps({ code: 'const b = 2' })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-chat-code-block__highlight').text()).toContain('const b = 2')
    })
  })

  it('特殊字符的代码被正确转义', () => {
    const wrapper = mount(CodeBlock, {
      props: { code: '<script>alert(1)</script>', language: 'text' },
    })
    expect(wrapper.find('.ai-chat-code-block__fallback').html()).toContain('&lt;script&gt;')
  })
})

it('文件标题独立于语言，复制源代码并只反馈一次', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  try {
    const source = 'const a = 1  \n'
    const wrapper = mount(CodeBlock, {
      props: { code: source, language: 'js', filename: 'main.js', theme: 'github-light' },
    })
    expect(wrapper.get('.ai-chat-code-block__lang').text()).toBe('main.js')
    await vi.waitFor(() =>
      expect(
        wrapper
          .find('.ai-chat-code-block__highlighted-code[data-ai-chat-code-theme="github-light"]')
          .exists(),
      ).toBe(true),
    )
    await wrapper.get('button[aria-label="复制代码"]').trigger('click')
    expect(writeText).toHaveBeenCalledExactlyOnceWith(source)
    expect(wrapper.emitted('copy')).toEqual([[true]])
    expect(wrapper.get('[role="status"]').text()).toBe('已复制代码')
    await wrapper.setProps({ theme: 'invalid-theme', copyFeedback: false })
    await vi.waitFor(() =>
      expect(wrapper.find('.ai-chat-code-block__fallback').exists()).toBe(true),
    )
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor)
    else Reflect.deleteProperty(navigator, 'clipboard')
  }
})

it('按 UTF-8 字节限制高亮，并跳过禁用或未知语言的内容', async () => {
  const codeToTokens = vi.fn().mockReturnValue({ tokens: [] })
  const loader = vi
    .spyOn(highlighter, 'getHighlighter')
    .mockResolvedValue({ codeToTokens } as never)
  const wrapper = mount(CodeBlock, {
    props: { code: '中'.repeat(10923), language: 'js' },
  })
  try {
    expect(loader).not.toHaveBeenCalled()
    await wrapper.setProps({ language: 'unknown', code: 'const a = 1' })
    expect(loader).not.toHaveBeenCalled()
    await wrapper.setProps({ language: 'js', highlight: false })
    expect(loader).not.toHaveBeenCalled()
    await wrapper.setProps({ highlight: true, code: '中'.repeat(10922) })
    expect(loader).toHaveBeenCalledOnce()
    expect(codeToTokens).toHaveBeenCalledExactlyOnceWith('中'.repeat(10922), {
      lang: 'js',
      theme: 'github-dark',
      tokenizeMaxLineLength: 2048,
    })
  } finally {
    wrapper.unmount()
    loader.mockRestore()
  }
})

it('弃用改源码、语言、主题或卸载前的异步高亮结果', async () => {
  type Highlighter = Awaited<ReturnType<typeof highlighter.getHighlighter>>
  let resolveOld!: (value: Highlighter) => void
  let resolveCurrent!: (value: Highlighter) => void
  let resolveUnmounted!: (value: Highlighter) => void
  const codeToTokens = vi.fn<Highlighter['codeToTokens']>().mockReturnValue({
    tokens: [[{ content: '当前源码', offset: 0 }]],
  })
  const fake = { codeToTokens } as unknown as Highlighter
  const loader = vi
    .spyOn(highlighter, 'getHighlighter')
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOld = resolve
        }),
    )
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveCurrent = resolve
        }),
    )
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveUnmounted = resolve
        }),
    )
  const wrapper = mount(CodeBlock, { props: { code: '旧源码', language: 'js' } })
  try {
    await wrapper.setProps({ code: '当前源码', language: 'ts', theme: 'github-light' })
    resolveCurrent(fake)
    await vi.waitFor(() =>
      expect(
        wrapper
          .get('.ai-chat-code-block__highlighted-code[data-ai-chat-code-theme="github-light"]')
          .text(),
      ).toBe('当前源码'),
    )
    resolveOld(fake)
    await Promise.resolve()
    expect(codeToTokens).toHaveBeenCalledExactlyOnceWith('当前源码', {
      lang: 'ts',
      theme: 'github-light',
      tokenizeMaxLineLength: 2048,
    })
    await wrapper.setProps({ code: '卸载前的源码' })
    wrapper.unmount()
    resolveUnmounted(fake)
    await Promise.resolve()
    expect(codeToTokens).toHaveBeenCalledOnce()
  } finally {
    loader.mockRestore()
  }
})
