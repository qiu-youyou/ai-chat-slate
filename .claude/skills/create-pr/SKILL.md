---
name: create-pr
description: 推送分支并创建 GitHub PR。检查 Issue、推送代码、创建或更新 PR。
---

# 创建 Pull Request

推送当前分支并创建或更新 GitHub PR。

## 执行步骤

1. **确认分支**：获取当前分支名，确认不在 `main` 上
2. **推送分支**：`git push -u origin <branch>` 推送并设置上游
3. **检查 Issue**：用 `gh issue list --repo <owner>/<repo> --search "<关键词>"` 查找相关 Issue，记录编号和标题。无匹配时记录，供 PR 说明使用
4. **创建或更新 PR**：
   - 检查是否已有 PR：`gh pr list --head <branch>`
   - 无 PR 时：`gh pr create --base main --title "..." --body "..."` 创建
   - 已有 PR 时：推送会自动更新，输出 PR 链接即可
5. **生成 PR 内容**：
   - 标题：复用提交信息的 subject
   - 描述：说明改动内容、验证结果、Issue 关联（`Closes #N` 或 `Related to #N`）

## 精简原则

- ✅ 保留：Issue 检查（一次）、推送、创建 PR
- ❌ 删除：等待 CI 通过、详细的分支状态检查、重复验证

## 输出

输出 PR 链接，不输出详细的 Issue 信息或 PR 内容。
