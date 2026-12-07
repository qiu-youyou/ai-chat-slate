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
} from '../types'
import { generateId } from '../utils/id'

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

  let activeController: AbortController | null = null
  let activeStream: AsyncGenerator<StreamChunk> | null = null
  let activeRequestId = ''

  /** 发送一条用户消息并等待整轮流式响应完成 */
  async function send(content: string, attachments?: Attachment[]): Promise<void> {
    if (isStreaming.value) return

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

    await runConversation()
  }

  /** 中止当前流式请求：中止信号 + 尽力关闭 generator + 通知 adapter */
  function abort(): void {
    if (!activeController || activeController.signal.aborted) return
    activeController.abort()

    const stream = activeStream
    if (stream) {
      void stream.return(undefined).catch(() => {})
    }
    if (activeRequestId) {
      // 本地已发出中止信号，远端取消失败不计入对话错误
      try {
        void Promise.resolve(adapter.abort?.(activeRequestId)).catch(() => {})
      } catch {
        // 同步抛错的适配器走同样的取消策略
      }
    }
  }

  /** 清空消息与错误（若正在流式响应，先中止） */
  function clear(): void {
    if (isStreaming.value) abort()
    messages.value = []
    error.value = null
  }

  async function runConversation(): Promise<void> {
    const controller = new AbortController()
    activeController = controller
    activeRequestId = generateId('request')
    isStreaming.value = true
    error.value = null

    // assistant 消息在收到第一个 chunk 时才加入列表，避免空占位
    const assistant = reactive<Message>({
      id: generateId('assistant'),
      role: 'assistant',
      content: '',
      createdAt: new Date(),
    })
    let assistantAdded = false
    const upsertAssistant = () => {
      if (!assistantAdded) {
        messages.value.push(assistant)
        assistantAdded = true
      }
    }

    const history = options.maxHistory
      ? messages.value.slice(-options.maxHistory)
      : [...messages.value]

    let finish: FinishInfo | undefined
    try {
      const { conversationId, model, temperature, maxTokens } = options
      const stream = adapter.sendMessage({
        messages: history,
        requestId: activeRequestId,
        signal: controller.signal,
        ...(conversationId !== undefined && { conversationId }),
        ...(model !== undefined && { model }),
        ...(temperature !== undefined && { temperature }),
        ...(maxTokens !== undefined && { maxTokens }),
      })
      activeStream = stream

      let info: FinishInfo = {}
      for await (const chunk of stream) {
        if (controller.signal.aborted) break
        if (chunk.type === 'done') {
          const { finishReason, usage, metadata } = chunk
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
        applyChunk(chunk, assistant, upsertAssistant)
        options.onResponse?.(chunk)
      }
      if (!controller.signal.aborted) finish = info
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err))
      // 用户主动中止不算错误
      if (!controller.signal.aborted) {
        error.value = normalized
        options.onError?.(normalized)
      }
    } finally {
      // 中止且没有任何输出时，移除空的 assistant 占位
      if (assistantAdded && assistant.content === '' && !assistant.metadata) {
        const index = messages.value.indexOf(assistant)
        if (index !== -1) messages.value.splice(index, 1)
      }
      activeController = null
      activeStream = null
      activeRequestId = ''
      isStreaming.value = false
    }
    if (finish) options.onFinish?.(finish)
  }

  const chat: ChatState = { messages, isStreaming, error, send, abort, clear }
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
function applyChunk(chunk: ResponseChunk, assistant: Message, upsert: () => void): void {
  upsert()
  switch (chunk.type) {
    case 'text':
      assistant.content += chunk.content
      break
    case 'thinking': {
      const thinking = Array.isArray(assistant.metadata?.thinking)
        ? assistant.metadata.thinking
        : []
      assistant.metadata = { ...assistant.metadata, thinking: [...thinking, chunk.content] }
      break
    }
    case 'tool_call':
    case 'tool_result': {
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
