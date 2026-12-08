<script setup lang="ts">
import { onUnmounted } from 'vue'
import { createMockAdapter, useChat } from '@aichatslate/core'

const adapter = createMockAdapter({
  reply: 'useChat 把文本增量拼接到助手消息，并在流结束后更新 isStreaming。',
  chunkSize: 2,
  delay: 45,
})
const { messages, isStreaming, error, send, abort, clear } = useChat(adapter)

onUnmounted(abort)
</script>

# useChat

`useChat(adapter, options?)` 返回一个独立的对话实例，负责维护消息、流式状态、错误和取消操作。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <div class="demo-actions">
      <Button :disabled="isStreaming" @click="send('useChat 如何处理流式回复？')">发送示例消息</Button>
      <Button variant="secondary" :disabled="!isStreaming" @click="abort">停止</Button>
      <Button variant="secondary" :disabled="!messages.length" @click="clear">清空</Button>
    </div>
    <p role="status">{{ isStreaming ? '正在接收回复' : '可以发送消息' }}</p>
    <MessageList v-if="messages.length" :messages="messages" />
    <p v-if="error" role="alert">{{ error.message }}</p>
  </div>
</DemoContainer>

```ts
import { onUnmounted } from 'vue'
import { createMockAdapter, useChat } from '@aichatslate/core'

const { messages, isStreaming, error, send, abort, clear } = useChat(createMockAdapter(), {
  maxHistory: 20,
})

onUnmounted(abort)
```

## 参数

| 参数      | 类型          | 说明                       |
| --------- | ------------- | -------------------------- |
| `adapter` | `ChatAdapter` | 将后端响应转换为流式 chunk |
| `options` | `ChatOptions` | 对话配置，可省略           |

### ChatOptions

| 字段              | 类型                             | 说明                                                             |
| ----------------- | -------------------------------- | ---------------------------------------------------------------- |
| `initialMessages` | `Message[]`                      | 初始化时加载到本地的消息                                         |
| `maxHistory`      | `number`                         | 传给适配器的上下文条数上限，本地消息完整保留                     |
| `conversationId`  | `string`                         | 传给适配器的会话 ID，也用作历史查询默认值                        |
| `model`           | `string`                         | 传给适配器的模型标识                                             |
| `temperature`     | `number`                         | 传给适配器的采样温度                                             |
| `maxTokens`       | `number`                         | 传给适配器的 token 数上限                                        |
| `onResponse`      | `(chunk: ResponseChunk) => void` | 助手消息应用文本、思考、工具调用或工具结果后触发                 |
| `onError`         | `(error: ChatError) => void`     | 请求或流式处理失败时触发                                         |
| `onFinish`        | `(info: FinishInfo) => void`     | 收到 `done` 或流自然结束时触发，提供可选的结束原因、用量和元数据 |

## 返回值

| 字段          | 类型                                                             | 说明                                                   |
| ------------- | ---------------------------------------------------------------- | ------------------------------------------------------ |
| `messages`    | `Ref<Message[]>`                                                 | 本地消息列表                                           |
| `isStreaming` | `Ref<boolean>`                                                   | 当前是否有一轮响应进行中                               |
| `error`       | `Ref<ChatError \| null>`                                         | 当前对话错误                                           |
| `send`        | `(content: string, attachments?: Attachment[]) => Promise<void>` | 发送消息并等待整轮流式响应，流式期间忽略重复调用       |
| `abort`       | `() => void`                                                     | 中止当前流，保留已接收的内容                           |
| `clear`       | `() => void`                                                     | 中止当前流并清空消息和错误                             |
| `getHistory`  | `(options?: HistoryOptions) => Promise<Message[]>`               | 适配器实现历史查询时可用，返回结果由调用方决定如何加载 |

收到首个增量后才插入助手消息。主动取消保留当时收到的内容，并立即恢复发送。错误和取消均跳过 `onFinish`。
