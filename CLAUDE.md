# ai-chat-slate 项目规范

## 项目概览

后端无关的 AI 聊天界面组件库 Monorepo，基于 Vue 3.5+ / TypeScript 5.x / Vite 6.x / pnpm workspace。

**GitHub**: https://github.com/qiu-youyou/ai-chat-slate

**当前阶段**: Phase 1（core、vue、markdown、文档站），Phase 2 和 3 按阶段创建。

## 架构

Provider 抽象层模式：组件与 AI 后端完全解耦，通过 `ChatAdapter` 接口适配任何后端。

```
用户代码 → @ai-chat/vue (UI) → @ai-chat/core (composables) → ChatAdapter 接口 → 用户实现
```

## 包结构

| 包                  | 职责                                 | 依赖                         | External                |
| ------------------- | ------------------------------------ | ---------------------------- | ----------------------- |
| `@ai-chat/core`     | ChatAdapter + useChat + 流式处理     | vue peer                     | vue                     |
| `@ai-chat/vue`      | ChatWindow / MessageList / InputArea | vue、core peer               | vue、core               |
| `@ai-chat/markdown` | Markdown 渲染 + Shiki 高亮           | vue peer；markdown-it、shiki | vue、markdown-it、shiki |
| `@ai-chat/docs`     | VitePress 文档站 + playground        | 三库包                       | 私有，不发布            |

**设计原则：**

- `core` 仅使用 Vue peer，其他运行时依赖放在需要的包中
- `useChat` 通过 `provide/inject` 管理组件级状态
- 样式用 scoped CSS + `--ai-chat-*` 变量，每次引用都写 fallback
- 文档站 alias 直连各包 `src/`，改代码后 playground 热更新
- 发布后消费者通过 `exports` 用 `dist/`
- 包之间用 `workspace:*` 引用

## 核心类型（@ai-chat/core）

- `Message` — 消息模型（id/role/content/attachments/metadata/createdAt）
- `StreamChunk` — 流式块（type: text/tool_call/thinking/error/done）
- `ChatAdapter` — 后端适配接口（sendMessage 返回 AsyncGenerator）
- `SendMessageOptions` — 发送参数（messages/model/temperature/maxTokens/signal）
- `ChatOptions` / `ChatState` — useChat 的配置和返回值

## 编码规范

**TypeScript:**

- TypeScript strict + verbatimModuleSyntax，类型用 `import type`
- 组件用 `<script setup lang="ts">`，props 用 `defineProps<T>()`，有默认值配 `withDefaults`
- 组件 PascalCase，composable useXxx，CSS 类 BEM（`ai-bubble__avatar`）

**包配置:**

- 库包保留 `"sideEffects": false` 和 exports 的 `types`、`import`、`require` 入口
- 导出三格式：ESM (.mjs) + CJS (.cjs) + 类型声明 (.d.ts)

**运行时:**

- 依赖 Node.js 22.22.2+ / 24.15.0+ / 26.0.0+ 和 pnpm@9.15.9+
- 状态管理用 `provide/inject`，不用 Pinia
- 样式用 CSS Variables（`--ai-chat-*`），不用 Tailwind

**发布:**

- 三库包独立发布 npm，通过 Changesets `fixed` 分组同步升版

### CSS/UI 经验

- 同一区域多个交互元素（按钮/输入框/列表项）用固定 `height` 保持高度一致，不依赖 padding 撑开
- hover 显示/隐藏元素用 `visibility: hidden/visible` 而非 `display: none/flex`，避免布局跳动
- 需兼容明暗主题的 hover 背景用中性 `rgba(128,128,128,0.15)`，不用 white/black 系 rgba
- 主题相关的颜色值（focus 背景、active 状态等）必须用 CSS Variables，不硬编码具体色值

## 代码修改规范

- 不要删除你不确定是否使用的代码，先标记 TODO
- 不要重构你没有被要求重构的代码
- 不要修改你不直接相关的文件
- 每次改动只做被要求的事，不多不少
- 修改前先阅读相关文件，理解上下文

## Git 工作流

详见 `.claude/rules/git-flow.md` 或 `.claude/rules/git-flow-worktree.md`。

### 分支命名

| 类型     | 格式              | 示例                     |
| -------- | ----------------- | ------------------------ |
| 功能开发 | `feat/{描述}`     | `feat/chat-adapter`      |
| Bug 修复 | `fix/{描述}`      | `fix/stream-abort-race`  |
| 文档更新 | `docs/{描述}`     | `docs/api-reference`     |
| 维护配置 | `chore/{描述}`    | `chore/update-deps`      |
| 重构     | `refactor/{描述}` | `refactor/message-state` |

### Git 提交规范

- 使用 Conventional Commits 格式
- commit message 使用中文 subject
- subject 不超过 59 字
- body 说明"为什么改"而非"改了什么"
- scope 使用模块名（如 chat、adapter、input、markdown、docs）
- 只提交当前会话中相关的功能代码或文件

## 常用命令

| 用途           | 命令              |
| -------------- | ----------------- |
| 安装依赖       | `pnpm install`    |
| 启动开发服务器 | `pnpm dev`        |
| 构建所有包     | `pnpm build`      |
| 运行测试       | `pnpm test`       |
| 类型检查       | `pnpm type-check` |
| 代码检查       | `pnpm lint`       |
| 代码格式化     | `pnpm format`     |
| 创建 changeset | `pnpm changeset`  |
| 发布           | `pnpm release`    |

**单包命令**: `pnpm --filter @ai-chat/core test`

## 测试约定

- 测试框架：Vitest，测试文件与源码同目录
- core 包用 Node 环境，vue 和 markdown 包用 jsdom
- 组件测试用 `@vue/test-utils` 的 `mount`
- 新功能必须带测试，交付前通过 `pnpm test`、`pnpm build`、`pnpm type-check`

## 目录约定

```
packages/<pkg>/
├── src/              ← 源码（测试文件与源码同目录）
├── dist/             ← 构建产物（不提交）
└── package.json      ← 包配置
```
