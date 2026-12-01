# 快速开始

## 环境要求

- Node.js >= 20
- Vue 3.5+
- 包管理器：pnpm / npm / yarn 均可

## 安装

```bash
pnpm add @aichatslate/core @aichatslate/vue @aichatslate/markdown
```

引入组件样式（`@aichatslate/core` 纯逻辑无样式，无需引入）：

```ts
import '@aichatslate/vue/style.css'
import '@aichatslate/markdown/style.css'
```

## 最小示例

```vue
<script setup>
import { useChat, createMockAdapter } from '@aichatslate/core'
import { ChatWindow, MessageList, MessageBubble, InputArea, StreamText } from '@aichatslate/vue'
import { MarkdownRenderer } from '@aichatslate/markdown'

// 开发阶段可先用内置 mock 适配器，替换为你的 adapter 即可接入真实后端
const adapter = createMockAdapter()
const { messages, isStreaming, send, abort } = useChat(adapter)
</script>

<template>
  <ChatWindow height="600px">
    <MessageList :messages="messages" v-slot="{ message }">
      <MessageBubble :message="message">
        <StreamText v-if="message.role === 'assistant'" :stream="message.content" />
        <template v-else>{{ message.content }}</template>
      </MessageBubble>
    </MessageList>
    <template #footer>
      <InputArea :disabled="isStreaming" @send="send" @abort="abort" />
    </template>
  </ChatWindow>
</template>
```

## 流式渲染 Markdown

当助手回复包含 Markdown 时，用 `MarkdownRenderer` 渲染，流式过程中同样可用：

```vue
<MessageBubble :message="message">
  <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
</MessageBubble>
```

## 主题定制

所有组件样式基于 CSS 变量，在 `:root` 覆盖即可：

```css
:root {
  --ai-chat-bg: #fafafa;
  --ai-chat-primary: #10b981;
  --ai-chat-bubble-radius: 8px;
  --ai-chat-bubble-bg: #f1f5f9;
  --ai-chat-user-bubble-bg: #10b981;
  --ai-chat-user-bubble-text-color: #ffffff;
}
```

## TypeScript

所有包自带类型声明（`dist/*.d.ts`），`Message`、`StreamChunk`、`ChatAdapter` 等核心类型均可从 `@aichatslate/core` 导入，严格模式友好。
