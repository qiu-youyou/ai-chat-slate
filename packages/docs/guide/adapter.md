# 对接后端（ChatAdapter）

`ChatAdapter` 是组件与 AI 后端之间唯一的接缝。UI 组件通过 `useChat` 驱动 adapter，adapter 只负责一件事：把后端响应转成 `AsyncGenerator<StreamChunk>` 流。

## 接口定义

```ts
import type { ChatAdapter, SendMessageOptions, StreamChunk } from '@aichatslate/core'

interface ChatAdapter {
  sendMessage(options: SendMessageOptions): AsyncGenerator<StreamChunk>
  abort?(requestId: string): void
  getHistory?(options: HistoryOptions): Promise<Message[]>
}
```

`StreamChunk` 的 `type` 区分内容类别，UI 各取所需：

| type        | 含义                                              |
| ----------- | ------------------------------------------------- |
| `text`      | 普通文本增量（拼接到助手消息）                    |
| `tool_call` | 工具调用事件（写入 `message.metadata.toolCalls`） |
| `thinking`  | 思维链内容（写入 `message.metadata.thinking`）    |
| `error`     | 流内错误（写入 `chat.error`）                     |
| `done`      | 流结束标记                                        |

## 对接自定义后端

以自建 `/api/chat` 为例：

```ts
import type { ChatAdapter, SendMessageOptions, StreamChunk } from '@aichatslate/core'

const myAdapter: ChatAdapter = {
  async *sendMessage({ messages, signal }: SendMessageOptions): AsyncGenerator<StreamChunk> {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal,
    })
    if (!res.ok) {
      yield { type: 'error', content: `请求失败：${res.status}` }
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

    yield { type: 'done', content: '' }
  },
}
```

## 中止请求

`useChat` 的 `abort()` 会同时做三件事：

1. 触发传给 adapter 的 `AbortSignal`（fetch 会自动断开连接）
2. 尽力关闭流（调用 generator 的 `return()`）
3. 若 adapter 实现了 `abort(requestId)`，也会被调用

因此 **adapter 应把 `signal` 透传给底层请求**，这是响应中止的最可靠方式。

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
