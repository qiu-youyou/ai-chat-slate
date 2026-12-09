import { h, nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  Conversation,
  ConversationContent,
  ConversationEmpty,
  ConversationScrollBtn,
} from '../index'

describe('Conversation', () => {
  it('合并预设和自定义变量，切换时保留宿主内联样式', async () => {
    const wrapper = mount(Conversation, {
      props: {
        theme: 'purple',
        darkMode: true,
        customTheme: { '--ai-chat-color-accent-500': '#123456', '--ai-chat-bubble-radius': '5px' },
      },
      attrs: { style: { height: '400px' } },
    })
    const { style } = wrapper.element
    expect(wrapper.attributes('data-theme')).toBe('dark')
    expect(style.getPropertyValue('--ai-chat-color-accent-500')).toBe('#123456')
    expect(style.getPropertyValue('--ai-chat-color-accent-600')).toBe('#7c3aed')
    await wrapper.setProps({ theme: 'green', darkMode: false, customTheme: undefined })
    expect(wrapper.attributes('data-theme')).toBe('light')
    expect(style.getPropertyValue('--ai-chat-color-accent-500')).toBe('#059669')
    expect(style.getPropertyValue('--ai-chat-bubble-radius')).toBe('')
    await wrapper.setProps({ theme: undefined, darkMode: undefined })
    expect(wrapper.attributes('data-theme')).toBeUndefined()
    expect(style.getPropertyValue('--ai-chat-color-accent-500')).toBe('')
    expect(style.height).toBe('400px')
    wrapper.unmount()
  })

  it('预载时留在顶部，跟随底部，上翻后保留位置并允许回到底部', async () => {
    let resize = () => {}
    const disconnect = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly callback: () => void) {}
        observe(target: Element) {
          if (target.classList.contains('ai-chat-conversation__viewport')) resize = this.callback
        }
        disconnect = disconnect
      },
    )
    try {
      const wrapper = mount(Conversation, {
        slots: {
          default: () => [
            h(
              ConversationContent,
              { label: '消息记录' },
              {
                default: () =>
                  h(
                    ConversationEmpty,
                    { title: '欢迎' },
                    {
                      suggestions: () => h('button', '填写建议'),
                    },
                  ),
              },
            ),
            h(ConversationScrollBtn),
          ],
        },
      })
      const viewport = wrapper.get('.ai-chat-conversation__viewport')
      const content = wrapper.get('.ai-chat-conversation__content')
      let height = 500
      Object.defineProperties(viewport.element, {
        clientHeight: { get: () => 200 },
        scrollHeight: { get: () => height },
      })
      Object.defineProperty(content.element, 'offsetHeight', { get: () => height })
      resize()
      await nextTick()
      // An explicit conversation switch always resets the viewport.
      wrapper.vm.scrollToTop()
      await nextTick()
      expect(viewport.element.scrollTop).toBe(0)
      expect(wrapper.get('[role="log"]').attributes('aria-label')).toBe('消息记录')
      expect(wrapper.text()).toContain('填写建议')
      await wrapper.get('.ai-chat-conversation__scroll').trigger('click')
      expect(viewport.element.scrollTop).toBe(500)
      height = 600
      resize()
      expect(viewport.element.scrollTop).toBe(600)
      viewport.element.scrollTop = 12
      await viewport.trigger('scroll')
      height = 700
      resize()
      expect(viewport.element.scrollTop).toBe(12)
      wrapper.unmount()
      expect(disconnect).toHaveBeenCalledTimes(2)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
