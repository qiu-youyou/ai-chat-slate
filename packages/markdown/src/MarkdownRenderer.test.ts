import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MarkdownRenderer from './MarkdownRenderer.vue'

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
    expect(wrapper.find('.ai-chat-code-block').exists()).toBe(true)
    expect(wrapper.find('.ai-chat-code-block__lang').text()).toBe('ts')
    expect(wrapper.find('.ai-chat-code-block__fallback').text()).toContain('const a = 1')
  })

  it('代码块异步获得语法高亮', async () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '```js\nconst a = 1\n```' },
    })
    await vi.waitFor(() => {
      expect(
        wrapper
          .find('.ai-chat-code-block__highlight .ai-chat-code-block__highlighted-code')
          .exists(),
      ).toBe(true)
    })
    // 原代码文本仍然可见
    expect(wrapper.find('.ai-chat-code-block__highlight').text()).toContain('const a = 1')
  })

  it('普通文本与代码块交错渲染', async () => {
    const wrapper = mount(MarkdownRenderer, {
      props: { content: '前文\n\n```js\nconst a = 1\n```\n\n后文' },
    })
    const html = wrapper.html()
    expect(html).toContain('前文')
    expect(html).toContain('后文')
    expect(wrapper.findAll('.ai-chat-code-block')).toHaveLength(1)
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
  expect(wrapper.get('.ai-chat-code-block__lang').text()).toBe('src/main.ts')
  await vi.waitFor(() =>
    expect(
      wrapper
        .find('.ai-chat-code-block__highlighted-code[data-ai-chat-code-theme="github-light"]')
        .exists(),
    ).toBe(true),
  )
})

it('保留引用及列表内的围栏、后续段落和表格对齐', () => {
  const wrapper = mount(MarkdownRenderer, {
    props: {
      content:
        '> ```js\n> const a = 1\n> ```\n>\n> 引用正文\n\n3. 列表\n\n   ~~~ts\n   let b = 2\n   ~~~\n\n后文\n\n| 左 | 右 |\n| :- | -: |\n| 1 | 2 |',
    },
  })
  expect(wrapper.get('blockquote pre code').text()).toBe('const a = 1')
  expect(wrapper.get('blockquote p').text()).toBe('引用正文')
  expect(wrapper.get('ol[start="3"] li pre code').text()).toBe('let b = 2')
  expect(wrapper.findAll('.ai-chat-code-block')).toHaveLength(0)
  expect(wrapper.get('th:last-child').attributes('style')).toContain('text-align: right')
  expect(wrapper.text()).toContain('后文')
})

it('对链接和图片应用宿主 URL 策略并保留被拒绝的文案', async () => {
  const wrapper = mount(MarkdownRenderer, {
    props: {
      content:
        '[相对](../doc) [锚点](#top) <https://a.example> [外站][ref] [邮件](mailto:a@example.org) [跨站](//b.example)\n\n![允许](https://a.example/a.png) ![拒绝](https://b.example/b.png)\n\n[ref]: http://b.example',
    },
  })
  expect(wrapper.findAll('a').map((link) => link.text())).toEqual(['锚点', 'https://a.example'])
  expect(wrapper.text()).toContain('相对 锚点 https://a.example 外站 邮件 跨站')
  expect(wrapper.find('img').exists()).toBe(false)
  await wrapper.setProps({
    linkBaseUrl: 'https://a.example/base/',
    imageOrigins: ['https://A.example:443'],
  })
  expect(wrapper.get('a').attributes('href')).toBe('https://a.example/doc')
  expect(wrapper.findAll('img')).toHaveLength(1)
  expect(wrapper.get('img').attributes('alt')).toBe('允许')
  expect(wrapper.text()).toContain('拒绝')
})

it('每帧只应用末次更新，并在完成时解析引用和取消待处理帧', async () => {
  const frames = new Map<number, FrameRequestCallback>()
  let id = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (handle: number) => frames.delete(handle))
  const wrapper = mount(MarkdownRenderer, { props: { content: '初始', streaming: true } })
  try {
    await wrapper.setProps({ content: '第一段' })
    await wrapper.setProps({ content: '[文档][ref]' })
    expect(wrapper.text()).toBe('初始')
    expect(frames.size).toBe(1)
    const drainFrame = () => {
      const entries = [...frames.values()]
      frames.clear()
      entries.forEach((callback) => callback(0))
    }
    drainFrame()
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('[文档][ref]')
    await wrapper.setProps({ content: '[文档][ref]\n\n[ref]: https://a.example' })
    const staleFrame = [...frames.values()][0]!
    await wrapper.setProps({ streaming: false })
    expect(wrapper.get('a').text()).toBe('文档')
    expect(frames.size).toBe(0)
    staleFrame(0)
    expect(wrapper.get('a').text()).toBe('文档')
    await wrapper.setProps({ streaming: true, content: '排队' })
    wrapper.unmount()
    expect(frames.size).toBe(0)
  } finally {
    vi.unstubAllGlobals()
  }
})

it.each([
  ['````', '```', false],
  ['```', '    ```', false],
  ['```', '  ````` \t', true],
  ['~~~~', ' ~~~~~ ', true],
] as const)('按原文判断 %s 围栏是否由 %s 闭合', (opening, closing, closed) => {
  const wrapper = mount(MarkdownRenderer, {
    props: { content: `${opening}js\nconst a = 1\n${closing}` },
  })
  expect(wrapper.getComponent({ name: 'CodeBlock' }).props('highlight')).toBe(closed)
  expect(wrapper.find('button').exists()).toBe(true)
})
