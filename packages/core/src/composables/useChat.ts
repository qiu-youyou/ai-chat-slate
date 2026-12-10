import { reactive, ref } from 'vue'
import type {
  Attachment,
  ChatAdapter,
  ChatError,
  ChatOptions,
  ChatState,
  FinishInfo,
  Message,
  ResponseChunk,
  StreamChunk,
} from '../types/index.js'
import { generateId } from '../utils/id.js'

interface ChatRequest {
  id: string
  controller: AbortController
  resolveCancellation: () => void
  stream?: AsyncGenerator<StreamChunk>
}

/**
 * 聊天逻辑 composable：管理消息列表、流式状态、错误与中止。
 *
 * @param adapter 后端适配器
 * @param options 可选配置（初始消息、回调、历史裁剪）
 */
export function useChat(adapter: ChatAdapter, options: ChatOptions = {}): ChatState {
  const messages = ref<Message[]>(options.initialMessages ? [...options.initialMessages] : [])
  const isStreaming = ref(false)
  const error = ref<ChatError | null>(null)

  let activeRequest: ChatRequest | undefined

  function isCurrent(request: ChatRequest): boolean {
    return activeRequest === request && !request.controller.signal.aborted
  }

  function release(request: ChatRequest): void {
    if (activeRequest !== request) return
    activeRequest = undefined
    isStreaming.value = false
  }

  /** 发送一条用户消息，等待流式响应完成或本地取消 */
  async function send(content: string, attachments?: Attachment[]): Promise<void> {
    if (activeRequest) return

    let resolveCancellation!: () => void
    const cancellation = new Promise<void>((resolve) => {
      resolveCancellation = resolve
    })
    const request: ChatRequest = {
      id: generateId('request'),
      controller: new AbortController(),
      resolveCancellation,
    }
    activeRequest = request

    const userMessage: Message = {
      id: generateId('user'),
      role: 'user',
      content,
      createdAt: new Date(),
    }
    if (attachments && attachments.length > 0) {
      userMessage.attachments = [...attachments]
    }
    messages.value.push(userMessage)
    if (!isCurrent(request)) return

    isStreaming.value = true
    if (!isCurrent(request)) return
    error.value = null
    await Promise.race([runConversation(request), cancellation])
  }

  function closeStream(stream: ChatRequest['stream']): void {
    try {
      void stream?.return(undefined).catch(() => {})
    } catch {
      // 关闭流失败不影响本地取消。
    }
  }

  function cancel(clearMessages: boolean): void {
    const request = activeRequest
    const shouldCancel = request !== undefined && isCurrent(request)
    if (shouldCancel) {
      request.controller.abort()
      request.resolveCancellation()
      closeStream(request.stream)
      try {
        void Promise.resolve(adapter.abort?.(request.id)).catch(() => {})
      } catch {
        // 远端取消失败不计入对话错误。
      }
    }
    if (clearMessages) {
      messages.value = []
      error.value = null
    }
    if (shouldCancel) release(request)
  }

  async function runConversation(request: ChatRequest): Promise<void> {
    if (!isCurrent(request)) return

    const assistant = reactive<Message>({
      id: generateId('assistant'),
      role: 'assistant',
      content: '',
      createdAt: new Date(),
    })
    let assistantAdded = false

    const history = options.maxHistory
      ? messages.value.slice(-options.maxHistory)
      : [...messages.value]

    let finish: FinishInfo | undefined
    try {
      const { conversationId, model, temperature, maxTokens } = options
      const stream = adapter.sendMessage({
        messages: history,
        requestId: request.id,
        signal: request.controller.signal,
        ...(conversationId !== undefined && { conversationId }),
        ...(model !== undefined && { model }),
        ...(temperature !== undefined && { temperature }),
        ...(maxTokens !== undefined && { maxTokens }),
      })
      if (!isCurrent(request)) {
        closeStream(stream)
        return
      }
      request.stream = stream

      let info: FinishInfo = {}
      for await (const chunk of stream) {
        if (!isCurrent(request)) break
        if (chunk.type === 'done') {
          const { finishReason, usage, metadata } = chunk
          // 服务端返回思考耗时时覆盖本地计时
          const thinkingDuration = metadata?.thinkingDuration
          if (
            typeof thinkingDuration === 'number' &&
            assistant.thinking &&
            !assistant.thinking.active
          ) {
            assistant.thinking = { ...assistant.thinking, duration: thinkingDuration }
          }
          info = {
            ...(finishReason !== undefined && { finishReason }),
            ...(usage !== undefined && { usage }),
            ...(metadata !== undefined && { metadata }),
          }
          break
        }
        if (chunk.type === 'error') {
          const { code, retryable, metadata } = chunk
          throw Object.assign(new Error(chunk.content || 'AI 服务返回错误'), {
            ...(code !== undefined && { code }),
            ...(retryable !== undefined && { retryable }),
            ...(metadata !== undefined && { metadata }),
          })
        }
        applyChunk(chunk, assistant)
        if (!assistantAdded && (assistant.content !== '' || assistant.metadata)) {
          assistantAdded = true
          messages.value.push(assistant)
        }
        if (isCurrent(request)) options.onResponse?.(chunk)
      }
      if (isCurrent(request)) finish = info
    } catch (err) {
      if (isCurrent(request)) {
        const normalized = err instanceof Error ? err : new Error(String(err))
        error.value = normalized
        if (isCurrent(request)) options.onError?.(normalized)
      }
    } finally {
      release(request)
    }
    if (finish) options.onFinish?.(finish)
  }

  const chat: ChatState = {
    messages,
    isStreaming,
    error,
    send,
    abort: () => cancel(false),
    clear: () => cancel(true),
  }
  if (adapter.getHistory) {
    const getHistory = adapter.getHistory.bind(adapter)
    chat.getHistory = (historyOptions = {}) => {
      const conversationId = historyOptions.conversationId ?? options.conversationId
      return getHistory(
        conversationId === undefined ? historyOptions : { ...historyOptions, conversationId },
      )
    }
  }
  return chat
}

/** 将一个流式 chunk 应用到 assistant 消息上 */
function applyChunk(chunk: ResponseChunk, assistant: Message): void {
  switch (chunk.type) {
    case 'text':
      // 收到正文内容时，标记思考结束并计算耗时
      if (assistant.thinking?.active) {
        const duration =
          assistant.thinking.startTime !== undefined
            ? Date.now() - assistant.thinking.startTime.getTime()
            : undefined
        assistant.thinking = {
          ...assistant.thinking,
          active: false,
          ...(duration !== undefined && { duration }),
        }
      }
      assistant.content += chunk.content
      break
    case 'thinking': {
      // 维护顶层 thinking 字段
      if (!assistant.thinking) {
        assistant.thinking = { content: '', active: true, startTime: new Date() }
      }
      assistant.thinking = {
        ...assistant.thinking,
        content: assistant.thinking.content + chunk.content,
      }
      // 兼容：同步写入 metadata.thinking
      const thinking = Array.isArray(assistant.metadata?.thinking)
        ? assistant.metadata.thinking
        : []
      assistant.metadata = { ...assistant.metadata, thinking: [...thinking, chunk.content] }
      break
    }
    case 'tool_call':
    case 'tool_result': {
      // 收到工具调用时，也标记思考结束
      if (assistant.thinking?.active) {
        const duration =
          assistant.thinking.startTime !== undefined
            ? Date.now() - assistant.thinking.startTime.getTime()
            : undefined
        assistant.thinking = {
          ...assistant.thinking,
          active: false,
          ...(duration !== undefined && { duration }),
        }
      }
      const toolCalls = Array.isArray(assistant.metadata?.toolCalls)
        ? [...assistant.metadata.toolCalls]
        : []
      if (chunk.type === 'tool_call' && !chunk.toolCall) {
        toolCalls.push({ content: chunk.content, metadata: chunk.metadata })
      } else {
        const id = chunk.type === 'tool_result' ? chunk.toolCallId : chunk.toolCall!.id
        const index = toolCalls.findIndex((call) => call.id === id)
        const existing = toolCalls[index]
        const call = existing?.id === undefined ? { id, arguments: '' } : { ...existing }
        if (chunk.type === 'tool_result') {
          if (chunk.error !== undefined) {
            delete call.result
            call.error = chunk.error
          } else {
            delete call.error
            call.result = chunk.result
          }
          if (chunk.duration !== undefined) call.duration = chunk.duration
        } else if (chunk.toolCall) {
          const { name, argumentsDelta } = chunk.toolCall
          if (name !== undefined) call.name = name
          if (argumentsDelta !== undefined) call.arguments += argumentsDelta
          if (chunk.metadata) call.metadata = { ...call.metadata, ...chunk.metadata }
        }
        toolCalls[index === -1 ? toolCalls.length : index] = call
      }
      assistant.metadata = { ...assistant.metadata, toolCalls }
      break
    }
  }
}
