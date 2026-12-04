# AI Chatslate

后端无关的 AI 聊天界面组件库，用 Vue 3 + TypeScript 快速搭建对话产品。

## 特性

- **Provider 抽象**：通过 `ChatAdapter` 接口对接任何 AI 后端（OpenAI / Claude / 自建 API）
- **流式输出**：基于 `AsyncGenerator` 的流式文本渲染，打字机效果、中止控制开箱即用
- **Markdown 渲染**：内置 Shiki 代码高亮，纯 JS 无 wasm 依赖
- **CSS 主题**：全部样式基于 CSS Variables，零框架依赖
- **组件级状态**：`useChat` 不依赖 Pinia，同页面支持多个独立对话
- **TypeScript**：strict 模式，完整类型声明

## 安装

```bash
pnpm add @aichatslate/core @aichatslate/vue @aichatslate/markdown
```

样式引入：

```ts
import '@aichatslate/vue/style.css'
import '@aichatslate/markdown/style.css'
```

## 使用

```vue
<script setup>
import { useChat, createMockAdapter } from '@aichatslate/core'
import { ChatWindow, MessageList, MessageBubble, InputArea } from '@aichatslate/vue'
import { MarkdownRenderer } from '@aichatslate/markdown'

const adapter = createMockAdapter()
const { messages, isStreaming, send, abort } = useChat(adapter)
</script>

<template>
  <ChatWindow>
    <MessageList :messages="messages" v-slot="{ message }">
      <MessageBubble :message="message">
        <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
        <span v-else>{{ message.content }}</span>
      </MessageBubble>
    </MessageList>
    <template #footer>
      <InputArea :disabled="isStreaming" @send="send" @abort="abort" />
    </template>
  </ChatWindow>
</template>
```

## 自定义 Adapter

```ts
import type { ChatAdapter } from '@aichatslate/core'

const myAdapter: ChatAdapter = {
  async *sendMessage({ messages, signal }) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
      signal,
    })
    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      yield { type: 'text', content: decoder.decode(value, { stream: true }) }
    }
    yield { type: 'done', content: '' }
  },
}
```

更多见[文档站](./packages/docs/guide/adapter.md)。

## 主题定制

```css
:root {
  --ai-chat-bg: #fafafa;
  --ai-chat-primary: #10b981;
  --ai-chat-bubble-bg: #f1f5f9;
  --ai-chat-user-bubble-bg: #10b981;
}
```

## 包结构

| 包                        | 说明                                 | 状态 |
| ------------------------- | ------------------------------------ | ---- |
| `@aichatslate/core`       | ChatAdapter + useChat + 流式处理     | MVP  |
| `@aichatslate/vue`        | ChatWindow / MessageList / InputArea | MVP  |
| `@aichatslate/markdown`   | Markdown 渲染 + Shiki 高亮           | MVP  |
| `@aichatslate/multimodal` | 文件上传、图片预览（Phase 2）        | 规划 |
| `@aichatslate/agent`      | 工具调用、思维链可视化（Phase 2）    | 规划 |

## 开发

```bash
pnpm install      # 安装依赖
pnpm dev          # 启动文档站
pnpm build        # 构建所有包
pnpm test         # 单元测试
pnpm typecheck    # 类型检查
pnpm lint         # ESLint 检查
```

## 技术栈

Vue 3.5+ / TypeScript 5.x / Vite 6.x / pnpm 9.x / Vitest

## License

[MIT](./LICENSE)
