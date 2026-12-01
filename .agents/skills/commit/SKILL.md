---
name: commit
description: 为 AI Chatslate 仓库创建本地 Git 提交。用于显式调用 $commit 或明确要求实际提交当前任务的改动。
---

# 提交代码

在当前仓库执行本地提交。以用户的提交范围和仓库 `AGENTS.md` 为准。

1. 查看 `git status --short --branch`、`git diff --cached` 和 `git diff`。以当前任务或用户指定的范围为准。有暂存内容时，核对暂存的文件和改动片段是否都在范围内。暂存区为空时，只用 `git add -- <路径>` 暂存可以确认属于本次任务的改动。遇到范围不明、同一文件有混合改动或暂存区含无关内容时，先请用户确认。没有可提交的改动时直接说明。
2. 对照根目录 `AGENTS.md` 核对分支与目标仓库的 GitHub Issue。使用当前任务的上下文核对 Issue 的需求和验收条件。无匹配项时记录结果，供后续 PR 使用。Issue 无法查询时如实说明。
3. 用 `git diff --cached --check` 检查暂存差异，并确认暂存内容没有敏感信息。写一条 `type(scope): 中文主题` 格式的提交信息。`scope` 用对应模块名，主题不超过 50 字，正文说明改动原因。示例为 `chore(hooks): 校验提交信息`。
4. 执行 `git commit`，让仓库的 `pre-commit` 和 `commit-msg` hooks 正常运行。遇到失败时根据输出判断原因。提交信息有误时修正信息后重试。代码检查失败时先核对修改是否属于此次提交范围，再决定是否修正并重试。
5. 用 `git log -1 --format='%h %s'` 和 `git status --short` 核对结果，在回复中报告提交哈希、主题和剩余改动。调用 `$commit` 的执行范围到本地提交为止。
