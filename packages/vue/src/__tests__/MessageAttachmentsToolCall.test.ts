import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it } from 'vitest'
import type { Attachment, ToolCall as ToolCallData } from '@aichatslate/core'
import Message from '../Message.vue'
import MessageContent from '../MessageContent.vue'
import MessageActions from '../MessageActions.vue'
import MessageAction from '../MessageAction.vue'
import MessageAttachments from '../MessageAttachments.vue'
import ToolCall from '../ToolCall.vue'
import ToolCallHeader from '../ToolCallHeader.vue'
import ToolCallContent from '../ToolCallContent.vue'
import ToolCallInput from '../ToolCallInput.vue'
import ToolCallOutput from '../ToolCallOutput.vue'

describe('消息和附件', () => {
  it('继承角色布局并渲染有名称和状态的操作', async () => {
    const wrapper = mount(Message, {
      props: { from: 'user' },
      slots: {
        avatar: '头像',
        header: '消息头',
        default: () => h(MessageContent, null, () => '消息正文'),
        actions: () =>
          h(MessageActions, null, () => h(MessageAction, { label: '赞', pressed: true })),
      },
    })
    expect(wrapper.get('.ai-message--user').element.tagName).toBe('ARTICLE')
    expect(wrapper.get('.ai-message-content--user').text()).toBe('消息正文')
    const action = wrapper.getComponent(MessageAction)
    expect(action.attributes()).toMatchObject({ 'aria-label': '赞', 'aria-pressed': 'true' })
    await action.trigger('click')
    expect(action.emitted('click')).toHaveLength(1)
    await wrapper.setProps({ from: 'system' })
    expect(wrapper.find('.ai-message-content--system').exists()).toBe(true)
  })

  it('已发图片可预览，列表显示文件信息', async () => {
    const data: Attachment = {
      name: '草图.png',
      mimeType: 'image/png',
      type: 'image',
      url: '/sketch.png',
      size: 0,
    }
    const wrapper = mount(MessageAttachments, { props: { attachments: [data], layout: 'grid' } })
    expect(wrapper.get('img').attributes()).toMatchObject({ alt: '草图.png', src: '/sketch.png' })
    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.setProps({ layout: 'list' })
    expect(wrapper.text()).toContain('image/png · 0 B')
  })
})

describe('ToolCall', () => {
  it('流式参数和结果保留原有展开状态', async () => {
    const toolCall: ToolCallData = { id: 'a', name: '查找', arguments: '{"id":' }
    const wrapper = mount(ToolCall, {
      props: { toolCall },
      slots: {
        default: () => [
          h(ToolCallHeader),
          h(ToolCallContent, null, () => [h(ToolCallInput), h(ToolCallOutput)]),
        ],
      },
    })
    const panel = wrapper.get<HTMLDetailsElement>('details')
    expect(panel.element.open).toBe(false)
    expect(wrapper.get('summary').text()).toBe('查找')
    expect(wrapper.get('pre').text()).toBe('{"id":')
    expect(wrapper.find('.ai-tool-call__output').exists()).toBe(false)
    panel.element.open = true
    await panel.trigger('toggle')
    await wrapper.setProps({
      toolCall: { ...toolCall, arguments: '{"id":2}', result: false, duration: 0 },
    })
    expect(panel.element.open).toBe(true)
    expect(wrapper.findAll('pre').map((node) => node.text())).toEqual(['{\n  "id": 2\n}', 'false'])
    expect(wrapper.text()).toContain('执行成功 · 0 ms')
    await wrapper.setProps({ toolCall: { ...toolCall, error: '超时' } })
    expect(wrapper.text()).toContain('执行失败')
    await wrapper.setProps({ toolCall: { content: '旧记录' } })
    expect(wrapper.get('summary').text()).toBe('旧记录')
    expect(wrapper.find('.ai-tool-call__output').exists()).toBe(false)
  })
})
