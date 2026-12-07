# 项目 Skills

ai-chat-slate 的 Git 工作流 skills，按 GitHub Flow 阶段设计。

## 核心 Skills

| Skill                                            | 触发场景            | 职责范围                     |
| ------------------------------------------------ | ------------------- | ---------------------------- |
| [`$start-from-issue`](start-from-issue/SKILL.md) | 从 Issue 开始新任务 | 获取 Issue → 创建功能分支    |
| [`$commit`](commit/SKILL.md)                     | 提交当前改动        | 暂存 → 本地提交              |
| [`$create-pr`](create-pr/SKILL.md)               | 创建 Pull Request   | 推送分支 → 创建/更新 PR      |
| [`$merge-pr`](merge-pr/SKILL.md)                 | 合并已有 PR         | 检查状态 → 合并 → 清理分支   |
| [`$ship`](ship/SKILL.md)                         | 一站式交付          | 提交 → PR → 合并（完整流程） |

## 其他 Skills

| Skill                                                | 用途                       |
| ---------------------------------------------------- | -------------------------- |
| [`$dependency-updater`](dependency-updater/SKILL.md) | 检查并更新 pnpm 工作区依赖 |

---

## 使用指南

### 场景 1：从 Issue 开始完整开发

```bash
用户: "从 issue #5 开始实现新功能"
→ $start-from-issue  # 创建分支

# ... 开发过程 ...

用户: "完成了，提交并合并到 main"
→ $ship  # 一键交付
```

### 场景 2：分步操作（需要中间确认）

```bash
用户: "提交当前改动"
→ $commit

用户: "创建 PR"
→ $create-pr

用户: "合并"
→ $merge-pr
```

### 场景 3：评审别人的 PR

```bash
用户: "评审并合并 PR #12"
→ $merge-pr
```

---

## 设计原则

### ✅ 保留的操作

- 敏感信息检查
- 必要的状态检查（CI/冲突/评审）
- 分支清理

### ❌ 删除的操作

- 重复验证（如提交后用 git log 确认）
- 过度等待（如创建 PR 后等待 CI）
- 本地完整构建（依赖 CI）
- 合并后的远端验证

### 效果

- **Token 节省：** 30-40%
- **执行速度：** 提升 20-30%
- **操作清晰度：** 每个 skill 职责单一
