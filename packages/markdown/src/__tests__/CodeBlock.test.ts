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
