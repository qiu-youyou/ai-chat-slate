# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概览

**AI Chatslate** 是后端无关的 AI 聊天组件库，Vue 3 + TypeScript strict，pnpm monorepo 管理。

工具链版本以根目录和各包的 `package.json` 为准。当前 Phase 1 包含 `core`、`vue`、`markdown` 和文档站。

## 包结构与职责

| 包                      | 职责                                                                              | 依赖                                            | 构建 external                            |
| ----------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------- |
| `@aichatslate/core`     | `useChat`、流式处理、`ChatAdapter` 接口和 mock adapter                            | `vue`（peer）                                   | `vue`                                    |
| `@aichatslate/vue`      | 聊天 UI 组件（ChatWindow / MessageList / MessageBubble / InputArea / StreamText） | `vue`、`@aichatslate/core`（peer）              | `vue`、`@aichatslate/core`               |
| `@aichatslate/markdown` | Markdown 渲染和代码高亮（Shiki）                                                  | `vue`（peer）；`markdown-it`、`shiki`（运行时） | `vue`、`markdown-it`、`shiki` 及其子路径 |
| `@aichatslate/docs`     | VitePress 文档站（guide 中文指南，demo playground）                               | 三个库包（workspace devDependency）             | 私有包，不发布                           |

**核心架构**：

- `<ChatWindow>` 等组件通过 `useChat` 调用 `ChatAdapter`
- `useChat` 管理组件级状态，组件树内通过 `provideChat` / `useChatContext` 共享
- 文档站通过 VitePress alias 直连各包 `src/`，修改源码后 playground 自动热更新
- 发布后消费者通过各包 `exports` 使用 `dist/`

## 聊天行为约定

修改下列行为前，先查看 `packages/core/src/__tests__/useChat.test.ts` 和 `packages/vue/src/__tests__/InputArea.test.ts`：

- **adapter 和 stream**：adapter 通过 `sendMessage` 返回流式 chunk，`signal` 透传给底层请求。`useChat` 生成 `requestId`，供可选的 `adapter.abort` 使用。adapter 示例不得包含真实凭证。
- **多模态附件**：存入 `Message.attachments`，`content` 保持为文本。
- **消息插入时机**：收到首个 chunk 时才插入 assistant 消息。首个 chunk 到达前中止，不留空消息。
- **thinking 和 tool_call**：分别累积到 `message.metadata.thinking`（`string[]`）和 `message.metadata.toolCalls`。
- **maxHistory**：只裁剪发给 adapter 的上下文，本地消息完整保留。
- **中止和重复 send**：用户主动 `abort()` 不写入 `error`；流式期间忽略重复的 `send`。
- **InputArea 输入法**：在 `isComposing` 期间按 Enter 不发送消息。

## 代码规范

**TypeScript**：

- 启用 `strict` 和 `verbatimModuleSyntax`
- 类型导入使用 `import type`
- 新增库包继承 `tsconfig.base.json`，各包需要 `tsconfig.json` 和 `tsconfig.build.json`
- 声明文件构建排除测试

**Vue 组件**：

- 使用 `<script setup lang="ts">`
- props 用 `defineProps<T>()`，有默认值时配合 `withDefaults`
- emits 用 `defineEmits<{ 事件: [参数] }>()`
- 组件文件使用 PascalCase，composable 使用 `useXxx`
- 样式使用 scoped CSS 和 `--ai-chat-*` 变量，每次引用变量都写 fallback
- CSS 类使用 BEM 命名，如 `ai-bubble__avatar` 和 `ai-bubble--user`

**库包配置**：

- 保留 `"sideEffects": false`
- `exports` 需要 `types`、`import`、`require` 入口
- `dist/` 不提交
- 新增库包沿用现有的 `vite.config.ts`、`vitest.config.ts`

**版本管理**：

- 三个库包独立发布到 npm
- 通过 Changesets `fixed` 分组同步升版
- 对外行为变更需配 changeset

## 测试约定

- **框架**：Vitest，测试文件放在各包 `src/__tests__/*.test.ts`
- **环境**：`core` 用 Node，`vue` 和 `markdown` 用 jsdom
- **组件测试**：使用 `@vue/test-utils` 的 `mount`，优先断言 `ai-*` class，避免依赖快照
- **异步处理**：流式响应和 Shiki 高亮等使用 `vi.waitFor()` 等待；时序通过 mock adapter 的 `delay` / `chunkSize` 控制
- **兼容性**：涉及 `scrollTop` / `scrollTo` 的代码使用 try/catch 兼容 jsdom 的滚动限制
- **新功能**：必须带测试，交付前通过 `pnpm test && pnpm build && pnpm typecheck`

## 常用命令

| 用途                               | 命令                                                      |
| ---------------------------------- | --------------------------------------------------------- |
| 安装依赖                           | `pnpm install`                                            |
| 启动文档站（含 playground 热更新） | `pnpm dev`                                                |
| 构建所有包                         | `pnpm build`                                              |
| 单包构建                           | `pnpm --filter @aichatslate/core build`                   |
| 所有单元测试                       | `pnpm test`                                               |
| 单包测试                           | `pnpm --filter @aichatslate/vue test`                     |
| 单个测试文件                       | `pnpm --filter @aichatslate/core test -- useChat.test.ts` |
| 类型检查                           | `pnpm typecheck`                                          |
| 代码检查                           | `pnpm lint`                                               |
| 代码格式化                         | `pnpm format`                                             |
| 创建 changeset                     | `pnpm changeset`                                          |
| 构建并发布                         | `pnpm release`                                            |

## Git 工作流

1. **创建分支**：从远端最新默认分支创建工作分支，按用途命名 `feature/xxx`、`fix/xxx`、`docs/xxx` 或 `refactor/xxx`
2. **核对 Issue**：开发完成后检查 GitHub Issues，核对编号、需求和验收条件
3. **提交代码**：只提交本次任务相关改动，使用 Conventional Commits，scope 为模块名（`core`、`vue`、`markdown`、`docs`），中文 subject 不超过 50 字，说明改动原因
4. **创建 PR**：推送分支到 GitHub，以默认分支为目标创建 PR；PR 描述说明问题、主要改动、验证结果和未覆盖项
5. **关联 Issue**：完整解决用 `Closes #编号` 或 `Fixes #编号`；部分完成用 `#编号` 并说明
6. **评审和合并**：处理评审反馈后合并，合并后删除已合并分支

## 重要文件

- `packages/core/src/types/index.ts`：公开类型定义
- `packages/core/src/useChat.ts`：useChat composable 核心逻辑
- `packages/core/src/__tests__/useChat.test.ts`：useChat 行为基准
- `packages/vue/src/__tests__/InputArea.test.ts`：InputArea 交互基准
- `.changeset/config.json`：Changesets 配置（fixed 分组）
- `packages/docs/.vitepress/config.ts`：VitePress 配置

## 常见任务

**新增组件**：

1. 在 `packages/vue/src/` 创建 `ComponentName.vue`（PascalCase）
2. 添加 `src/__tests__/ComponentName.test.ts`
3. 在 `packages/vue/src/index.ts` 导出
4. 文档在 `packages/docs/guide/`

**修改 useChat 逻辑**：

1. 更新 `packages/core/src/useChat.ts`
2. 确保 `packages/core/src/__tests__/useChat.test.ts` 通过
3. 检查 `packages/vue/src/__tests__/InputArea.test.ts` 是否受影响

**发布流程**：

1. 创建 changeset：`pnpm changeset`
2. 提交合并到 main
3. 运行 `pnpm release`（自动 build + publish）

## 安全与质量

- 不要提交 `dist/` 目录
- 不要在代码中硬编码敏感信息（API key、token）
- adapter 示例不得包含真实凭证
- 修改前先查看对应的测试文件，理解预期行为
- 删除代码前先标记 TODO，不要直接删除不确定的代码
