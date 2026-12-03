# AGENTS.md

## 项目概览

AI Chatslate 是基于 Vue 3 和 TypeScript strict 的后端无关 AI 聊天组件库，使用 pnpm monorepo 管理。工具链版本以根目录和各包的 `package.json` 为准。

**仓库地址**：https://github.com/qiu-youyou/ai-chat-slate

**当前阶段**：Phase 1 开发中，包含 `core`、`vue`、`markdown` 和文档站。Phase 2（多模态、Agent）和 Phase 3（商业化）的目录在相应阶段启动后创建。

## 包边界

| 包                  | 职责                                                         | 依赖                                            | 构建 external                            |
| ------------------- | ------------------------------------------------------------ | ----------------------------------------------- | ---------------------------------------- |
| `@aichatslate/core`     | `useChat`、流式处理、`ChatAdapter` 接口和 mock adapter       | `vue`（peer）                                   | `vue`                                    |
| `@aichatslate/vue`      | 聊天组件，组件文件平铺于 `src/`                              | `vue`、`@aichatslate/core`（peer）                  | `vue`、`@aichatslate/core`                   |
| `@aichatslate/markdown` | Markdown 渲染和代码高亮                                      | `vue`（peer）；`markdown-it`、`shiki`（运行时） | `vue`、`markdown-it`、`shiki` 及其子路径 |
| `@aichatslate/docs`     | VitePress 文档站，中文指南在 `guide/`，playground 在 `demo/` | 三个库包（workspace devDependency）             | 私有包，不发布                           |

- `<ChatWindow>` 等组件通过 `useChat` 调用 `ChatAdapter`。`core` 仅使用 Vue peer 依赖，其他运行时依赖放在需要它们的包中。
- `useChat` 管理组件级状态，组件树内通过 `provideChat` / `useChatContext` 共享。样式统一使用 scoped CSS 和 `--ai-chat-*` 变量，每次引用变量都写 fallback。
- 文档站通过 [VitePress 配置](packages/docs/.vitepress/config.ts) 的 alias 直连各包 `src/`，修改源码后 playground 可直接热更新。发布后的消费者通过各包的 `exports` 使用 `dist/`。

## 聊天行为约定

公开类型从 `@aichatslate/core` 导入，定义见 [核心类型](packages/core/src/types/index.ts)。修改下列行为前，先查看 [useChat 测试](packages/core/src/__tests__/useChat.test.ts) 和 [InputArea 测试](packages/vue/src/__tests__/InputArea.test.ts)。

- adapter 通过 `sendMessage` 返回流式 chunk，并将 `signal` 透传给底层请求。`useChat` 生成 `requestId`，供可选的 `adapter.abort` 使用。adapter 示例不得包含真实凭证。
- 多模态附件存入 `Message.attachments`，`content` 保持为文本。
- 收到首个 chunk 时才插入 assistant 消息。首个 chunk 到达前中止，不留空消息。
- `thinking` 和 `tool_call` chunk 分别累积到 `message.metadata.thinking`（`string[]`）和 `message.metadata.toolCalls`。
- `maxHistory` 只裁剪发给 adapter 的上下文，本地消息完整保留。
- 用户主动 `abort()` 不写入 `error`。流式期间忽略重复的 `send`。
- `InputArea` 在 `isComposing` 期间按 Enter 不发送消息。


- TypeScript 启用 `strict` 和 `verbatimModuleSyntax`，类型使用 `import type`。
- Vue 组件使用 `<script setup lang="ts">`，props 用 `defineProps<T>()`，有默认值时配合 `withDefaults`，emits 用 `defineEmits<{ 事件: [参数] }>()`。
- 组件文件使用 PascalCase，composable 使用 `useXxx`，CSS 类使用 BEM，例如 `ai-bubble__avatar` 和 `ai-bubble--user`。
- 新增库包沿用现有的 `tsconfig.json`、`tsconfig.build.json`、`vite.config.ts`、`vitest.config.ts`。各包 TS 配置继承 `tsconfig.base.json`，声明文件构建排除测试。
- 库包保留 `"sideEffects": false` 和 `exports` 的 `types`、`import`、`require` 入口。`dist/` 不提交。
- 三个库包独立发布到 npm，通过 [Changesets `fixed` 分组](.changeset/config.json) 同步升版。对外行为变更需配 changeset。
- Git 提交信息遵循 Conventional Commits，不添加 Co-Authored-By 行（遵循项目 CLAUDE.md 规范）。

## Git 工作流规范

1. **创建分支**。从远端仓库的最新默认分支创建工作分支。每个功能或独立变更使用一个分支，按用途命名为 `feature/xxx`、`fix/xxx`、`docs/xxx` 或 `refactor/xxx`，通过 PR 合入默认分支。[GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
2. **提交代码**。开发和验证完成后，只提交本次任务相关改动，按 Conventional Commits 编写提交信息，使用模块名作为 scope，中文 subject 不超过 50 字，正文说明改动原因。
3. **推送并创建 PR**。提交后推送当前分支到 GitHub，创建以仓库默认分支为目标的 PR。同一分支已有对应 PR 时，更新该 PR。PR 描述遵循仓库模板（如有），说明要解决的问题、主要改动、实际执行的验证及结果，以及尚未覆盖的验收项（如有）。若存在相关 Issue，在描述中关联：完整解决时使用 `Closes #编号` 或 `Fixes #编号`，部分完成或仅相关时引用 `#编号` 并说明关系。跨仓库引用使用 `owner/repo#编号`。[GitHub Issue 关联规则](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue)
4. **评审、合并和清理**。在同一分支处理评审反馈并推送更新。满足仓库要求的评审和状态检查后合并 PR，合并后立即删除已合并的分支。

## 常用命令

| 用途                       | 命令                                        |
| -------------------------- | ------------------------------------------- |
| 安装依赖、启动文档站       | `pnpm install`、`pnpm dev`                  |
| 测试、构建、类型检查       | `pnpm test`、`pnpm build`、`pnpm typecheck` |
| 检查和格式化               | `pnpm lint`、`pnpm format`                  |
| 创建 changeset、构建并发布 | `pnpm changeset`、`pnpm release`            |

单包命令使用 `pnpm --filter @aichatslate/core test` 等形式。

## 测试约定

- 使用 Vitest，测试文件放在各包的 `src/__tests__/*.test.ts`。`core` 用 Node 环境，`vue` 和 `markdown` 用 jsdom。
- 组件测试使用 `@vue/test-utils` 的 `mount`，优先断言 `ai-*` class，避免依赖快照。
- 流式响应和 Shiki 高亮等异步结果使用 `vi.waitFor()` 等待。时序通过 mock adapter 的 `delay` / `chunkSize` 控制，避免固定 sleep。
- 涉及 `scrollTop` / `scrollTo` 的代码使用 try/catch 兼容 jsdom 的滚动限制。
- 新增功能必须带测试，交付前通过 `pnpm test`、`pnpm build` 和 `pnpm typecheck`。
