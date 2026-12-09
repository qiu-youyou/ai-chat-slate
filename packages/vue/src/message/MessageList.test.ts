import { describe, expect, it } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import { mount } from '@vue/test-utils'
import type { Message } from '@ai-chat/core'
import { MessageList } from '../index'

const messages: Message[] = [
  { id: '1', role: 'user', content: 'hello', createdAt: new Date() },
  { id: '2', role: 'assistant', content: '你好', createdAt: new Date() },
]

describe('MessageList', () => {
  it('渲染全部消息', () => {
    const wrapper = mount(MessageList, { props: { messages } })
    expect(wrapper.findAll('.ai-chat-message-list__item')).toHaveLength(2)
  })

  it('作用域插槽暴露 message 与 index', () => {
    const wrapper = mount(MessageList, {
      props: { messages },
      slots: {
        default: ({ message, index }: { message: Message; index: number }) =>
          h('div', `slot:${index}:${message.content}`),
      },
    })
    expect(wrapper.text()).toContain('slot:0:hello')
    expect(wrapper.text()).toContain('slot:1:你好')
  })

  it('未提供插槽时回退渲染 MessageBubble', () => {
    const wrapper = mount(MessageList, { props: { messages } })
    expect(wrapper.findAll('.ai-chat-bubble')).toHaveLength(2)
    expect(wrapper.text()).toContain('hello')
  })

  it('消息内容更新（流式）时重新渲染', async () => {
    const wrapper = mount(MessageList, { props: { messages: [...messages] } })
    // useChat 的流式消息是 reactive 代理，这里按同样方式模拟
    const streaming = reactive<Message>({
      id: '3',
      role: 'assistant',
      content: 'a',
      createdAt: new Date(),
    })
    await wrapper.setProps({ messages: [...messages, streaming] })
    expect(wrapper.findAll('.ai-chat-message-list__item')).toHaveLength(3)
    expect(wrapper.text()).toContain('a')

    streaming.content = 'abc'
    await nextTick()
    expect(wrapper.text()).toContain('abc')
  })
})
