# AI Chat Slate - Claude Code 项目配置说明

本项目使用 Claude Code 作为 AI 辅助开发工具。

## 开工前必读

1. **阅读项目规范**：先读取根目录的 `CLAUDE.md`，了解项目架构、编码规范和工作流
2. **阅读项目规则**：查看 `.claude/rules/` 目录下的规则文件，特别是 `git-flow-worktree.md`
3. **查看可用技能**：浏览 `.claude/skills/` 目录了解可用的技能命令

## 目录结构

```
.claude/
├── settings.json          # Claude Code 配置（hooks 等）
├── skills/                # 技能定义
│   ├── session-summary/
│   ├── dependency-updater/
│   └── complex-feature-planning/
├── rules/                 # 规则定义
│   ├── git-flow-worktree.md        # Git Flow 工作流（必读）
│   ├── frontend-theme-styles.md    # 前端主题样式规范
│   └── style-isolation.md          # 样式隔离规范
├── hooks/                 # 项目 Git hooks 脚本
│   └── auto-docs-commit.mjs
└── worktrees/             # 开发隔离目录（临时，不提交）
```

## 技能使用

技能位于 `.claude/skills/<技能名>/SKILL.md`，每个技能使用 YAML frontmatter 声明 `name` 和 `description`。

使用方式：在会话中调用 `Skill` 工具并传入技能名称。

## 规则说明

规则位于 `.claude/rules/<规则名>.md`，部分规则使用 YAML frontmatter 的 `paths` 字段限定作用范围：

- **全局规则**（无 `paths`）：开工时读取
- **路径规则**（有 `paths`）：操作匹配文件前读取

## 项目 Hooks

项目 hooks 配置在 `.claude/settings.json`，共享脚本放在 `.claude/hooks/`。

当前启用的 hooks：
- 文档自动提交：在特定操作后自动提交文档变更

## 注意事项

- 所有功能开发必须在 worktree 内进行（`.claude/worktrees/<分支名>/`）
- 遵循 Git Flow 工作流：feature 从 `dev` 开，hotfix 从 `main` 开
- 提交信息使用 Conventional Commits 格式，中文 subject
- 修改代码前先阅读相关文件，理解上下文
