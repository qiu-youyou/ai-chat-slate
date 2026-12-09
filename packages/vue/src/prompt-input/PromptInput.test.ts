import { h, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import type { Attachment } from '@ai-chat/core'
import {
  PromptInput,
  PromptInputAttachmentList,
  PromptInputButton,
  PromptInputFilePicker,
  PromptInputSubmit,
  PromptInputTextarea,
} from '../index'
import type { PromptInputFile, PromptInputFileValidator, PromptInputUploader } from '../index'

const file: Attachment = {
  type: 'file',
  name: 'demo.md',
  mimeType: 'text/markdown',
  url: '/demo.md',
}

function mountPrompt(
  options: {
    attachments?: Attachment[]
    uploadFiles?: PromptInputUploader
    validateFile?: PromptInputFileValidator
  } = { attachments: [file] },
) {
  const draft = ref('')
  const staged = ref<PromptInputFile[]>([])
  const disabled = ref(false)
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
          disabled: disabled.value,
          files: staged.value,
          'onUpdate:files': (files: PromptInputFile[]) => {
            staged.value = files
          },
          ...options,
          onSend: send,
          onAbort: abort,
        },
        {
          default: () => [
            h(PromptInputTextarea, { label: '草稿', maxHeight: 90 }),
            h(PromptInputButton, { label: '添加附件' }),
            h(PromptInputFilePicker, { kind: 'image' }),
            h(PromptInputFilePicker, { kind: 'file' }),
            h(PromptInputAttachmentList),
            h(PromptInputSubmit),
          ],
        },
      ),
  })
  return { wrapper, draft, staged, disabled, status, send, abort, input: wrapper.get('textarea') }
}

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: Error) => void
  const promise = new Promise<T>((success, failure) => {
    resolve = success
    reject = failure
  })
  return { promise, resolve, reject }
}

afterEach(() => vi.restoreAllMocks())

describe('PromptInput', () => {
  it('默认回车换行，Alt+Enter 保留文字格式和附件', async () => {
    const { wrapper, draft, send, input } = mountPrompt({ attachments: [file] })
    expect(wrapper.get('.ai-chat-prompt-input__button').attributes('type')).toBe('button')
    expect(wrapper.get('.ai-chat-prompt-input__submit').attributes('type')).toBe('submit')
    expect(input.attributes('style')).toContain('max-height: 90px')
    const code = '  const a = 1\n'
    await input.setValue(code)
    await input.trigger('keydown', { key: 'Enter' })
    await input.trigger('keydown', { key: 'Enter', altKey: true, shiftKey: true })
    await input.trigger('keydown', { key: 'Enter', altKey: true, isComposing: true })
    await input.trigger('keydown', { key: 'Enter', altKey: true, keyCode: 229 })
    await input.trigger('keydown', { key: 'Enter', altKey: true, repeat: true })
    expect(send).not.toHaveBeenCalled()
    await input.trigger('keydown', { key: 'Enter', altKey: true })
    expect(send).toHaveBeenCalledExactlyOnceWith(code, [file])
    expect(draft.value).toBe('')
  })

  it('没有文字或附件时禁用发送，支持 Mac Cmd+Enter 和纯附件表单提交', async () => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    const { wrapper, send, input } = mountPrompt({})
    await input.setValue(' ')
    expect(wrapper.get('.ai-chat-prompt-input__submit').attributes()).toHaveProperty('disabled')
    await input.setValue('正文')
    await input.trigger('keydown', { key: 'Enter', metaKey: true })
    expect(send).toHaveBeenCalledExactlyOnceWith('正文')
    const preUploaded = mountPrompt()
    await preUploaded.wrapper.get('form').trigger('submit')
    expect(preUploaded.send).toHaveBeenCalledExactlyOnceWith('', [file])
  })

  it('生成期间可编辑，键盘提交被忽略，停止保留草稿', async () => {
    const { wrapper, draft, status, send, abort, input } = mountPrompt()
    status.value = 'streaming'
    await input.setValue('下一条')
    await input.trigger('keydown', { key: 'Enter', altKey: true })
    await wrapper.get('form').trigger('submit')
    expect(send).not.toHaveBeenCalled()
    const stop = wrapper.get('.ai-chat-prompt-input__submit')
    expect(stop.attributes('aria-label')).toBe('停止回复')
    expect(stop.attributes('type')).toBe('button')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    stop.element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(abort).toHaveBeenCalledOnce()
    expect(draft.value).toBe('下一条')
  })

  it('选择、粘贴、拖放共用待发列表，移除时只回收该图片的预览地址', async () => {
    const create = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValueOnce('blob:one')
      .mockReturnValueOnce('blob:two')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const uploadFiles = vi.fn<PromptInputUploader>()
    const { wrapper, staged, input } = mountPrompt({
      uploadFiles,
      validateFile: (selected) => (selected.name === 'reject.md' ? '不支持此文件' : undefined),
    })
    const image = new File(['image'], 'a.png', { type: 'image/png' })
    const document = new File(['file'], 'b.md', { type: 'text/markdown' })
    const rejected = new File(['file'], 'reject.md')
    const imagePicker = wrapper.get('input[accept="image/*"]')
    const filePicker = wrapper.get('input[type="file"]:not([accept])')
    expect(imagePicker.attributes()).toHaveProperty('multiple')
    Object.defineProperty(imagePicker.element, 'files', { value: [image] })
    await imagePicker.trigger('change')
    Object.defineProperty(filePicker.element, 'files', { value: [document, rejected] })
    await filePicker.trigger('change')
    expect(wrapper.get('[role="alert"]').text()).toContain('reject.md：不支持此文件')
    const paste = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(paste, 'clipboardData', {
      value: { files: [image], types: ['Files', 'text/plain'] },
    })
    input.element.dispatchEvent(paste)
    expect(paste.defaultPrevented).toBe(false)
    await flushPromises()
    await wrapper.get('form').trigger('drop', { dataTransfer: { files: [document] } })
    expect(staged.value.map((item) => item.file.name)).toEqual(['a.png', 'b.md', 'a.png', 'b.md'])
    expect(new Set(staged.value.map((item) => item.id)).size).toBe(4)
    expect(create).toHaveBeenCalledTimes(2)
    await wrapper.findAll('[aria-label="移除 a.png"]')[0]!.trigger('click')
    expect(staged.value).toHaveLength(3)
    expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:one')
    expect(uploadFiles).not.toHaveBeenCalled()
    wrapper.unmount()
    expect(revoke.mock.calls).toEqual([['blob:one'], ['blob:two']])
  })

  it('显式提交才上传，失败时保留草稿和文件 ID，重试成功后只发送一次', async () => {
    const first = deferred<Attachment[]>()
    const retry = deferred<Attachment[]>()
    const uploadFiles = vi
      .fn<PromptInputUploader>()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(retry.promise)
    const { wrapper, draft, staged, send, input } = mountPrompt({
      uploadFiles,
      attachments: [file],
    })
    staged.value = [{ id: 'local-a', file: new File(['file'], 'local.md') }]
    await input.setValue('  正文\n')
    expect(uploadFiles).not.toHaveBeenCalled()
    await input.trigger('keydown', { key: 'Enter', altKey: true })
    await wrapper.get('form').trigger('submit')
    expect(send).not.toHaveBeenCalled()
    expect(uploadFiles).toHaveBeenCalledTimes(1)
    expect(wrapper.get('textarea').attributes()).toHaveProperty('disabled')
    first.reject(new Error('上传出错'))
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toBe('上传出错')
    expect(draft.value).toBe('  正文\n')
    expect(staged.value.map(({ id }) => id)).toEqual(['local-a'])
    await wrapper.get('form').trigger('submit')
    expect(uploadFiles.mock.calls[1]?.[0]).toEqual(uploadFiles.mock.calls[0]?.[0])
    const uploaded = { ...file, name: 'local.md' }
    retry.resolve([uploaded])
    await flushPromises()
    expect(send).toHaveBeenCalledExactlyOnceWith('  正文\n', [file, uploaded])
    expect(staged.value).toEqual([])
    expect(draft.value).toBe('')
  })

  it('禁用时取消上传，忽略迟到结果，恢复后可以提交同一份附件', async () => {
    const pending = deferred<Attachment[]>()
    const uploadFiles = vi
      .fn<PromptInputUploader>()
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce([file])
    const { wrapper, staged, disabled, send } = mountPrompt({ uploadFiles })
    staged.value = [{ id: 'local-a', file: new File(['file'], 'local.md') }]
    await flushPromises()
    await wrapper.get('form').trigger('submit')
    disabled.value = true
    await flushPromises()
    expect(uploadFiles.mock.calls[0]?.[1].signal.aborted).toBe(true)
    pending.resolve([file])
    await flushPromises()
    expect(send).not.toHaveBeenCalled()
    expect(staged.value).toHaveLength(1)
    disabled.value = false
    await flushPromises()
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(send).toHaveBeenCalledExactlyOnceWith('', [file])
  })

  it('上传结果缺少附件时保留草稿，并可在卸载时取消后续尝试', async () => {
    const pending = deferred<Attachment[]>()
    const uploadFiles = vi
      .fn<PromptInputUploader>()
      .mockResolvedValueOnce([])
      .mockReturnValueOnce(pending.promise)
    const { wrapper, staged, send, input, draft } = mountPrompt({ uploadFiles })
    staged.value = [{ id: 'local-a', file: new File(['file'], 'local.md') }]
    await input.setValue('会话草稿')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('附件不完整')
    expect(staged.value).toHaveLength(1)
    expect(draft.value).toBe('会话草稿')
    await wrapper.get('form').trigger('submit')
    wrapper.unmount()
    expect(uploadFiles.mock.calls[1]?.[1].signal.aborted).toBe(true)
    pending.resolve([file])
    await flushPromises()
    expect(send).not.toHaveBeenCalled()
    expect(staged.value).toHaveLength(1)
  })
})
