# AI Chatslate

AI Chatslate 是一套后端无关的 Vue 3 聊天组件库，通过 `ChatAdapter` 接入模型服务或自建 API。

## 已完成功能

- **流式对话** · 支持文本增量、思考内容和工具调用事件，以及请求中止、上下文裁剪、结构化错误和结束用量。适配器提供 `getHistory` 时可按会话查询历史消息。
- **聊天组件** · 提供 `ChatWindow`、`MessageList`、`MessageBubble`、`InputArea`、`StreamText` 和 `Button`，涵盖消息展示、流式文本、发送和停止操作。
- **Markdown 渲染** · 提供 `MarkdownRenderer` 和 `CodeBlock`，支持 Shiki 语法高亮和纯文本回退。
- **组件文档与 Playground** · 提供接入指南、组件 API、交互示例和模拟对话。

## 技术栈

| 用途         | 技术                               |
| ------------ | ---------------------------------- |
| 组件与类型   | Vue 3.5、TypeScript 5（strict）    |
| 工作区与构建 | pnpm Workspace、Vite 8、Changesets |
| 富文本       | markdown-it、Shiki                 |
| 文档与测试   | VitePress 1.6、Vitest 5            |

## 技术特点

- **适配器接入** · 通过 `AsyncGenerator` 把后端响应转为统一的流式事件，组件消费 `useChat` 提供的状态。
- **对话状态隔离** · 每个对话可使用独立的 `useChat` 实例，也可通过 Vue 的 `provide/inject` 在组件树中共享。
- **组件可组合** · 通过插槽调整聊天布局和消息内容，通过 `--ai-chat-*` CSS 变量定制主题。
- **按需接入** · 核心逻辑可独立使用，Markdown 渲染按需安装。三个库包均提供 ESM、CommonJS 和类型声明。

## 项目结构

```text
ai-chat-slate/
├── packages/
│   ├── core/          # 适配器接口、流式处理和对话状态
│   ├── vue/           # 聊天界面组件
│   ├── markdown/      # Markdown 渲染和代码高亮
│   └── docs/          # 指南、组件文档和 Playground
├── .changeset/        # 库包版本与变更记录
└── pnpm-workspace.yaml
```

| 工作区包                | 依赖关系                                          |
| ----------------------- | ------------------------------------------------- |
| `@aichatslate/core`     | 由宿主应用提供 Vue                                |
| `@aichatslate/vue`      | 由宿主应用提供 Vue 和 `@aichatslate/core`         |
| `@aichatslate/markdown` | 由宿主应用提供 Vue，包内依赖 markdown-it 和 Shiki |
| `@aichatslate/docs`     | 引用上述三个库包的源码，用于本地开发和演示        |

库包以 `src/index.ts` 为公开入口，测试放在 `src/__tests__/`，产物输出到 `dist/`。文档按 `guide/`、`components/` 和 `composables/` 组织。

后续计划在 `packages/` 下增加 `multimodal/` 和 `agent/`，分别承载文件上传、图片预览与 Agent 交互组件。[项目路线图](./packages/docs/guide/introduction.md#路线图)

## 快速开始

### 安装

在 Vue 3.5+ 应用中使用组件库时，先安装 `core` 和 `vue`，需要富文本时再引入 `markdown`。库包发布后可以通过 npm registry 安装。

```bash
pnpm add @aichatslate/core @aichatslate/vue
# 可选，安装 Markdown 渲染组件
pnpm add @aichatslate/markdown
```

发布前可从仓库构建并安装本地包。使用 Markdown 组件时，在应用中引入 `@aichatslate/markdown/style.css`。[从源码打包与安装](./packages/docs/guide/installation.md#从源码安装)

### 基本用法

把以下示例放入 Vue 应用的 `App.vue`。内置 mock 会分段回复，点击停止即可中止当前对话请求。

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

接入实际服务时，将 mock 换成实现了 `ChatAdapter` 的适配器。[ChatAdapter 接口](./packages/docs/guide/adapter.md) · [主题定制](./packages/docs/guide/theming.md)

## 开发

### 环境要求

- Node.js 22.22.2+（22.x）、24.15.0+（24.x）或 26 及以上
- pnpm 9.15.9，由根目录的 `package.json` 指定

### 常用命令

在仓库根目录运行。

```bash
# 安装依赖
pnpm install

# 启动文档站和 Playground
pnpm dev

# 构建三个库包和文档站
pnpm build

# 运行测试与检查
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
```

打开开发终端打印的地址，进入 `/playground` 即可使用模拟对话，无需 API Key。文档站直接引用库包源码，修改后可热更新。

## 许可证

[MIT](./LICENSE)
