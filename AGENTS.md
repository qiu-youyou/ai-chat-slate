# AGENTS.md

后端无关 AI 聊天界面组件库 Monorepo，Vue 3 + TypeScript strict monorepo，pnpm 管理。

GitHub：https://github.com/qiu-youyou/ai-chat-slate

当前阶段：Phase 1（core、vue、markdown、文档站），Phase 2 和 3 按阶段创建。

## 包结构

| 包 | 职责 | 依赖 | External |
|---|---|---|---|
| `@aichatslate/core` | ChatAdapter + useChat + 流式处理 | vue peer | vue |
| `@aichatslate/vue` | ChatWindow / MessageList / InputArea | vue、core peer | vue、core |
| `@aichatslate/markdown` | Markdown 渲染 + Shiki 高亮 | vue peer；markdown-it、shiki | vue、markdown-it、shiki |
| `@aichatslate/docs` | VitePress 文档站 + playground | 三库包 | 私有，不发布 |

- `core` 仅使用 Vue peer，其他运行时依赖放在需要的包中。
- `useChat` 通过 `provide/inject` 管理组件级状态。
- 样式用 scoped CSS + `--ai-chat-*` 变量，每次引用都写 fallback。
- 文档站 alias 直连各包 `src/`，改代码后 playground 热更新。发布后消费者通过 `exports` 用 `dist/`。

## 聊天行为约定

修改前先看 useChat 和 InputArea 的测试文件。

- adapter 返回流式 chunk，signal 透传给底层请求，`useChat` 生成 `requestId`。
- 多模态附件存 `Message.attachments`，`content` 保持为文本。
- 首个 chunk 才插入 assistant 消息，首个 chunk 前中止不留空消息。
- `thinking` 和 `tool_call` chunk 分别累积到 `message.metadata.thinking` 和 `toolCalls`。
- `maxHistory` 只裁剪发给 adapter 的上下文，本地消息完整保留。
- 用户主动 `abort()` 不写 `error`，流式期间忽略重复 `send`。
- `InputArea` 在 `isComposing` 期间按 Enter 不发送。

## 编码规范

- TypeScript strict + verbatimModuleSyntax，类型用 `import type`。
- 组件用 `<script setup lang="ts">`，props 用 `defineProps<T>()`，有默认值配 `withDefaults`。
- 组件 PascalCase，composable useXxx，CSS 类 BEM（`ai-bubble__avatar`）。
- 新增库包复用现有 `tsconfig.json`、`vite.config.ts`、`vitest.config.ts`。
- 库包保留 `"sideEffects": false` 和 exports 的 `types`、`import`、`require` 入口。
- 三库包独立发布 npm，通过 Changesets `fixed` 分组同步升版。
- Conventional Commits，中文 subject 不超 50 字，body 说明改动原因。

### CSS/UI 经验

- 同一区域多个交互元素（按钮/输入框/列表项）用固定 `height` 保持高度一致，不依赖 padding 撑开
- hover 显示/隐藏元素用 `visibility: hidden/visible` 而非 `display: none/flex`，避免布局跳动
- 需兼容明暗主题的 hover 背景用中性 `rgba(128,128,128,0.15)`，不用 white/black 系 rgba
- 主题相关的颜色值（focus 背景、active 状态等）必须用 CSS Variables，不硬编码具体色值

## Git 工作流

1. 从 main 创建分支，格式 `feature/xxx`、`fix/xxx`、`docs/xxx`、`refactor/xxx`。
2. 只提交本次任务改动，Conventional Commits。
3. 推送后创建 PR，关联 Issue：完整解决用 `Closes #N`，部分用 `#N`。
4. PR 评审反馈在同分支处理，合并后立即删除分支。

## 常用命令

| 用途 | 命令 |
|---|---|
| 安装、启动 | `pnpm install`、`pnpm dev` |
| 测试、构建、检查 | `pnpm test`、`pnpm build`、`pnpm typecheck` |
| 检查、格式化 | `pnpm lint`、`pnpm format` |
| 发布 | `pnpm changeset`、`pnpm release` |

单包用 `pnpm --filter @aichatslate/core test`。

## 测试约定

- Vitest，测试文件 `src/__tests__/*.test.ts`。core 用 Node，vue 和 markdown 用 jsdom。
- 组件测试用 `@vue/test-utils` 的 `mount`，优先断言 `ai-*` class。
- 异步结果用 `vi.waitFor()` 等待，时序用 mock adapter 的 `delay` 控制。
- `scrollTop` 相关代码 try/catch 兼容 jsdom。
- 新功能必须带测试，交付前通过 `pnpm test`、`pnpm build`、`pnpm typecheck`。
