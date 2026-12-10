import type { Ref } from 'vue'

/** 消息角色 */
export type MessageRole = 'user' | 'assistant' | 'system'

/** 附件类型（多模态输入） */
export interface Attachment {
  type: 'image' | 'file' | 'audio'
  url: string
  name: string
  mimeType: string
  size?: number
  /** 本地稳定 ID，用于上传去重和大图导航（可选） */
  id?: string
  /** base64 数据 URL，随消息发给多模态模型（可选） */
  dataUrl?: string
}

/** 按调用 ID 累积的工具调用，参数保留为 JSON 文本 */
export interface ToolCall {
  id: string
  name?: string
  arguments: string
  metadata?: Record<string, unknown>
  result?: unknown
  error?: string
  duration?: number
}

/** 无调用 ID 的工具事件，沿用旧版适配器的消息结构 */
export interface LegacyToolCall {
  id?: never
  content: string
  metadata?: Record<string, unknown>
}

/** 结构化思维链的单个步骤（RAG / Agent 场景服务端组装） */
export interface ThinkingStep {
  id: string
  label: string
  status: 'pending' | 'active' | 'complete' | 'error'
  content?: string
  error?: string
  duration?: number
}

/** 思考型模型的推理过程信息 */
export interface ThinkingInfo {
  content: string
  /** 思考是否仍在进行：流式期间由 useChat 维护，首个非 thinking 内容帧到达即置 false */
  active?: boolean
  /** 思考耗时（毫秒） */
  duration?: number
  startTime?: Date
  /** 结构化多步骤思维链（可选渐进增强） */
  steps?: ThinkingStep[]
}

/** A/B 对比回复的单侧内容 */
export interface ComparisonItem {
  label?: string
  content: string
  metadata?: Record<string, unknown>
}

export interface MessageMetadata extends Record<string, unknown> {
  thinking?: string[]
  toolCalls?: Array<ToolCall | LegacyToolCall>
}

/** 对话消息 */
export interface Message {
  id: string
  role: MessageRole
  content: string
  /** 思考型模型的推理过程（流式期间由 useChat 维护） */
  thinking?: ThinkingInfo
  attachments?: Attachment[]
  /** A/B 对比回复载荷（服务端在两个候选中给出） */
  comparison?: { left: ComparisonItem; right: ComparisonItem; label?: string }
  metadata?: MessageMetadata
  createdAt: Date
}

export type ToolCallChunk = { type: 'tool_call'; metadata?: Record<string, unknown> } & (
  | {
      toolCall: {
        id: string
        /** 通常随首个片段提供 */
        name?: string
        argumentsDelta?: string
      }
      content?: string
    }
  | { toolCall?: never; content: string }
)

export type ToolResultChunk = {
  type: 'tool_result'
  toolCallId: string
  content?: never
  /** 执行耗时（毫秒） */
  duration?: number
} & ({ result: unknown; error?: never } | { error: string; result?: never })

/** 会更新助手消息并传给 onResponse 的事件 */
export type ResponseChunk =
  | { type: 'text'; content: string; metadata?: Record<string, unknown> }
  | { type: 'thinking'; content: string; metadata?: Record<string, unknown> }
  | ToolCallChunk
  | ToolResultChunk

export interface ErrorChunk {
  type: 'error'
  content: string
  code?: string | number
  retryable?: boolean
  metadata?: Record<string, unknown>
}

export type ChatError = Error & Pick<ErrorChunk, 'code' | 'retryable' | 'metadata'>

export interface TokenUsage {
  inputTokens?: number
  outputTokens?: number
  totalTokens?: number
}

/** 后端提供的结束信息，generator 自然结束时各字段都可省略 */
export interface FinishInfo {
  finishReason?: string
  usage?: TokenUsage
  metadata?: Record<string, unknown>
}

export interface DoneChunk extends FinishInfo {
  type: 'done'
  /** 兼容旧版适配器传入的 content */
  content?: string
}

export type StreamChunk = ResponseChunk | ErrorChunk | DoneChunk
export type StreamChunkType = StreamChunk['type']

/** 发送消息的选项 */
export interface SendMessageOptions {
  messages: Message[]
  /** 本次请求的标识，由 useChat 生成，可用于 adapter.abort */
  requestId?: string
  /** 可选的后端会话标识 */
  conversationId?: string
  model?: string
  temperature?: number
  maxTokens?: number
  signal?: AbortSignal
}

/** 拉取历史会话的选项 */
export interface HistoryOptions {
  /** 省略时使用适配器已绑定的默认会话 */
  conversationId?: string
  limit?: number
}

/**
 * 聊天后端适配器接口 —— 组件与 AI 后端解耦的核心抽象。
 *
 * 实现方只需提供 `sendMessage`（返回 AsyncGenerator），即可对接
 * OpenAI / Claude / 自建 API 等任意后端。
 */
export interface ChatAdapter {
  sendMessage(options: SendMessageOptions): AsyncGenerator<StreamChunk>
  /** 可选：中止指定请求（简单 adapter 可不实现，core 会同时通过 AbortSignal 中止） */
  abort?(requestId: string): void | Promise<void>
  /** 可选：拉取历史会话 */
  getHistory?(options: HistoryOptions): Promise<Message[]>
}

/** useChat 的配置项 */
export interface ChatOptions extends Pick<
  SendMessageOptions,
  'conversationId' | 'model' | 'temperature' | 'maxTokens'
> {
  initialMessages?: Message[]
  onError?: (error: ChatError) => void
  onResponse?: (chunk: ResponseChunk) => void
  /** 收到 done 或流自然结束时调用 */
  onFinish?: (info: FinishInfo) => void
  /** 发送给 adapter 的历史消息条数上限（本地完整保留，仅裁剪发送上下文） */
  maxHistory?: number
}

/** useChat 返回的状态与操作 */
export interface ChatState {
  messages: Ref<Message[]>
  isStreaming: Ref<boolean>
  error: Ref<ChatError | null>
  /** 等待当前请求完成或在本地取消 */
  send: (content: string, attachments?: Attachment[]) => Promise<void>
  /** 立即结束本地流式状态，并尽力取消适配器请求 */
  abort: () => void
  clear: () => void
  /** 适配器支持历史查询时可用，默认使用 ChatOptions.conversationId */
  getHistory?: (options?: HistoryOptions) => Promise<Message[]>
}
