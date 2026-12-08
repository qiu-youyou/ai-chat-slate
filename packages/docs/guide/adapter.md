# 对接后端（ChatAdapter）

`ChatAdapter` 是组件与 AI 后端之间唯一的接缝。UI 组件通过 `useChat` 驱动 adapter，adapter 只负责一件事：把后端响应转成 `AsyncGenerator<StreamChunk>` 流。

## 接口定义

```ts
import type { HistoryOptions, Message, SendMessageOptions, StreamChunk } from '@aichatslate/core'

interface ChatAdapter {
  sendMessage(options: SendMessageOptions): AsyncGenerator<StreamChunk>
  abort?(requestId: string): void | Promise<void>
  getHistory?(options: HistoryOptions): Promise<Message[]>
}
```

`StreamChunk` 的 `type` 区分内容类别，UI 各取所需：

| type          | 含义                                              |
| ------------- | ------------------------------------------------- |
| `text`        | 普通文本增量（拼接到助手消息）                    |
| `tool_call`   | 工具调用事件（写入 `message.metadata.toolCalls`） |
| `tool_result` | 工具执行结果或错误（按调用 ID 更新同一项）        |
| `thinking`    | 思维链内容（写入 `message.metadata.thinking`）    |
| `error`       | 流内错误（写入 `chat.error`）                     |
| `done`        | 流结束标记                                        |

`onResponse` 在助手消息更新后收到 `text`、`thinking`、`tool_call` 和 `tool_result`。错误交给 `onError`，回调可读取 `error.code`、`error.retryable` 和 `error.metadata`。

直接消费 `StreamChunk` 时，可以先依据 `type` 缩小范围，再读取对应字段。

适配器可随 `done` 返回 `finishReason`、`usage` 和 `metadata`。显式结束和 generator 自然结束都会触发 `onFinish`，自然结束时回调收到空对象。错误和用户取消会跳过 `onFinish`。

流式工具调用使用 `toolCall.id` 标识同一次调用，通常在首个片段提供 `toolCall.name`。`useChat` 按调用 ID 拼接 `argumentsDelta`，将累积的 JSON 文本存入 `message.metadata.toolCalls`。流式期间和中止后，参数可能仍是部分 JSON。旧格式的 `{ type: 'tool_call', content, metadata }` 会继续逐条追加。

工具结束时发送 `tool_result`，用同一个 ID 关联调用。成功写入 `result`，包括 `null`、`false` 和 `0`。失败写入 `error`，其余工具与回复可继续流式输出。可随结果附上毫秒耗时 `duration`。结果先到时创建该 ID 的记录，参数片段随后补入。

```ts
yield { type: 'tool_call', toolCall: { id: 'search-1', name: 'search', argumentsDelta: '{"q":' } }
yield { type: 'tool_call', toolCall: { id: 'search-1', argumentsDelta: '"Vue"}' } }
yield { type: 'tool_result', toolCallId: 'search-1', result: { count: 0 }, duration: 42 }
yield { type: 'tool_result', toolCallId: 'search-2', error: '检索超时' }
```

## 对接自定义后端

以自建 `/api/chat` 为例：

```ts
import type { ChatAdapter, SendMessageOptions, StreamChunk } from '@aichatslate/core'

const myAdapter: ChatAdapter = {
  async *sendMessage({
    messages,
    signal,
    conversationId,
    model,
    temperature,
    maxTokens,
  }: SendMessageOptions): AsyncGenerator<StreamChunk> {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, conversationId, model, temperature, maxTokens }),
      signal: signal ?? null,
    })
    if (!res.ok) {
      yield {
        type: 'error',
        content: `请求失败：${res.status}`,
        code: res.status,
        retryable: res.status === 429 || res.status >= 500,
      }
      return
    }

    const reader = res.body!.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value, { stream: true })
      if (text) yield { type: 'text', content: text }
    }

    yield { type: 'done' }
  },
}
```

## 中止请求

`useChat` 的 `abort()` 会同时做三件事：

1. 触发传给 adapter 的 `AbortSignal`（fetch 会自动断开连接）
2. 尽力关闭流（调用 generator 的 `return()`）
3. 若 adapter 实现了 `abort(requestId)`，也会被调用

因此 **adapter 应把 `signal` 透传给底层请求**，这是响应中止的最可靠方式。

本地会话立即结束流式状态，可以继续发送。已收到的内容会保留，旧请求迟到的内容和错误会被忽略。远端取消可以异步执行，适配器仍负责结束底层请求。

## 模型参数与历史会话

`useChat(adapter, options)` 把 `model`、`temperature`、`maxTokens` 和 `conversationId` 透传给 `adapter.sendMessage`。

适配器实现 `getHistory` 后，可以通过 `await chat.getHistory?.({ limit: 20 })` 查询。显式传入的 `conversationId` 优先于 `useChat` 的会话配置。两处都省略时，由适配器使用已绑定的默认会话。需要会话 ID 的适配器应在无法确定会话时抛出错误。历史查询返回消息数组，调用方可决定何时加载到本地消息。

## 内置 mock 适配器

开发与演示阶段可以使用 `createMockAdapter`：

```ts
import { createMockAdapter } from '@aichatslate/core'

const adapter = createMockAdapter({
  reply: '模拟的流式回复内容',
  delay: 30, // 每 chunk 间隔（毫秒）
  chunkSize: 3, // 每 chunk 字符数
})
```

## 设计要点

- `sendMessage` 返回 `AsyncGenerator` —— 天然表达流式，不绑定任何 API 格式
- `abort` 是可选的 —— 简单 adapter 只需透传 `AbortSignal`
- `attachments` 独立于 `content` —— 多模态内容不混入字符串，组件可分别渲染
