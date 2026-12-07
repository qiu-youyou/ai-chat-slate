import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CodeBlock from '../CodeBlock.vue'

describe('CodeBlock', () => {
  it('渲染代码内容与语言标签', () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', language: 'js' } })
    expect(wrapper.find('.ai-code-block__lang').text()).toBe('js')
    expect(wrapper.find('.ai-code-block__fallback').text()).toContain('const a = 1')
  })

  it('挂载后异步完成语法高亮', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', language: 'js' } })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-code-block__highlight .shiki').exists()).toBe(true)
    })
    expect(wrapper.text()).toContain('const a = 1')
  })

  it('未预置的语言回退为纯文本且不报错', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'xxxx', language: 'no-such-lang' } })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-code-block__highlight').exists()).toBe(true)
    })
    expect(wrapper.find('.ai-code-block__highlight .shiki').exists()).toBe(true)
  })

  it('code 变化后重新高亮', async () => {
    const wrapper = mount(CodeBlock, { props: { code: 'const a = 1', language: 'js' } })
    await vi.waitFor(() => {
      expect(wrapper.find('.shiki').exists()).toBe(true)
    })
    await wrapper.setProps({ code: 'const b = 2' })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-code-block__highlight').text()).toContain('const b = 2')
    })
  })

  it('特殊字符的代码被正确转义', () => {
    const wrapper = mount(CodeBlock, {
      props: { code: '<script>alert(1)</script>', language: 'text' },
    })
    expect(wrapper.find('.ai-code-block__fallback').html()).toContain('&lt;script&gt;')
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
    expect(wrapper.get('.ai-code-block__lang').text()).toBe('main.js')
    await vi.waitFor(() => expect(wrapper.find('.shiki.github-light').exists()).toBe(true))
    await wrapper.get('button[aria-label="复制代码"]').trigger('click')
    expect(writeText).toHaveBeenCalledExactlyOnceWith(source)
    expect(wrapper.emitted('copy')).toEqual([[true]])
    expect(wrapper.get('[role="status"]').text()).toBe('已复制代码')
    await wrapper.setProps({ theme: 'invalid-theme', copyFeedback: false })
    await vi.waitFor(() => expect(wrapper.find('.ai-code-block__fallback').exists()).toBe(true))
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor)
    else Reflect.deleteProperty(navigator, 'clipboard')
  }
})
