# ai-chat-slate 项目规范

## 项目概览

后端无关的 AI 聊天界面组件库 Monorepo，基于 Vue 3.5+ / TypeScript 5.x / Vite 6.x / pnpm workspace。

**GitHub**: https://github.com/qiu-youyou/ai-chat-slate

**当前阶段**: Phase 1（core、vue、markdown、文档站），Phase 2 和 3 按阶段创建。

## 架构

Provider 抽象层模式：组件与 AI 后端完全解耦，通过 `ChatAdapter` 接口适配任何后端。

```
用户代码 → @aichatslate/vue (UI) → @aichatslate/core (composables) → ChatAdapter 接口 → 用户实现
```

## 包结构

| 包                      | 职责                                 | 依赖                         | External                |
| ----------------------- | ------------------------------------ | ---------------------------- | ----------------------- |
| `@aichatslate/core`     | ChatAdapter + useChat + 流式处理     | vue peer                     | vue                     |
| `@aichatslate/vue`      | ChatWindow / MessageList / InputArea | vue、core peer               | vue、core               |
| `@aichatslate/markdown` | Markdown 渲染 + Shiki 高亮           | vue peer；markdown-it、shiki | vue、markdown-it、shiki |
| `@aichatslate/docs`     | VitePress 文档站 + playground        | 三库包                       | 私有，不发布            |

**设计原则：**

- `core` 仅使用 Vue peer，其他运行时依赖放在需要的包中
- `useChat` 通过 `provide/inject` 管理组件级状态
- 样式用 scoped CSS + `--ai-chat-*` 变量，每次引用都写 fallback
- 文档站 alias 直连各包 `src/`，改代码后 playground 热更新
- 发布后消费者通过 `exports` 用 `dist/`
- 包之间用 `workspace:*` 引用

## 核心类型（@aichatslate/core）

- `Message` — 消息模型（id/role/content/attachments/metadata/createdAt）
- `StreamChunk` — 流式块（type: text/tool_call/thinking/error/done）
- `ChatAdapter` — 后端适配接口（sendMessage 返回 AsyncGenerator）
- `SendMessageOptions` — 发送参数（messages/model/temperature/maxTokens/signal）
- `ChatOptions` / `ChatState` — useChat 的配置和返回值

## 聊天行为约定

**修改前先看 useChat 和 InputArea 的测试文件。**

- adapter 返回流式 chunk，signal 透传给底层请求，`useChat` 生成 `requestId`
- 多模态附件存 `Message.attachments`，`content` 保持为文本
- 首个 chunk 才插入 assistant 消息，首个 chunk 前中止不留空消息
- `thinking` 和 `tool_call` chunk 分别累积到 `message.metadata.thinking` 和 `toolCalls`
- `maxHistory` 只裁剪发给 adapter 的上下文，本地消息完整保留
- 用户主动 `abort()` 不写 `error`，流式期间忽略重复 `send`
- `InputArea` 在 `isComposing` 期间按 Enter 不发送

## 编码规范

**TypeScript:**

- TypeScript strict + verbatimModuleSyntax，类型用 `import type`
- 组件用 `<script setup lang="ts">`，props 用 `defineProps<T>()`，有默认值配 `withDefaults`
- 组件 PascalCase，composable useXxx，CSS 类 BEM（`ai-bubble__avatar`）

**包配置:**

- 新增库包复用现有 `tsconfig.json`、`vite.config.ts`、`vitest.config.ts`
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
- **开始任何功能开发前，先提交当前工作区所有变更**，确保基于干净状态开发

## Git 分支管理规范

### 分支命名

| 类型     | 格式              | 示例                     |
| -------- | ----------------- | ------------------------ |
| 功能开发 | `feat/{描述}`     | `feat/chat-adapter`      |
| Bug 修复 | `fix/{描述}`      | `fix/stream-abort-race`  |
| 文档更新 | `docs/{描述}`     | `docs/api-reference`     |
| 维护配置 | `chore/{描述}`    | `chore/update-deps`      |
| 重构     | `refactor/{描述}` | `refactor/message-state` |

- 分支名用英文短横线，简洁描述核心内容
- 一个功能一个分支，不混合多个不相关改动

### 开发工作流

```
1. 检查 GitHub Issues → 确认当前任务
2. 从 main 创建功能分支
3. 开发 → 提交（Conventional Commits 中文 subject）
4. 推送到远端 → 创建 PR（关联 Issue、填写摘要和测试计划）
5. 确认无误后合并到 main → 删除功能分支
```

### AI 协作职责

**开发前：**

- 检查 `gh issue list` 和 `gh issue view` 确认当前任务
- 确认工作区干净（`git status`），未提交的改动先处理

**开发中：**

- 在功能分支上提交，不直接提交到 main
- 只提交本次任务相关的改动

**开发后：**

1. 推送功能分支到远端
2. 用 `gh pr create` 创建 PR，PR body 包含：
   - **Summary**: 1-3 句变更摘要
   - **Related Issue**: `Closes #N`（完整解决）或 `Part of #N`（部分进展）
   - **Test plan**: 验证清单（如：手动测试、单元测试通过）
3. 合并 PR 后用 `gh pr merge` 合并并删除远端分支
4. 本地切换回 main 并拉取最新代码

**阶段完成后：**

- 更新主 Issue 的 checklist，勾选已完成项

## Git 提交规范

- 使用 Conventional Commits 格式
- commit message 使用中文 subject
- subject 不超过 59 字
- body 说明"为什么改"而非"改了什么"
- scope 使用模块名（如 chat、adapter、input、markdown、docs）
- 只提交当前会话中相关的功能代码或文件

## 常用命令

| 用途           | 命令             |
| -------------- | ---------------- |
| 安装依赖       | `pnpm install`   |
| 启动开发服务器 | `pnpm dev`       |
| 构建所有包     | `pnpm build`     |
| 运行测试       | `pnpm test`      |
| 类型检查       | `pnpm typecheck` |
| 代码检查       | `pnpm lint`      |
| 代码格式化     | `pnpm format`    |
| 创建 changeset | `pnpm changeset` |
| 发布           | `pnpm release`   |

**单包命令**: `pnpm --filter @aichatslate/core test`

## 测试约定

- Vitest，测试文件 `src/__tests__/*.test.ts`
- core 用 Node 环境，vue 和 markdown 用 jsdom
- 组件测试用 `@vue/test-utils` 的 `mount`，优先断言 `ai-*` class
- 异步结果用 `vi.waitFor()` 等待，时序用 mock adapter 的 `delay` 控制
- `scrollTop` 相关代码 try/catch 兼容 jsdom
- 新功能必须带测试，交付前通过 `pnpm test`、`pnpm build`、`pnpm typecheck`

## 目录约定

```
packages/<pkg>/
├── src/              ← 源码
├── dist/             ← 构建产物（不提交）
├── vite.config.ts    ← Vite 配置
├── tsconfig.json     ← TypeScript 配置
├── vitest.config.ts  ← Vitest 配置
└── package.json      ← 包配置
```
