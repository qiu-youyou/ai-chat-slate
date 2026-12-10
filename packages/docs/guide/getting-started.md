# 快速开始

AI Chatslate 是一套 Vue 3 聊天组件。用 `useChat` 管理消息和流式状态，用 `ChatAdapter` 把后端响应转成前端可以消费的消息增量。

## 安装

包发布后，在 Vue 项目中安装聊天核心和组件。

```bash
pnpm add @ai-chat/core @ai-chat/vue vue-i18n@^11
```

包发布前，可以在仓库中运行 `pnpm install` 和 `pnpm dev`，直接体验 [Playground](/playground)。需要把包接入另一个项目时，参照[从源码安装](/guide/installation#从源码安装)。

如果要渲染 Markdown，再安装 `@ai-chat/markdown`。各包的职责和样式入口见[安装](/guide/installation)。

## 最小示例

把下面的代码放入 Vue 项目的 `App.vue`。发送一条消息，内置 mock 会逐段返回回复。停止按钮会中止当前流。

```vue
<script setup lang="ts">
import { onUnmounted } from 'vue'
import { createMockAdapter, useChat } from '@ai-chat/core'
import {
  ChatWindow,
  MessageList,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@ai-chat/vue'
import '@ai-chat/vue/style.css'

const adapter = createMockAdapter({ reply: '你好，我正在逐段输出这条回复。' })
const { messages, isStreaming, send, abort } = useChat(adapter)

onUnmounted(abort)
</script>

<template>
  <ChatWindow height="420px">
    <MessageList :messages="messages" style="max-height: 100%; overflow-y: auto" />
    <template #footer>
      <PromptInput :status="isStreaming ? 'streaming' : 'ready'" @send="send" @abort="abort">
        <PromptInputTextarea placeholder="输入消息…" />
        <PromptInputSubmit />
      </PromptInput>
    </template>
  </ChatWindow>
</template>
```

按 `Enter` 换行，按 `Alt+Enter` 发送。Mac 也可以按 `Cmd+Enter` 发送。 [在 Playground 中体验完整对话](/playground) · [接入使用指南](/guide/usage)
