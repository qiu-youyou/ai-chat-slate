import { computed, onUnmounted, ref, shallowReactive, shallowRef } from 'vue'
import type { Attachment } from '@ai-chat/core'
import type { PromptInputUploader } from '@ai-chat/vue'
import { models, replyModes } from './mock-adapter'
import type { Model, ReplyMode } from './mock-adapter'
import { createPlaygroundSessions, sampleId } from './playground-sessions'
import type { Feedback, Session } from './playground-sessions'

const groups = ['今天', '最近 7 天'] as const

export function usePlaygroundChat() {
  const mode = ref<ReplyMode>(replyModes[0])
  const model = ref<Model>(models[0])
  const { history, createDraft } = createPlaygroundSessions(() => ({
    mode: mode.value,
    model: model.value,
  }))
  const sessions = shallowReactive(history)
  const sample = sessions.find((session) => session.id === sampleId)!
  const active = shallowRef(sample)
  const attachmentOwners = new Map<string, Session | undefined>()
  let unsent: Session | undefined

  const grouped = computed(() =>
    groups.map((group) => ({
      group,
      items: sessions.filter((session) => session.group === group),
    })),
  )
  const title = computed(() => active.value.title || '新对话')
  const messages = computed(() => active.value.chat.messages.value)
  const streaming = computed(() => active.value.chat.isStreaming.value)
  const streamingMessageId = computed(() => {
    const last = messages.value.at(-1)
    return streaming.value && last?.role === 'assistant' ? last.id : undefined
  })
  const waiting = computed(() => streaming.value && !streamingMessageId.value)
  const error = computed(() => active.value.chat.error.value)

  function getDraft() {
    return (unsent ??= createDraft())
  }

  function releaseUrl(url: string) {
    if (attachmentOwners.delete(url)) URL.revokeObjectURL(url)
  }

  const prepareAttachments: PromptInputUploader = async (files, { signal }) => {
    signal.throwIfAborted()
    const urls: string[] = []
    signal.addEventListener('abort', () => urls.forEach(releaseUrl), { once: true })
    return files.map(({ file }) => {
      const url = URL.createObjectURL(file)
      urls.push(url)
      attachmentOwners.set(url, undefined)
      return {
        type: file.type.startsWith('image/') ? 'image' : 'file',
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        url,
      }
    })
  }

  function send(text: string, attachments?: Attachment[]) {
    const session = active.value
    if (session.chat.isStreaming.value) return
    if (!session.title) {
      const chars = Array.from(text.trim() || attachments?.[0]?.name || '新对话')
      session.title = chars.slice(0, 22).join('') + (chars.length > 22 ? '…' : '')
      sessions.unshift(session)
      unsent = undefined
    }
    for (const { url } of attachments ?? []) {
      if (attachmentOwners.has(url)) attachmentOwners.set(url, session)
    }
    void session.chat.send(text, attachments)
    return session
  }

  function abort() {
    active.value.chat.abort()
  }

  function clear() {
    active.value.chat.clear()
    active.value.editor.feedback = {}
    for (const [url, owner] of attachmentOwners) {
      if (owner === active.value) releaseUrl(url)
    }
  }

  function setFeedback(id: string, value: Feedback) {
    const feedback = active.value.editor.feedback
    feedback[id] = feedback[id] === value ? undefined : value
  }

  onUnmounted(() => {
    for (const session of sessions) session.chat.abort()
    for (const url of attachmentOwners.keys()) releaseUrl(url)
  })

  return {
    active,
    sample,
    sessions,
    grouped,
    title,
    messages,
    streaming,
    streamingMessageId,
    waiting,
    error,
    model,
    mode,
    getDraft,
    prepareAttachments,
    send,
    abort,
    clear,
    setFeedback,
  }
}
