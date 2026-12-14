---
name: commit
description: 在用户要求创建本地 Git 提交时使用。检查暂存范围、生成中文 Conventional Commits 信息并执行提交。
---

# 本地提交

1. 用 `git status --short`、`git diff --cached` 和 `git diff` 区分已有暂存、未暂存和本次任务改动。核对未跟踪文件。默认只提交本次任务。
2. 完全属于本次任务的文件用 `git add -- <路径>`。同一文件混有其他未暂存改动时分块暂存。保留用户已有的暂存选择，不整批取消暂存。
3. 暂存区仅含目标内容时，检查 `git diff --cached --check` 和实际暂存差异，排除敏感信息后用 `git commit -m "..."`。若无关暂存位于其他文件，且目标文件的全部工作区内容均应提交，可用 `git diff HEAD -- <路径>` 和 `git diff HEAD --check -- <路径>` 核对后执行 `git commit --only -m "..." -- <路径>`。该方式会包含目标文件的未暂存改动，不能用于部分提交。无法安全隔离时先确认范围。
4. 使用 Conventional Commits，格式为 `type(scope): 中文主题`。scope 使用模块名，中文主题不超过 50 字，正文说明改动原因。正常运行 Codex 和 Git hooks，失败时只处理本次任务相关问题。
5. 提交后检查 `git show --stat HEAD`、`git status --short` 和 `git diff --cached`，确认提交范围正确、其他暂存和工作区改动仍保留。
