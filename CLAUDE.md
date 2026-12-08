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

- 不要删除你不确定是否使用的代码，先标记 TODO
- 不要重构你没有被要求重构的代码
- 不要修改你不直接相关的文件
- 每次改动只做被要求的事，不多不少
- 修改前先阅读相关文件，理解上下文
- **开始任何功能开发前，先提交当前工作区所有变更**，确保基于干净状态开发
- 没有明确要求对CLAUDE.md/AGENTS.md/.claude/.agents 中的文件进行修改/创建时 不要修改/创建。

## Git 分支管理规范

> ⚠️ **详见 `.claude/rules/git-flow-worktree.md`**
>
> 本项目采用 **Git Flow + Worktree 隔离**：
>
> - 长期分支：`main`（生产）+ `dev`（集成）
> - 功能分支：`feat/*` 从 `dev` 切出，合并回 `dev`
> - 修复分支：`fix/*` 从 `main` 切出，合并回 `main` 后反向同步到 `dev`
> - **所有开发任务必须在 worktree 内进行**（`.claude/worktrees/<分支名>/`）

### 分支命名

| 类型     | 格式           | 基于   | 合并目标 |
| -------- | -------------- | ------ | -------- |
| 功能开发 | `feat/{描述}`  | `dev`  | `dev`    |
| Bug 修复 | `fix/{描述}`   | `main` | `main`   |
| 维护配置 | `chore/{描述}` | `dev`  | `dev`    |

### Git 提交规范

- 使用 Conventional Commits 格式
- commit message 使用中文 subject
- subject 不超过 59 字
- body 说明"为什么改"而非"改了什么"
- scope 使用模块名（chat、adapter、input、markdown、docs）
- 只提交当前会话中相关的功能代码或文件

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

## 与 Codex 共享项目配置

Claude Code 负责拆任务、审阅和集成。Codex 从 `AGENTS.md` 读取本文件和规则索引，在独立 worktree 内执行分配的任务。

- 新增技能放到 `.claude/skills/<名称>/SKILL.md`，用 YAML frontmatter 声明 `name` 和 `description`。脚本和参考资料放在同一技能目录。
- 新增规则放到 `.claude/rules/`。用 YAML frontmatter 的 `paths` 列表限定作用范围。修改规则正文或已有技能内容后，两端直接读取源文件。
- 项目会话 hook 配置在 `.claude/settings.json`。共享脚本放在 `.claude/hooks/`，按需为 Codex 增加适配入口。各客户端的权限按需配置。
- 新增、移动技能或规则，修改规则的 `paths` 或调整 hook 后，运行 `pnpm agents:sync` 和 `pnpm agents:check`。提交生成的 `.agents/skills/`、`.agents/rules-index.md` 和 `.codex/hooks.json`。移除或改名技能时，确认后同时移除旧软链接。
- 提交和推送继续使用仓库的 Git hooks，CI 会检查配置是否同步。

### 添加或修改项目 hook

在 `.claude/hooks/codex-map.json` 中给每个 Claude handler 增加一条映射。`claude.event` 和 `claude.matcher` 对应原事件和匹配器，未填写匹配器时用空字符串。`claude.hook` 填写完整的原 handler 对象。

```json
[
  {
    "claude": {
      "event": "SessionStart",
      "matcher": "",
      "hook": {
        "type": "command",
        "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/session-start.mjs\""
      }
    },
    "codex": {
      "event": "SessionStart",
      "hook": {
        "type": "command",
        "command": "node \"$(git rev-parse --show-toplevel)/.claude/hooks/session-start.mjs\""
      }
    }
  }
]
```

仅供 Claude 使用的 hook 将 `codex` 写为 `null`。启用双端 hook 前，核对 Codex 事件、匹配器、输入及返回行为，再到新会话验证。Codex 加载项目 hooks 需要信任项目并完成对应审批。
