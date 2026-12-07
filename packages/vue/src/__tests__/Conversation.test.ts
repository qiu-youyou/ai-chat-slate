import { h, nextTick } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Conversation from '../Conversation.vue'
import ConversationContent from '../ConversationContent.vue'
import ConversationEmpty from '../ConversationEmpty.vue'
import ConversationScrollBtn from '../ConversationScrollBtn.vue'

describe('Conversation', () => {
  it('预载时留在顶部，跟随底部，上翻后保留位置并允许回到底部', async () => {
    let resize = () => {}
    const disconnect = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe() {}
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
      const viewport = wrapper.get('.ai-conversation__viewport')
      const content = wrapper.get('.ai-conversation__content')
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
      await wrapper.get('.ai-conversation__scroll').trigger('click')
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
      expect(disconnect).toHaveBeenCalledOnce()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
