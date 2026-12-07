import { h, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import type { Attachment } from '@aichatslate/core'
import PromptInput from '../PromptInput.vue'
import PromptInputTextarea from '../PromptInputTextarea.vue'
import PromptInputSubmit from '../PromptInputSubmit.vue'
import PromptInputButton from '../PromptInputButton.vue'

const file: Attachment = {
  type: 'file',
  name: 'demo.md',
  mimeType: 'text/markdown',
  url: '/demo.md',
}

function mountPrompt() {
  const draft = ref('')
  const status = ref<'ready' | 'streaming'>('ready')
  const send = vi.fn()
  const abort = vi.fn()
  const wrapper = mount({
    setup: () => () =>
      h(
        PromptInput,
        {
          modelValue: draft.value,
          'onUpdate:modelValue': (value: string) => {
            draft.value = value
          },
          status: status.value,
          attachments: [file],
          onSend: send,
          onAbort: abort,
        },
        {
          default: () => [
            h(PromptInputTextarea, { label: '草稿', maxHeight: 90 }),
            h(PromptInputButton, { label: '添加附件' }),
            h(PromptInputSubmit),
          ],
        },
      ),
  })
  return { wrapper, draft, status, send, abort, input: wrapper.get('textarea') }
}

describe('PromptInput', () => {
  it('只提交有效文本，保留同一轮附件并清空草稿', async () => {
    const { wrapper, draft, send, input } = mountPrompt()
    expect(wrapper.get('.ai-prompt-input__button').attributes('type')).toBe('button')
    expect(input.attributes('style')).toContain('max-height: 90px')
    await input.setValue('  ')
    await wrapper.get('form').trigger('submit')
    expect(send).not.toHaveBeenCalled()
    expect(wrapper.get('.ai-prompt-input__submit').attributes()).toHaveProperty('disabled')
    await input.setValue('  你好  ')
    await input.trigger('keydown', { key: 'Enter', shiftKey: true })
    await input.trigger('keydown', { key: 'Enter', isComposing: true })
    await input.trigger('keydown', { key: 'Enter', keyCode: 229 })
    expect(send).not.toHaveBeenCalled()
    await input.trigger('keydown', { key: 'Enter' })
    expect(send).toHaveBeenCalledExactlyOnceWith('你好', [file])
    expect(draft.value).toBe('')
  })

  it('生成期间可编辑，键盘提交被忽略，停止保留草稿', async () => {
    const { wrapper, draft, status, send, abort, input } = mountPrompt()
    status.value = 'streaming'
    await input.setValue('下一条')
    await input.trigger('keydown', { key: 'Enter' })
    await wrapper.get('form').trigger('submit')
    expect(send).not.toHaveBeenCalled()
    const stop = wrapper.get('.ai-prompt-input__submit')
    expect(stop.attributes('aria-label')).toBe('停止回复')
    expect(stop.attributes('type')).toBe('button')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    stop.element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(abort).toHaveBeenCalledOnce()
    expect(draft.value).toBe('下一条')
  })
})
