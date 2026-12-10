import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import Message from './Message.vue'

describe('Message', () => {
  it('为助手消息显示默认操作，并允许切换反馈', async () => {
    const wrapper = mount(Message, { props: { from: 'assistant' } })
    expect(wrapper.find('.ai-chat-message__avatar svg').exists()).toBe(true)
    expect(wrapper.findAll('.ai-chat-message-action')).toHaveLength(3)

    const like = wrapper.get('[aria-label="赞同回复"]')
    await like.trigger('click')
    expect(like.attributes('aria-pressed')).toBe('true')
    await like.trigger('click')
    expect(like.attributes('aria-pressed')).toBe('false')
    expect(wrapper.emitted('update:feedback')).toEqual([['like'], [null]])

    await wrapper.setProps({ showActions: false })
    expect(wrapper.find('.ai-chat-message-actions').exists()).toBe(false)
  })

  it('使用自定义插槽替换头像和操作组', () => {
    const wrapper = mount(Message, {
      props: { from: 'assistant' },
      slots: {
        avatar: () => h('span', '自定义头像'),
        actions: () => h('button', '重试'),
      },
    })
    expect(wrapper.get('.ai-chat-message__avatar').text()).toBe('自定义头像')
    expect(wrapper.find('.ai-chat-message-actions').exists()).toBe(false)
    expect(wrapper.get('button').text()).toBe('重试')
  })

  it('保留默认复制事件，并支持由调用方接管', async () => {
    const onCopy = vi.fn((event: MouseEvent) => event.preventDefault())
    const wrapper = mount(Message, { props: { from: 'assistant', onCopy } })
    await wrapper.get('[aria-label="复制回复"]').trigger('click')
    expect(onCopy).toHaveBeenCalledOnce()
    expect(onCopy.mock.calls[0]?.[0].defaultPrevented).toBe(true)
  })
})
