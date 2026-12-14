# ai-chat-slate 项目规范

## 项目架构

基于 Vue、TypeScript 和 pnpm workspace 的 AI 聊天组件库。版本、依赖范围和导出入口以根目录及各包的 `package.json` 为准。

- `core`：用 Vue 响应式能力实现 `useChat`，管理消息、流式事件和取消。通过 `ChatAdapter` 接入后端，保持逻辑层与 UI、具体 AI 服务解耦。
- `vue`：可组合的聊天组件、主题和国际化。宿主提供 Vue、`@ai-chat/core` 和 `vue-i18n`。
- `markdown`：可选的 Vue 富文本渲染包，支持代码高亮、数学公式和独立的 Mermaid 预览。保持与 `@ai-chat/vue` 相互独立。
- `docs`：集成三个库包的 VitePress 文档站、组件演示和 Playground。

## 组件与公开 API

- 使用 `<script setup>` 和 TypeScript。优先组合已有基础组件和子组件，保留独立使用能力。跨组件共享上下文沿用 `provide/inject`，不用 Pinia。
- 保持 props、slots、事件和默认行为向后兼容。涉及破坏性变更时先确认范围。内置界面文案遵循 `$i18n`。
- 修改公开 API 时核对各包 `src/index.ts`、类型、子路径导出、调用方、测试和文档。流式契约见 [core 类型定义](packages/core/src/types/index.ts)。
- 库包保留 ESM、CJS 和类型声明。内部依赖沿用各字段的 workspace 范围，区分开发依赖与宿主提供的 peer 依赖。不要提交 dist 产物。

## 修改与交付

- 修改前阅读相关源码，只改与任务直接相关的文件。对用途不明的代码先调查。
- 经明确要求后才修改 `AGENTS.md`、`.agents/`、`.codex/`、npm scripts、GitHub workflows、部署配置或 `scripts/`。
- 开发前阅读 [Git Flow 与 worktree 指南](.agents/guides/git-flow-worktree.md)。默认在独立 worktree 开发。功能和维护从 `dev` 开，生产紧急修复从 `main` 开。
- 用户要求提交时使用 `$commit`，只提交本次任务的改动。发版或部署前阅读[发版与部署指南](.agents/guides/release-deployment.md)。
- 修改组件、页面布局或主题样式前阅读[前端主题与样式](.agents/guides/frontend-theme-styles.md)，包括 Playground 和 docs 演示。使用 CSS 变量，不用 Tailwind。
- 修改发布组件样式、第三方 CSS、数学资源或预览隔离时，同时阅读[组件样式隔离](.agents/guides/style-isolation.md)，包括相关构建脚本。

## Codex 项目配置

- 按任务使用 `.agents/skills/` 中的项目技能。
- 提交前的 API 文档 Hook 启用后，由暂存的 core、Vue 源文件触发。它检查工作区源码，仅提醒，不阻止提交。
- 桌面端 `Run` 和 `pnpm dev` 均启动文档站，默认端口为 5173。

## 常用命令

```bash
pnpm dev                               # 启动文档站和 Playground
pnpm build                             # 构建库包和文档站
pnpm test                              # Vitest，匹配 packages/*/src/**/*.test.ts
pnpm test:watch                         # 监听 Vitest 测试
pnpm lint                              # ESLint 检查
pnpm type-check                        # core、vue、markdown 类型检查
pnpm docs:check                        # API 文档差异检查
pnpm --filter @ai-chat/docs typecheck  # 文档站类型检查
pnpm --filter @ai-chat/docs build      # 文档站构建
pnpm --filter @ai-chat/docs test:e2e   # Playwright 端到端测试
pnpm clean                             # 清理各包 dist
```

## 验证与交付说明

- 单元测试放在模块旁的 `.test.ts` 文件中，组件测试使用 `@vue/test-utils`。逻辑改动运行相关测试和类型检查。
- 公开 API 改动补查构建和 API 文档。跨包架构调整运行完整 Vitest、构建、类型检查和 Lint。
- 样式改动在真实页面核对亮暗主题、布局和宿主隔离。富文本改动验证相关渲染和预览。Playground 改动验证文档站构建和受影响的交互，按需运行 E2E。
- 纯文档改动检查内容、命令和链接，涉及站点渲染时验证构建。交付时区分已通过、失败、受阻及未执行的相关检查，单独说明界面验收情况。
