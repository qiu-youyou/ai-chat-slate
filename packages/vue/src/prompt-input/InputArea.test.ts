import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { InputArea } from '../index'

function mountArea(props: Record<string, unknown> = {}) {
  return mount(InputArea, { props })
}

async function typeAndSubmit(wrapper: ReturnType<typeof mountArea>, text: string) {
  await wrapper.find('textarea').setValue(text)
  await wrapper.find('textarea').trigger('keydown', { key: 'Enter' })
}

describe('InputArea', () => {
  it('Enter 触发 send 事件并清空输入', async () => {
    const wrapper = mountArea()
    await typeAndSubmit(wrapper, '你好')
    expect(wrapper.emitted('send')).toEqual([['你好']])
    expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('')
  })

  it('Shift+Enter 不发送（换行）', async () => {
    const wrapper = mountArea()
    await wrapper.find('textarea').setValue('hello')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter', shiftKey: true })
    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('输入法组合期间 Enter 不发送', async () => {
    const wrapper = mountArea()
    await wrapper.find('textarea').setValue('nihao')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter', isComposing: true })
    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('空白内容不发送', async () => {
    const wrapper = mountArea()
    await wrapper.find('textarea').setValue('   ')
    await wrapper.find('textarea').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('send')).toBeUndefined()
  })

  it('点击发送按钮发送', async () => {
    const wrapper = mountArea()
    expect(wrapper.element.tagName).toBe('DIV')
    await wrapper.find('textarea').setValue('hello')
    const send = wrapper.get('.ai-chat-input-area__send')
    expect(send.attributes('type')).toBe('button')
    await send.trigger('click')
    expect(wrapper.emitted('send')).toEqual([['hello']])
  })

  it('disabled 时不能发送，停止按钮触发 abort', async () => {
    const wrapper = mountArea({ disabled: true })
    expect(wrapper.find('.ai-chat-input-area__stop').exists()).toBe(true)
    expect(wrapper.find('.ai-chat-input-area__send').exists()).toBe(false)

    await typeAndSubmit(wrapper, 'hello')
    expect(wrapper.emitted('send')).toBeUndefined()

    await wrapper.find('.ai-chat-input-area__stop').trigger('click')
    expect(wrapper.emitted('abort')).toHaveLength(1)
  })

  it('prepend 插槽渲染附件区域', () => {
    const wrapper = mount(InputArea, {
      props: {},
      slots: { prepend: () => '📎' },
    })
    expect(wrapper.find('.ai-chat-input-area__prepend').text()).toContain('📎')
  })
})
