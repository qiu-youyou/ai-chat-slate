# Git Flow 与 worktree

## 分支与工作区

- 只读审查和分析可在当前目录进行。默认在独立 worktree 开发，主工作区用于合并和发版。用户明确指定当前分支时按本次要求执行。
- 功能用 `feat/*`，维护用 `chore/*`，均从 `dev` 创建并合回 `dev`。生产紧急修复用 `fix/*`，从 `main` 创建并合回 `main`，发版后回流 `dev`。
- 开工前用 `git status -sb` 和 `git worktree list` 核对分支、基线和已有改动。需要最新远端状态时先获取远端引用，检查基线差异。保留无关改动，不为同步基线切换或更新其他工作区。
- 优先复用基线正确的 Codex worktree。若以 detached HEAD 启动，需要提交或交付分支时用 `git switch -c <分支名>` 创建分支。
- 尚未隔离时，在主工作区按任务选择分支名和已核实的基线。例如：

  ```bash
  git worktree add -b feat/example .codex/worktrees/feat/example dev
  ```

## 交付范围

按用户授权执行对应步骤。已授权完整流程时连续完成，无需逐步重复确认。

- 开发或修复：实现并按 [项目规范](../../AGENTS.md) 验证，保留改动供检查。
- 本地提交：使用 `$commit`。推送时核对远端和目标分支，只推送指定分支。
- 创建 PR：推送任务分支，核对目标分支和差异后创建 PR。合并前核实验证结果、冲突和合并授权。
- 发版或部署：按[发版与部署指南](release-deployment.md)执行。合并到 dev 本身不触发发版。
- 清理：仅清理已授权且确认合并的任务。检查 worktree 无待保留内容后，从主工作区用 `git worktree remove <路径>` 移除手动创建的 worktree。Codex 管理的 worktree 由桌面端管理。
- 移除 worktree 后用 `git branch -d <分支名>` 删除已合并分支。若 squash 合并导致 Git 无法识别，先核实合并结果及强制删除授权。远端删除单独核对授权和分支名。
