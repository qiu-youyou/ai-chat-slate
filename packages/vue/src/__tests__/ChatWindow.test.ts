import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import ChatWindow from '../ChatWindow.vue'

describe('ChatWindow', () => {
  it('渲染默认插槽与 footer 插槽', () => {
    const wrapper = mount(ChatWindow, {
      slots: {
        default: () => h('p', 'body-slot'),
        footer: () => h('p', 'footer-slot'),
      },
    })
    expect(wrapper.find('.ai-chat-window__body').text()).toContain('body-slot')
    expect(wrapper.find('.ai-chat-window__footer').text()).toContain('footer-slot')
  })

  it('height prop 应用到根元素', () => {
    const wrapper = mount(ChatWindow, { props: { height: '320px' } })
    expect(wrapper.find('.ai-chat-window').attributes('style')).toContain('height: 320px')
  })

  it('默认高度为 100%', () => {
    const wrapper = mount(ChatWindow, { slots: { default: () => 'x' } })
    expect(wrapper.find('.ai-chat-window').attributes('style')).toContain('height: 100%')
  })

  it('未提供 footer 插槽时不渲染 footer 区域', () => {
    const wrapper = mount(ChatWindow, { slots: { default: () => 'x' } })
    expect(wrapper.find('.ai-chat-window__footer').exists()).toBe(false)
  })
})
