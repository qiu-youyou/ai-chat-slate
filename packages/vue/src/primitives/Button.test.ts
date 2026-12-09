import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { Button } from '../index'

describe('Button', () => {
  it('渲染默认插槽，并默认使用主按钮样式和 button 类型', () => {
    const wrapper = mount(Button, { slots: { default: '发送' } })
    const button = wrapper.get('button')

    expect(button.text()).toBe('发送')
    expect(button.classes()).toContain('ai-chat-button--primary')
    expect(button.element.type).toBe('button')
    expect(button.element.disabled).toBe(false)
  })

  it('支持次要样式，向原生按钮传递表单类型和无障碍属性', () => {
    const wrapper = mount(Button, {
      props: { variant: 'secondary', type: 'submit' },
      attrs: { 'aria-label': '保存表单' },
    })
    const button = wrapper.get('button')

    expect(button.classes()).toContain('ai-chat-button--secondary')
    expect(button.element.type).toBe('submit')
    expect(button.attributes('aria-label')).toBe('保存表单')
  })

  it('传递原生点击事件，禁用后停止触发', async () => {
    const wrapper = mount(Button)
    const button = wrapper.get('button')
    const event = new MouseEvent('click')

    button.element.dispatchEvent(event)
    expect(wrapper.emitted('click')).toEqual([[event]])

    await wrapper.setProps({ disabled: true })
    expect(button.element.disabled).toBe(true)
    button.element.click()
    expect(wrapper.emitted('click')).toHaveLength(1)
  })
})
