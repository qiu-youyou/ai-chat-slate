import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { StreamText } from '../index'

describe('StreamText', () => {
  it('渲染流式文本内容', () => {
    const wrapper = mount(StreamText, { props: { stream: '正在生成…' } })
    expect(wrapper.find('.ai-chat-stream-text__content').text()).toBe('正在生成…')
  })

  it('默认显示光标', () => {
    const wrapper = mount(StreamText, { props: { stream: 'x' } })
    expect(wrapper.find('.ai-chat-stream-text__cursor').exists()).toBe(true)
  })

  it('showCursor=false 时隐藏光标', () => {
    const wrapper = mount(StreamText, { props: { stream: 'x', showCursor: false } })
    expect(wrapper.find('.ai-chat-stream-text__cursor').exists()).toBe(false)
  })

  it('文本更新时重新渲染', async () => {
    const wrapper = mount(StreamText, { props: { stream: 'a' } })
    await wrapper.setProps({ stream: 'ab' })
    expect(wrapper.find('.ai-chat-stream-text__content').text()).toBe('ab')
  })
})
