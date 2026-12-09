# 使用指南

`useChat` 负责对话状态。适配器把你的后端协议转成 `StreamChunk`，组件使用同一套消息和输入接口。

## 实现 ChatAdapter

以下示例假设 `POST /api/chat` 返回 UTF-8 纯文本流。如果后端使用 SSE 或 NDJSON，在适配器里按协议分帧和解析，再产出对应的 chunk。

```ts
import type { ChatAdapter } from '@ai-chat/core'

export const adapter: ChatAdapter = {
  async *sendMessage({ messages, conversationId, model, temperature, maxTokens, signal }) {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, conversationId, model, temperature, maxTokens }),
      signal: signal ?? null,
    })

    if (!response.ok || !response.body) {
      yield {
        type: 'error',
        content: `聊天请求失败（HTTP ${response.status}）`,
        code: response.status,
        retryable: response.status === 429 || response.status >= 500,
      }
      return
    }

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) yield { type: 'text', content: value }
      }
    } finally {
      await reader.cancel().catch(() => {})
      reader.releaseLock()
    }

    yield { type: 'done', finishReason: 'stop' }
  },
}
```

将 `signal` 传到底层请求后，`useChat.abort()` 可以中断网络读取。需要通知后端取消任务时，可实现 `adapter.abort(requestId)`。

| Chunk       | useChat 的处理                                           |
| ----------- | -------------------------------------------------------- |
| `text`      | 把文本增量追加到助手消息                                 |
| `thinking`  | 记录到 `message.metadata.thinking`                       |
| `tool_call` | 按调用 ID 累积参数到 `message.metadata.toolCalls`        |
| `error`     | 记录到 `error`，调用 `onError`                           |
| `done`      | 结束对话，向 `onFinish` 传递可选的结束原因、用量和元数据 |

更多字段、历史查询和取消行为见 [ChatAdapter 接口说明](/guide/adapter)。

## 绑定对话状态

```vue
<script setup lang="ts">
import { onUnmounted } from 'vue'
import { useChat } from '@ai-chat/core'
import {
  ChatWindow,
  MessageList,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@ai-chat/vue'
import { adapter } from './adapter'
import '@ai-chat/vue/style.css'

const { messages, isStreaming, error, send, abort } = useChat(adapter, {
  conversationId: 'support-session',
  maxHistory: 20,
})

onUnmounted(abort)
</script>

<template>
  <ChatWindow height="480px">
    <MessageList :messages="messages" style="max-height: 100%; overflow-y: auto" />
    <template #footer>
      <p v-if="error" role="alert">{{ error.message }}</p>
      <PromptInput :status="isStreaming ? 'streaming' : 'ready'" @send="send" @abort="abort">
        <PromptInputTextarea placeholder="输入消息…" />
        <PromptInputSubmit />
      </PromptInput>
    </template>
  </ChatWindow>
</template>
```

`maxHistory` 只影响本次发送给 adapter 的上下文条数。每个对话可以建立自己的 `useChat` 实例。需要在组件树中共享实例时，在上层组件调用 `provideChat(chat)`，后代组件通过 `useChatContext()` 读取。

助手回复需要富文本时，在 [MessageList](/guide/components#messagelist) 的默认插槽中组合 [MessageBubble](/guide/components#messagebubble) 和 [MarkdownRenderer](/components/markdown-renderer)。
