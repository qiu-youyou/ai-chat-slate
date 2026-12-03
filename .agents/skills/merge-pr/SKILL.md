---
name: merge-pr
description: 评审并合并 GitHub PR。检查状态、合并到 main、清理分支。
---

# 合并 Pull Request

评审 GitHub PR 并合并到 main 分支。

## 执行步骤

1. **定位 PR**：根据 PR 编号、链接或当前分支名确定目标 PR
2. **检查状态**：`gh pr view <number> --json state,mergeable,statusCheckRollup` 获取合并条件
   - 检查 CI 状态（必须通过）
   - 检查冲突（必须无冲突）
   - 检查评审要求（如有）
3. **执行合并**：`gh pr merge <number> --squash --delete-branch` 合并并删除远程分支
4. **清理本地分支**：
   - 切换到 main：`git checkout main`
   - 拉取更新：`git pull origin main`
   - 删除本地分支：`git branch -d <branch>`

## 精简原则

- ✅ 保留：CI/冲突/评审检查、合并、清理分支
- ❌ 删除：合并后验证远端、详细的 PR diff 分析、等待额外确认

## 失败处理

- CI 未通过：报告失败的检查，等待修复
- 有冲突：提示需要解决冲突
- 缺少评审：报告评审要求，等待评审人操作

## 输出

输出合并的 commit SHA 和清理结果，不输出 PR 的完整内容。
