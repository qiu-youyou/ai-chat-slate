import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MarkdownRenderer from '../MarkdownRenderer.vue'

describe('MarkdownRenderer', () => {
  it('渲染标题与行内格式', () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '# 你好\n\n一段**加粗**与`代码`文本' },
    })
    const html = wrapper.html()
    expect(html).toContain('<h1>')
    expect(html).toContain('你好')
    expect(html).toContain('<strong>加粗</strong>')
    expect(html).toContain('<code>代码</code>')
  })

  it('渲染列表与链接', () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '- 项目一\n- 项目二\n\n[文档](https://example.com)' },
    })
    const html = wrapper.html()
    expect(html).toContain('<ul>')
    expect(html).toContain('<li>项目一</li>')
    expect(html).toContain('<a href="https://example.com">文档</a>')
  })

  it('fence 代码块渲染为 CodeBlock 组件并显示原文', () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '```ts\nconst a = 1\n```' },
    })
    expect(wrapper.find('.ai-code-block').exists()).toBe(true)
    expect(wrapper.find('.ai-code-block__lang').text()).toBe('ts')
    expect(wrapper.find('.ai-code-block__fallback').text()).toContain('const a = 1')
  })

  it('代码块异步获得语法高亮', async () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '```js\nconst a = 1\n```' },
    })
    await vi.waitFor(() => {
      expect(wrapper.find('.ai-code-block__highlight .shiki').exists()).toBe(true)
    })
    // 原代码文本仍然可见
    expect(wrapper.find('.ai-code-block__highlight').text()).toContain('const a = 1')
  })

  it('普通文本与代码块交错渲染', async () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '前文\n\n```js\nconst a = 1\n```\n\n后文' },
    })
    const html = wrapper.html()
    expect(html).toContain('前文')
    expect(html).toContain('后文')
    expect(wrapper.findAll('.ai-code-block')).toHaveLength(1)
  })

  it('不解析内嵌 HTML（防 XSS）', () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '<img src=x onerror="alert(1)">' },
    })
    // 原样输出为转义后的纯文本，不产生真实 img 元素
    expect(wrapper.html()).not.toContain('<img')
    expect(wrapper.html()).toContain('&lt;img')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('内容更新时重新解析', async () => {
    const wrapper = mount(MarkdownRenderer, { props: { content: '初始' } })
    expect(wrapper.text()).toContain('初始')
    await wrapper.setProps({ content: '# 新标题' })
    expect(wrapper.html()).toContain('<h1>')
    expect(wrapper.html()).toContain('新标题')
  })
})

it('围栏文件名与主题传给 CodeBlock', async () => {
  const wrapper = mount(MarkdownRenderer, {
    props: { content: '```ts src/main.ts\nconst a = 1\n```', theme: 'github-light' },
  })
  expect(wrapper.get('.ai-code-block__lang').text()).toBe('src/main.ts')
  await vi.waitFor(() => expect(wrapper.find('.shiki.github-light').exists()).toBe(true))
})
