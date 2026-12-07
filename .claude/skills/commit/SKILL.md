---
name: commit
description: 创建本地 Git 提交。暂存改动、生成提交信息、执行提交。
---

# 本地提交

为当前任务创建本地 Git 提交。

## 执行步骤

1. **检查改动**：`git status --short` 查看工作区和暂存区状态
2. **暂存文件**：用 `git add -- <路径>` 暂存属于本次任务的改动。暂存区为空时才执行，已有暂存内容时跳过
3. **检查问题**：`git diff --cached --check` 检查空白符错误和敏感信息
4. **生成提交信息**：按 `type(scope): 中文主题` 格式，scope 用模块名（如 `commit`、`create-pr`、`dependency-updater`），主题不超过 50 字，正文说明改动原因
5. **执行提交**：`git commit -m "..."` 完成提交，让 hooks 正常运行

## 精简原则

- ✅ 保留：敏感信息检查、hooks 执行
- ❌ 删除：提交后验证（commit 成功即完成）、Issue 检查（留给 PR 阶段）、详细的 diff 输出

## 失败处理

- Hooks 失败：根据输出修正后重试
- 无改动：直接说明，不继续
- 范围不明：询问用户确认
