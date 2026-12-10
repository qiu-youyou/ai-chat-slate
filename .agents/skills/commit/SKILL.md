---
name: commit
description: 在用户要求创建本地 Git 提交时使用。检查暂存范围、生成中文 Conventional Commits 信息并执行提交。
---

# 本地提交

1. 用 `git status --short` 检查工作区和暂存区，并用 `git diff --cached` 核对已有暂存内容。
2. 暂存区为空时，用 `git add -- <路径>` 暂存本次任务的改动。已有暂存内容时保留用户的选择。提交范围不明确时先确认。
3. 用 `git diff --cached --check` 检查空白错误，再检查暂存差异中是否包含敏感信息。
4. 使用 `type(scope): 中文主题`，scope 使用项目模块名，主题不超过 50 字。需要正文时解释改动原因。
5. 暂存区有可提交的改动时运行 `git commit -m "..."`，让 Codex 和已安装的 Git hooks 正常运行。提交失败时按输出处理本次任务相关问题。
