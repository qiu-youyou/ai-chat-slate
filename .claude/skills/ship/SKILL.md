---
name: ship
description: 完整交付流程。从改动到合入 main 的一站式操作（提交 → PR → 合并）。
---

# 交付功能到 Main

完整的功能交付流程：提交代码 → 创建 PR → 合并到 main。

## 执行步骤

依次调用三个子 skill：

1. **[$commit](../commit/SKILL.md)**：创建本地提交
2. **[$create-pr](../create-pr/SKILL.md)**：推送并创建 PR
3. **[$merge-pr](../merge-pr/SKILL.md)**：合并 PR 到 main

## 前置条件

- 确保在功能分支上（非 main）
- 如果在 main 上有未提交改动，先创建功能分支：
  ```bash
  git checkout -b feature/<name>
  ```

## 精简原则

- ✅ 保留：完整的提交→PR→合并流程
- ❌ 删除：重复的 Issue 检查（只在 create-pr 做一次）、本地构建验证（依赖 CI）、过度的状态检查

## 失败处理

任一步骤失败时停止，报告失败原因：

- 提交失败：检查 hooks 或提交信息
- PR 创建失败：检查分支名或网络
- 合并失败：检查 CI、冲突或评审要求

## 输出

输出每个步骤的关键结果：

- 提交 SHA
- PR 链接
- 合并的 commit SHA
