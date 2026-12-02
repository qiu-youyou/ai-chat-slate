# AI Chatslate

后端无关的 AI 聊天界面组件库 —— 用 Vue 3 + TypeScript 快速搭建 ChatGPT / Claude 类对话产品。

[Playground 演示](./packages/docs/demo/playground.md)（文档站内）

## 特性

- **后端无关**：UI 组件与 AI 后端通过 `ChatAdapter` 接口完全解耦，OpenAI、Claude、自建 API 都能接
- **流式体验**：`AsyncGenerator` 驱动的流式输出，打字机效果、中止控制、错误处理开箱即用
- **富文本渲染**：Markdown 渲染 + 代码块语法高亮（Shiki，纯 JS 引擎无 wasm 依赖）
- **主题定制**：全部样式基于 CSS Variables，零外部 CSS 依赖
- **组件级状态**：`useChat` composable 不依赖 Pinia，同一页面可并存多个独立对话
- **类型安全**：TypeScript strict 模式，所有包自带 `.d.ts` 声明

## 包结构

| 包名                                           | 职责                                                              | 阶段    |
| ---------------------------------------------- | ----------------------------------------------------------------- | ------- |
| [`@aichatslate/core`](./packages/core)         | ChatAdapter 接口、`useChat` composable、流式处理、mock 适配器     | MVP     |
| [`@aichatslate/vue`](./packages/vue)           | ChatWindow / MessageList / MessageBubble / InputArea / StreamText | MVP     |
| [`@aichatslate/markdown`](./packages/markdown) | MarkdownRenderer / CodeBlock（Shiki 高亮）                        | MVP     |
| `@aichatslate/multimodal`                      | 文件上传、图片预览、多模态输入                                    | Phase 2 |
| `@aichatslate/agent`                           | 工具调用展示、思维链可视化、执行步骤时间线                        | Phase 2 |

## 环境要求

- 本仓库开发与 CI 使用 Node.js 22.22.2+（22.x）、24.15.0+（24.x）或 26+
- pnpm 9.x（开发 monorepo）
- Vue 3.5+（peer dependency）

## 快速开始

### 安装

```bash
pnpm add @aichatslate/core @aichatslate/vue @aichatslate/markdown
```

引入组件样式（`@aichatslate/core` 无样式，无需引入）：

```ts
import '@aichatslate/vue/style.css'
import '@aichatslate/markdown/style.css'
```

### 使用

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
        <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
        <template v-else>{{ message.content }}</template>
      </MessageBubble>
    </MessageList>
    <template #footer>
      <InputArea :disabled="isStreaming" @send="send" @abort="abort" />
    </template>
  </ChatWindow>
</template>
```

### 对接自己的后端

只需实现 `ChatAdapter` 接口，把后端响应转成 `AsyncGenerator<StreamChunk>`：

```ts
import type { ChatAdapter, StreamChunk } from '@aichatslate/core'

const myAdapter: ChatAdapter = {
  async *sendMessage({ messages, signal }) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal, // 透传 AbortSignal，中止才会生效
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

更多细节见文档站的 [对接后端指南](./packages/docs/guide/adapter.md)。

### 主题定制

```css
:root {
  --ai-chat-bg: #fafafa;
  --ai-chat-primary: #10b981;
  --ai-chat-bubble-radius: 8px;
  --ai-chat-bubble-bg: #f1f5f9;
  --ai-chat-user-bubble-bg: #10b981;
}
```

## 开发

```bash
pnpm install    # 安装依赖
pnpm dev        # 启动文档站点（VitePress，含 playground 热更新）
pnpm build      # 构建所有包（vue-tsc 产物 d.ts + Vite 库模式产物 + 文档站）
pnpm test       # 运行所有单元测试（Vitest）
pnpm typecheck  # TypeScript 类型检查
pnpm lint       # ESLint 检查
pnpm format     # Prettier 格式化
pnpm changeset  # 创建版本变更记录（Changesets）
pnpm release    # 构建并发布到 npm
```

依赖按包隔离：`core` 不含第三方运行时依赖（仅 vue peer）；`markdown` 依赖 `markdown-it` 与 `shiki`（声明为 dependencies，构建时 external，用户安装时自动带入）。

## 架构

```
用户代码
  ↓
<ChatWindow> 等 UI 组件        ← 组件层（@aichatslate/vue）
  ↓
useChat() composable           ← 逻辑层（@aichatslate/core）
  ↓
ChatAdapter 接口               ← 抽象层（@aichatslate/core）
  ↓
用户自定义实现 / 内置 mock      ← 适配层（用户代码）
```

包依赖关系：`vue` → `core`（peer）；`markdown` → `vue`（peer）。所有包统一版本号，由 Changesets 管理（`fixed` 分组）。

## 路线图

- **Phase 1（当前）**：core + vue + markdown + VitePress 文档站
- **Phase 2**：`@aichatslate/multimodal`（文件上传、图片预览）、`@aichatslate/agent`（工具调用、思维链、步骤时间线）、LaTeX 公式（KaTeX）
- **Phase 3**：主题预设包、高级 adapter（速率限制、用量统计）等商业化探索

## License

[MIT](./LICENSE)
