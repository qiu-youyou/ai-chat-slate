---
name: start-from-issue
description: 从 GitHub Issue 创建功能分支。获取 Issue 信息并创建对应的分支。
---

# 从 Issue 开始

根据 GitHub Issue 创建功能分支，开始新的开发任务。

## 执行步骤

1. **获取 Issue 信息**：`gh issue view <number> --json number,title,labels`
2. **生成分支名**：
   - 根据 Issue 标签确定类型前缀：
     - `bug` → `fix/`
     - `enhancement`、`feature` → `feature/`
     - `documentation` → `docs/`
     - 其他 → `feature/`
   - 分支名格式：`<type>/issue-<number>-<slug>`
   - slug 从 Issue 标题生成，小写、短横线分隔，最多 3-4 个词
3. **创建分支**：
   - 更新 main：`git fetch origin main`
   - 创建分支：`git checkout -b <branch> origin/main`

## 示例

```bash
# Issue #15: "添加 Markdown 代码高亮支持"
# 生成分支：feature/issue-15-markdown-highlight

# Issue #23: "修复移动端滚动问题"
# 生成分支：fix/issue-23-mobile-scroll
```

## 精简原则

- ✅ 保留：Issue 信息获取、分支命名规则、从最新 main 创建
- ❌ 删除：详细的 Issue 内容展示、验收条件解析（开发时再看）

## 输出

输出创建的分支名和 Issue 标题，不输出 Issue 的完整内容。
