# AGENTS.md

## 项目概览

ai-chat-ui 是一套**后端无关的 AI 聊天界面组件库**（Vue 3.5+ / TypeScript 5.x strict / Vite 6 / pnpm 9 monorepo），用于快速搭建 ChatGPT / Claude 类对话产品，先开源后商业化。

- 技术方案：Provider 抽象层——UI 组件与 AI 后端通过 `ChatAdapter` 接口解耦，用户实现 adapter 即可对接任意后端
- 当前阶段：Phase 1（MVP）= `core` + `vue` + `markdown` + 文档站；Phase 2（multimodal / agent）、Phase 3（商业化）尚未开发，相关目录**不要提前创建**
- 发布形态：所有包独立发布到 npm，统一版本号（Changesets `fixed` 分组），支持 tree-shaking

## 架构与包依赖关系

```
用户代码
  ↓
<ChatWindow> 等 UI 组件        ← 组件层（@ai-chat/vue）
  ↓
useChat() composable           ← 逻辑层（@ai-chat/core）
  ↓
ChatAdapter 接口               ← 抽象层（@ai-chat/core）
  ↓
用户自定义实现 / createMockAdapter ← 适配层
```

| 包                  | 依赖                                           | 构建产物 external             |
| ------------------- | ---------------------------------------------- | ----------------------------- |
| `@ai-chat/core`     | vue（peer）                                    | `vue`                         |
| `@ai-chat/vue`      | `@ai-chat/core`（peer）、vue（peer）           | `vue`、`@ai-chat/core`        |
| `@ai-chat/markdown` | vue（peer）；运行时依赖 `markdown-it`、`shiki` | `vue`、`markdown-it`、`shiki` |
| `@ai-chat/docs`     | 上述三个包（workspace，仅 dev）                | —（VitePress 站点，不发布）   |

关键架构约束：

- **core 不引入任何第三方运行时依赖**（vue 是唯一 peer）；新增依赖先评估是否应放到其它包
- 状态管理**不使用 Pinia**：`useChat` 返回组件级状态；组件树内共享用 `provideChat` / `useChatContext`（provide/inject）
- 样式**不使用 Tailwind**：一律 CSS Variables（`--ai-chat-*` 前缀）+ scoped style，每处都写 fallback 值
- 文档站（docs）通过 vite alias 直接引用各包 `src/` 源码，改组件源码无需先 build 即可在 playground 看到效果；发布消费走各包 `exports` 的 dist 产物

## 常用命令

```bash
pnpm install     # 安装依赖
pnpm dev         # 启动文档站点（VitePress，localhost:5173，含 playground 热更新）
pnpm build       # 构建所有包：vue-tsc 生成 .d.ts + Vite lib 模式 + 文档站
pnpm test        # 运行所有单元测试（Vitest，各包 vitest run）
pnpm typecheck   # 全量类型检查（vue-tsc --noEmit）
pnpm lint        # ESLint（flat config，eslint.config.js）
pnpm format      # Prettier --write .
pnpm changeset   # 创建变更记录；release 前执行
pnpm release     # pnpm build && changeset publish
```

单包操作：`pnpm --filter @ai-chat/core test` 等。构建命令在包内执行顺序由 pnpm 按依赖拓扑自动排序。

## 核心类型

全部从 `@ai-chat/core` 导入（`packages/core/src/types/index.ts`）：

```ts
interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  attachments?: Attachment[] // 多模态内容独立于 content，不塞进字符串
  metadata?: Record<string, unknown>
  createdAt: Date
}

interface StreamChunk {
  type: 'text' | 'tool_call' | 'thinking' | 'error' | 'done'
  content: string
  metadata?: Record<string, unknown>
}

interface ChatAdapter {
  sendMessage(options: SendMessageOptions): AsyncGenerator<StreamChunk> // 流式，不绑定 API 格式
  abort?(requestId: string): void // 可选；core 会同时通过 AbortSignal 中止
  getHistory?(options: HistoryOptions): Promise<Message[]>
}

interface SendMessageOptions {
  messages: Message[]
  requestId?: string // useChat 生成，供 adapter.abort 使用
  model?: string
  temperature?: number
  maxTokens?: number
  signal?: AbortSignal // adapter 必须透传给底层请求
}

// useChat(adapter, { initialMessages?, onError?, onResponse?, maxHistory? }) → ChatState
// ChatState = { messages, isStreaming, error, send, abort, clear }
```

`useChat` 语义约定（改动前先确认对应测试）：

- assistant 消息在收到**第一个 chunk** 时才插入列表；中止且无任何输出时不残留空消息
- `thinking` / `tool_call` chunk 分别累积到 `message.metadata.thinking`（string[]）与 `message.metadata.toolCalls`
- `maxHistory` 只裁剪**发送给 adapter 的上下文**，本地消息完整保留
- 用户主动 `abort()` 不算错误（不写 `error`）；流式中重复 `send` 被忽略
- 中文输入：`InputArea` 在 `isComposing` 期间 Enter 不发送

## 编码规范

- TypeScript strict + `verbatimModuleSyntax`：类型导入必须写 `import type`
- 组件：`<script setup lang="ts">`；props 用 `defineProps<T>()`（带默认值用 `withDefaults`）；emits 用 `defineEmits<{ 事件: [参数] }>()` 类型签名
- 命名：组件文件 PascalCase.vue；composable `useXxx`；CSS 类 BEM（`ai-bubble__avatar`、`ai-bubble--user`）
- 每个包 `package.json` 保持 `"sideEffects": false` 与三入口 `exports`（types / import / require）
- 禁止硬编码密钥；adapter 示例不得包含真实凭证
- 对外行为变更需配 changeset（`fixed` 分组统一升版）

## 目录约定

```
ai-chat-ui/
├── packages/
│   ├── core/                  # @ai-chat/core
│   │   └── src/{types,adapter,composables,utils}/
│   ├── vue/                   # @ai-chat/vue：组件平铺在 src/ 根（ChatWindow.vue 等）
│   ├── markdown/              # @ai-chat/markdown：MarkdownRenderer.vue、CodeBlock.vue、highlighter.ts
│   └── docs/                  # @ai-chat/docs（private，不发布）
│       ├── .vitepress/config.ts   # 含指向各包 src 的 alias
│       ├── guide/             # 指南文档（中文）
│       └── demo/              # playground 页面与示例组件
├── tsconfig.base.json         # 各包 tsconfig 均 extends 此文件
├── eslint.config.js           # ESLint 9 flat config
└── .changeset/                # 版本管理
```

每个库包内有四个配置文件，新增包时照此复制：`tsconfig.json`（开发/测试）、`tsconfig.build.json`（dts 产物，exclude 测试）、`vite.config.ts`（lib 构建）、`vitest.config.ts`（测试环境）。

测试文件与源码同目录：`src/__tests__/*.test.ts`。构建产物 `dist/` 一律不提交（已 gitignore）。

## 测试约定

- 框架 Vitest；测试文件放在各包 `src/__tests__/`，命名 `*.test.ts`
- 环境：`core` 用 `node`；`vue` / `markdown` 用 `jsdom`（挂载组件需要 DOM）
- 组件测试用 `@vue/test-utils` 的 `mount`；断言优先用 class 选择器（`ai-*` 前缀）而非快照
- 异步（流式、Shiki 高亮）断言用 `vi.waitFor()` 轮询，不要依赖固定 sleep
- 时间相关测试通过 mock adapter 的 `delay` / `chunkSize` 控制节奏，避免真实超时带来的抖动
- jsdom 不支持滚动，涉及 `scrollTop` / `scrollTo` 的代码必须 try/catch 防御
- 新增功能必须带测试；`pnpm test`、`pnpm build`、`pnpm typecheck` 全绿才算完成
