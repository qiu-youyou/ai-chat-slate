# 快速开始

AI Chatslate 是一套 Vue 3 聊天组件。用 `useChat` 管理消息和流式状态，用 `ChatAdapter` 把后端响应转成前端可以消费的消息增量。

## 安装

包发布后，在 Vue 项目中安装聊天核心和组件。

```bash
pnpm add @aichatslate/core @aichatslate/vue
```

包发布前，可以在仓库中运行 `pnpm install` 和 `pnpm dev`，直接体验 [Playground](/playground)。需要把包接入另一个项目时，参照[从源码安装](/guide/installation#从源码安装)。

如果要渲染 Markdown，再安装 `@aichatslate/markdown`。各包的职责和样式入口见[安装](/guide/installation)。

## 最小示例

把下面的代码放入 Vue 项目的 `App.vue`。发送一条消息，内置 mock 会逐段返回回复。停止按钮会中止当前流。

```vue
<script setup lang="ts">
import { onUnmounted } from 'vue'
import { createMockAdapter, useChat } from '@aichatslate/core'
import { ChatWindow, InputArea, MessageList } from '@aichatslate/vue'
import '@aichatslate/vue/style.css'

const adapter = createMockAdapter({ reply: '你好，我正在逐段输出这条回复。' })
const { messages, isStreaming, send, abort } = useChat(adapter)

onUnmounted(abort)
</script>

<template>
  <ChatWindow height="420px">
    <MessageList :messages="messages" style="max-height: 100%; overflow-y: auto" />
    <template #footer>
      <InputArea :disabled="isStreaming" @send="send" @abort="abort" />
    </template>
  </ChatWindow>
</template>
```

[在 Playground 中体验完整对话](/playground)，或按[使用指南](/guide/usage)替换 mock 并接入后端。
