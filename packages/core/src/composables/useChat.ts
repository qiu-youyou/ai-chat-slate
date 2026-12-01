import { reactive, ref } from 'vue'
import type {
  Attachment,
  ChatAdapter,
  ChatOptions,
  ChatState,
  Message,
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
  const error = ref<Error | null>(null)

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
    if (!activeController) return
    activeController.abort()

    const stream = activeStream
    if (stream) {
      void stream.return(undefined as never).catch(() => {})
    }
    if (activeRequestId) {
      adapter.abort?.(activeRequestId)
    }
  }

  /** 清空消息与错误（若正在流式响应，先中止） */
  function clear(): void {
    if (isStreaming.value) abort()
    messages.value = []
    error.value = null
  }

  async function runConversation(): Promise<void> {
    isStreaming.value = true
    error.value = null
    activeController = new AbortController()
    activeRequestId = generateId('request')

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

    try {
      const stream = adapter.sendMessage({
        messages: history,
        requestId: activeRequestId,
        signal: activeController.signal,
      })
      activeStream = stream

      for await (const chunk of stream) {
        if (chunk.type === 'done') break
        if (chunk.type === 'error') {
          throw new Error(chunk.content || 'AI 服务返回错误')
        }
        applyChunk(chunk, assistant, upsertAssistant)
        options.onResponse?.(chunk)
      }
    } catch (err) {
      const normalized = err instanceof Error ? err : new Error(String(err))
      // 用户主动中止不算错误
      if (!activeController.signal.aborted) {
        error.value = normalized
        options.onError?.(normalized)
      }
    } finally {
      // 中止且没有任何输出时，移除空的 assistant 占位
      if (assistantAdded && assistant.content === '' && !assistant.metadata) {
        const index = messages.value.indexOf(assistant)
        if (index !== -1) messages.value.splice(index, 1)
      }
      isStreaming.value = false
      activeController = null
      activeStream = null
      activeRequestId = ''
    }
  }

  return { messages, isStreaming, error, send, abort, clear }
}

/** 将一个流式 chunk 应用到 assistant 消息上 */
function applyChunk(chunk: StreamChunk, assistant: Message, upsert: () => void): void {
  switch (chunk.type) {
    case 'text': {
      upsert()
      assistant.content += chunk.content
      break
    }
    case 'thinking': {
      upsert()
      const thinking = Array.isArray(assistant.metadata?.thinking)
        ? (assistant.metadata.thinking as string[])
        : []
      assistant.metadata = { ...assistant.metadata, thinking: [...thinking, chunk.content] }
      break
    }
    case 'tool_call': {
      upsert()
      const toolCalls = Array.isArray(assistant.metadata?.toolCalls)
        ? (assistant.metadata.toolCalls as Array<{ content: string; metadata?: unknown }>)
        : []
      assistant.metadata = {
        ...assistant.metadata,
        toolCalls: [...toolCalls, { content: chunk.content, metadata: chunk.metadata }],
      }
      break
    }
    default:
      break
  }
}
