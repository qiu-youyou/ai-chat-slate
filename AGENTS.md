# ai-chat-slate 项目规范

## 项目概览

AI 聊天界面组件库 Monorepo，基于 Vue 3.5+ / TypeScript 5.x / Vite 6.x / pnpm workspace。

## 架构

Provider 抽象层模式：组件与 AI 后端完全解耦，通过 `ChatAdapter` 接口适配任何后端。

```
用户代码 → @ai-chat/vue (UI) → @ai-chat/core (composables) → ChatAdapter 接口 → 用户实现
```

## 包依赖关系

- `core` — 无外部依赖，纯 TypeScript，定义所有核心类型和 composables
- `vue` — 依赖 `core`，peer 依赖 `vue ^3.5.0`
- `markdown` — 依赖 `vue`，使用 Shiki + markdown-it
- `docs` — VitePress 文档站 playground，依赖上述三个包

## 核心类型（@ai-chat/core）

- `Message`：消息模型（id/role/content/attachments/metadata/createdAt）
- `StreamChunk`：流式块（type: text/tool_call/thinking/error/done）
- `ChatAdapter`：后端适配接口（sendMessage 返回 AsyncGenerator）
- `SendMessageOptions`：发送参数（messages/model/temperature/maxTokens/signal）
- `ChatOptions` / `ChatState`：useChat 的配置和返回值

## 编码规范

- 组件使用 `<script setup>` + TypeScript
- 状态管理用 `provide/inject`，不用 Pinia
- 样式用 CSS Variables（`--ai-chat-*`），不用 Tailwind
- 导出三格式：ESM (.mjs) + CJS (.cjs) + 类型声明 (.d.ts)
- 包之间用 `workspace:*` 引用

### CSS/UI 经验

- 同一区域多个交互元素（按钮/输入框/列表项）用固定 `height` 保持高度一致，不依赖 padding 撑开
- hover 显示/隐藏元素用 `visibility: hidden/visible` 而非 `display: none/flex`，避免布局跳动
- 需兼容明暗主题的 hover 背景用中性 `rgba(128,128,128,0.15)`，不用 white/black 系 rgba
- 主题相关的颜色值（focus 背景、active 状态等）必须用 CSS Variables，不硬编码具体色值

## 代码修改规范

- 修改前阅读相关源码，只改与任务直接相关的文件。对用途不明的代码先调查。
- 经明确要求后才修改 `AGENTS.md`、`.agents/`、`.codex/`、npm scripts、GitHub workflows、部署配置或 `scripts/`。
- 开发前阅读 [Git Flow 与 worktree 指南](.agents/guides/git-flow-worktree.md)。所有开发在独立 worktree 中进行。功能和维护从 `dev` 开，生产紧急修复从 `main` 开。
- 提交使用 Conventional Commits，中文主题不超过 59 字，scope 使用模块名，正文说明改动原因。提交范围限于本次任务。

## 路径规则

- 修改 `packages/vue/src/`、`packages/markdown/src/`、`packages/markdown/preview/`、`packages/markdown/scripts/copy-math-assets.mjs` 或 `packages/docs/.vitepress/` 前，阅读 [前端主题与样式](.agents/guides/frontend-theme-styles.md)。
- 修改上述 Vue 或 Markdown 路径前，还要阅读 [组件样式隔离](.agents/guides/style-isolation.md)。

## Codex 项目配置

- Codex 从 `.agents/skills/` 发现项目技能。可用技能为 `$commit`、`$complex-feature-planning`、`$dependency-updater`、`$i18n` 和 `$session-summary`。
- `.codex/hooks.json` 配置了提交前的 API 文档检查。项目和 hook 获得信任后，Codex 执行 `git commit` 时检查已暂存的 core 和 Vue 源文件，只报告文档差异。
- 桌面端的 `Run` 操作通过 `.codex/environments/environment.toml` 启动文档站。CLI 和 IDE 可以直接运行 `pnpm dev`，默认端口为 5173。

## 常用命令

```bash
pnpm dev          # 启动 docs playground
pnpm build        # 构建所有包
pnpm test         # 运行全部测试
pnpm test:watch   # 监听模式
pnpm lint         # ESLint 检查
pnpm type-check   # vue-tsc 类型检查
pnpm clean        # 清理所有 dist
```

## 目录约定

```
packages/<pkg>/src/     ← 源码
packages/<pkg>/dist/    ← 构建产物（不提交）
packages/<pkg>/vite.config.ts
packages/<pkg>/tsconfig.json
packages/<pkg>/package.json
```

## 测试

- 单元测试用 Vitest，放在对应模块的 `.test.ts` 文件旁
- 组件测试用 `@vue/test-utils`
- `pnpm test` 从根目录跑所有包的测试
