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
}

/** 对话消息 */
export interface Message {
  id: string
  role: MessageRole
  content: string
  attachments?: Attachment[]
  metadata?: Record<string, unknown>
  createdAt: Date
}

/** 流式输出块的类型 */
export type StreamChunkType = 'text' | 'tool_call' | 'thinking' | 'error' | 'done'

/**
 * 流式输出块。
 *
 * - `text`：普通文本增量
 * - `tool_call`：Agent 工具调用事件
 * - `thinking`：思维链内容
 * - `error`：流式过程中的错误信息
 * - `done`：流结束标记
 */
export interface StreamChunk {
  type: StreamChunkType
  content: string
  metadata?: Record<string, unknown>
}

/** 发送消息的选项 */
export interface SendMessageOptions {
  messages: Message[]
  /** 本次请求的标识，由 useChat 生成，可用于 adapter.abort */
  requestId?: string
  model?: string
  temperature?: number
  maxTokens?: number
  signal?: AbortSignal
}

/** 拉取历史会话的选项 */
export interface HistoryOptions {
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
  abort?(requestId: string): void
  /** 可选：拉取历史会话 */
  getHistory?(options: HistoryOptions): Promise<Message[]>
}

/** useChat 的配置项 */
export interface ChatOptions {
  initialMessages?: Message[]
  onError?: (error: Error) => void
  onResponse?: (chunk: StreamChunk) => void
  /** 发送给 adapter 的历史消息条数上限（本地完整保留，仅裁剪发送上下文） */
  maxHistory?: number
}

/** useChat 返回的状态与操作 */
export interface ChatState {
  messages: Ref<Message[]>
  isStreaming: Ref<boolean>
  error: Ref<Error | null>
  send: (content: string, attachments?: Attachment[]) => Promise<void>
  abort: () => void
  clear: () => void
}
