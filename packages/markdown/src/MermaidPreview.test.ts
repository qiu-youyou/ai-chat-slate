import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import MarkdownRenderer from './MarkdownRenderer.vue'
import MermaidPreview from './MermaidPreview.vue'
import { canPreviewMermaid, resolvePreviewUrl } from './mermaid-preview'

const source = 'flowchart TD\n  A[开始] --> B[完成]'
const url = '/demo/mermaid-preview.html'

class FakeChannel {
  static instances: FakeChannel[] = []
  port1 = {
    onmessage: null as ((event: { data: unknown }) => void) | null,
    close: vi.fn(),
    postMessage: vi.fn(),
  }
  port2 = { close: vi.fn() }

  constructor() {
    FakeChannel.instances.push(this)
  }
}

const wrappers: VueWrapper[] = []

function mountPreview(props = { source, url }) {
  vi.stubGlobal('MessageChannel', FakeChannel)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const wrapper = mount(MermaidPreview, { props, attachTo: document.body })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  FakeChannel.instances.length = 0
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('MermaidPreview', () => {
  it.each([
    [source, true],
    ['graph LR; A --> B', true],
    ['%% 标题\nsequenceDiagram\n A->>B: 你好', true],
    ['pie title 浏览', false],
    ['---\nconfig: {}\n---\n' + source, false],
    [source + '\n%%{init: {}}%%', false],
    ['flowchart TD\n%%' + '字'.repeat(2730), false],
  ])('根据图种、配置覆盖及 UTF-8 字节筛选图源', (text, allowed) => {
    expect(canPreviewMermaid(text)).toBe(allowed)
  })

  it.each([
    [url, url],
    ['./preview.html', './preview.html'],
    ['https://preview.example/sub/preview.html', 'https://preview.example/sub/preview.html'],
    ['http://preview.example/preview.html', null],
    ['//preview.example/preview.html', null],
    ['/\\preview.example/preview.html', null],
    ['https://user@preview.example/preview.html', null],
    ['javascript:void(0)', null],
    ['#only-fragment', null],
  ])('验证宿主提供的预览地址 %s', (input, expected) => {
    expect(resolvePreviewUrl(input)).toBe(expected)
  })

  it('不为无效地址或图源挂载控制按钮', () => {
    expect(mountPreview({ source, url: '//preview.example' }).find('button').exists()).toBe(false)
    expect(mountPreview({ source: 'pie title 浏览', url }).find('button').exists()).toBe(false)
  })

  it('按需通过独立通道初始化，并在收起时保留按钮焦点', async () => {
    const wrapper = mountPreview()
    const button = wrapper.get('button')
    expect(button.text()).toBe('预览图示')
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(FakeChannel.instances).toHaveLength(0)

    button.element.focus()
    await button.trigger('click')
    const iframe = wrapper.get('iframe')
    const viewport = wrapper.get('.ai-chat-mermaid-preview__viewport')
    expect(viewport.attributes('aria-busy')).toBe('true')
    expect(iframe.attributes('sandbox')).toBe('allow-scripts')
    expect(iframe.attributes('title')).toBe('Mermaid 图示预览')
    expect(button.attributes('aria-expanded')).toBe('true')
    const postMessage = vi.spyOn(iframe.element.contentWindow!, 'postMessage')
    await iframe.trigger('load')
    const channel = FakeChannel.instances[0]!
    expect(postMessage).toHaveBeenCalledOnce()
    expect(postMessage).toHaveBeenCalledWith(
      { type: 'aichatslate:mermaid:init', source, theme: undefined },
      '*',
      [channel.port2],
    )
    expect(viewport.attributes('aria-busy')).toBe('true')
    channel.port1.onmessage?.({ data: { type: 'ready' } })
    await wrapper.vm.$nextTick()
    expect(viewport.attributes('aria-busy')).toBe('false')
    expect(button.text()).toBe('收起图示')
    await button.trigger('click')
    expect(channel.port1.close).toHaveBeenCalledOnce()
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(button.element)
    expect(wrapper.find('iframe').exists()).toBe(false)
  })

  it('主题切换后通过已有通道更新已展开的图示', async () => {
    const wrapper = mountPreview()
    await wrapper.setProps({ theme: 'light' })
    await wrapper.get('button').trigger('click')
    const iframe = wrapper.get('iframe')
    const postMessage = vi.spyOn(iframe.element.contentWindow!, 'postMessage')
    await iframe.trigger('load')
    const { port1, port2 } = FakeChannel.instances[0]!
    expect(postMessage).toHaveBeenCalledWith(
      { type: 'aichatslate:mermaid:init', source, theme: 'light' },
      '*',
      [port2],
    )
    port1.onmessage?.({ data: { type: 'ready' } })
    await wrapper.setProps({ theme: 'dark' })
    expect(port1.postMessage).toHaveBeenCalledWith('dark')
    expect(wrapper.get('iframe').element).toBe(iframe.element)
  })

  it('忽略协议外的数据，5 秒后关闭通道并提示超时', async () => {
    vi.useFakeTimers()
    const wrapper = mountPreview()
    await wrapper.get('button').trigger('click')
    await wrapper.get('iframe').trigger('load')
    const channel = FakeChannel.instances[0]!
    channel.port1.onmessage?.({ data: { type: 'ready', svg: '<svg />' } })
    await vi.advanceTimersByTimeAsync(4999)
    expect(wrapper.find('iframe').exists()).toBe(true)
    await vi.advanceTimersByTimeAsync(1)
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toContain('超时')
    expect(channel.port1.close).toHaveBeenCalledOnce()
  })

  it('修改图源或卸载时清理连接，旧结果不能影响新预览', async () => {
    vi.useFakeTimers()
    const timeout = vi.spyOn(globalThis, 'setTimeout')
    const clear = vi.spyOn(globalThis, 'clearTimeout')
    const wrapper = mountPreview()
    await wrapper.get('button').trigger('click')
    await wrapper.get('iframe').trigger('load')
    const first = FakeChannel.instances[0]!
    const oldResult = first.port1.onmessage!
    await wrapper.setProps({ source: source + '\n  B --> C' })
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(first.port1.close).toHaveBeenCalledOnce()

    await wrapper.get('button').trigger('click')
    await wrapper.get('iframe').trigger('load')
    oldResult({ data: { type: 'error', reason: 'invalid-diagram' } })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('iframe').exists()).toBe(true)

    wrappers.pop()
    wrapper.unmount()
    expect(FakeChannel.instances[1]!.port1.close).toHaveBeenCalledOnce()
    const previewTimers = timeout.mock.calls.flatMap(([, delay], index) =>
      delay === 5000 ? [timeout.mock.results[index]!.value] : [],
    )
    expect(previewTimers).toHaveLength(2)
    previewTimers.forEach((timer) => expect(clear).toHaveBeenCalledWith(timer))
    timeout.mockRestore()
    clear.mockRestore()
  })

  it('接受固定错误类别，回退时允许重新预览', async () => {
    const wrapper = mountPreview()
    await wrapper.get('button').trigger('click')
    await wrapper.get('iframe').trigger('load')
    FakeChannel.instances[0]!.port1.onmessage?.({
      data: { type: 'error', reason: 'invalid-diagram' },
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toContain('无法')
    expect(wrapper.get('button').text()).toBe('预览图示')
  })
})

it('只在配置宿主地址且围栏顶层闭合时提供图示预览', async () => {
  const fence = '```mermaid\n' + source + '\n```'
  const wrapper = mount(MarkdownRenderer, { props: { content: fence } })
  wrappers.push(wrapper)
  expect(wrapper.find('.ai-chat-mermaid-preview').exists()).toBe(false)
  await wrapper.setProps({ mermaidPreviewUrl: url })
  expect(wrapper.get('.ai-chat-mermaid-preview button').text()).toBe('预览图示')
  expect(wrapper.get('.ai-chat-code-block pre').text()).toBe(source)
  expect(wrapper.find('button[aria-label="复制代码"]').exists()).toBe(true)
  expect(wrapper.find('iframe').exists()).toBe(false)

  await wrapper.setProps({ content: fence.slice(0, -3) })
  expect(wrapper.find('.ai-chat-mermaid-preview').exists()).toBe(false)
  expect(wrapper.get('.ai-chat-code-block pre').text()).toBe(source)

  await wrapper.setProps({
    content: fence
      .split('\n')
      .map((line) => '> ' + line)
      .join('\n'),
  })
  expect(wrapper.find('.ai-chat-mermaid-preview').exists()).toBe(false)
  expect(wrapper.get('blockquote pre').text()).toBe(source)
})
