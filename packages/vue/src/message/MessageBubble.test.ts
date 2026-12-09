import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import type { Message } from '@ai-chat/core'
import { MessageBubble } from '../index'

function makeMessage(role: Message['role'], content: string): Message {
  return { id: 'm1', role, content, createdAt: new Date() }
}

describe('MessageBubble', () => {
  it('根据 role 应用样式类', () => {
    const user = mount(MessageBubble, { props: { message: makeMessage('user', 'hi') } })
    expect(user.find('.ai-chat-bubble--user').exists()).toBe(true)
    expect(user.element.tagName).toBe('DIV')

    const assistant = mount(MessageBubble, { props: { message: makeMessage('assistant', 'hi') } })
    expect(assistant.find('.ai-chat-bubble--assistant').exists()).toBe(true)
  })

  it('默认插槽渲染消息内容', () => {
    const wrapper = mount(MessageBubble, { props: { message: makeMessage('user', 'hello') } })
    expect(wrapper.find('.ai-chat-bubble__content').text()).toContain('hello')
  })

  it('avatar 插槽覆盖默认头像', () => {
    const wrapper = mount(MessageBubble, {
      props: { message: makeMessage('assistant', 'hi') },
      slots: { avatar: () => h('span', '🤖') },
    })
    expect(wrapper.find('.ai-chat-bubble__avatar').text()).toContain('🤖')
  })

  it('actions 插槽按需渲染并接收 message', () => {
    const wrapper = mount(MessageBubble, {
      props: { message: makeMessage('assistant', 'hi') },
      slots: {
        actions: ({ message }: { message: Message }) => h('button', `复制 ${message.role}`),
      },
    })
    expect(wrapper.find('.ai-chat-bubble__actions button').text()).toBe('复制 assistant')
  })

  it('无 actions 插槽时不渲染操作区域', () => {
    const wrapper = mount(MessageBubble, { props: { message: makeMessage('user', 'hi') } })
    expect(wrapper.find('.ai-chat-bubble__actions').exists()).toBe(false)
  })
})
