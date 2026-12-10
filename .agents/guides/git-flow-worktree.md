# Git Flow + Worktree 工作流规则

> 每个开发新功能的会话，**开工前必读本规则并严格遵守**。

## 分支模型

本项目采用标准 Git Flow。分支角色与实际分支名映射：

| Git Flow 角色  | 本项目分支 | 职责                                         |
| -------------- | ---------- | -------------------------------------------- |
| `main`（生产） | `main`     | 生产分支，只接收合并与发版，**不写业务代码** |
| `dev`（集成）  | `dev`      | 集成分支，所有 feature 的合并目标            |
| `feature/*`    | `feat/*`   | 新功能，**从 `dev` 开**                      |
| `hotfix/*`     | `fix/*`    | 生产紧急修复，**从 `main` 开**               |

## 工作约定

1. **所有开发任务在 worktree 内进行** —— 不在主目录工作区写业务代码
2. **主目录只做合并 / 发版** —— 切到主目录仅为 `git merge`、`changeset version/publish`、打 tag
3. **`feat/*` 和 `chore/*` 从 `dev` 开，合回 `dev`**
4. **`dev` 领先 `main` 就合 `main` + 单一 bump 发版**（在 `main` 上做一次集中发版）
5. **hotfix 从 `main` 开、直合 `main` + bump 后反向同步回 `dev`**
6. **交付流程包含分支清理**。确认变更已合并、worktree 已移除，再按已授权的范围删除该分支。若 squash 合并导致 `git branch -d` 无法识别，核实合并结果后才使用 `-D`。远端分支存在时，可用 `git push origin --delete <分支名>` 清理。

## Worktree 隔离

- 开工前确认工作区干净。发现已有改动时，先确认归属，再处理与本任务相关的文件。
- 优先复用 Codex 已创建的 worktree。桌面端启动 Worktree 会话时，功能和维护选择 `dev` 为基线，紧急修复选择 `main`。Codex 可能以 detached HEAD 启动，确认基线正确后，在需要提交或交付分支时运行 `git switch -c <分支名>`。
- CLI 或 IDE 会话若尚未隔离，从主工作区创建独立 worktree，维护任务将示例中的 `feat/` 换成 `chore/`，紧急修复使用 `fix/` 和 `main`：

  ```bash
  git worktree add -b feat/example .codex/worktrees/feat/example dev
  ```

- 测试通过并完成交付后，从主工作区移除手动创建的 worktree。Codex 管理的 worktree 使用桌面端的管理功能清理。

  ```bash
  git worktree remove .codex/worktrees/feat/example
  ```

## 标准流程

### A. 新功能或维护（dev → dev）

```text
1. 主目录：git checkout dev && git pull
2. 使用基于 dev 的 worktree 和 feat/* 或 chore/* 分支
3. 在 worktree 内开发 → 提交（中文 Conventional Commits）
4. worktree 内跑通：pnpm test / pnpm type-check / pnpm lint
5. 按交付授权合并回 dev（PR 或直接 merge），完成后清理 worktree 和分支
```

### B. 发版（dev → main，单一 bump）

```text
1. git checkout main && git pull
2. git merge dev                 # dev 领先 main 时
3. pnpm changeset version        # 集中 bump + CHANGELOG（首次需 pnpm changeset init）
4. pnpm changeset publish        # 按依赖顺序发布
5. git tag v<version> && git push --tags
6. git checkout dev && git merge main   # 保持 dev 同步
```

### C. 紧急修复（hotfix：main → main → 回流 dev）

```text
1. git checkout main && git pull
2. 开 worktree + hotfix 分支（基于 main）
3. 修复 → 提交 → 测试
4. 合并回 main → bump → 发布（同 B 的 3-5）
5. 反向同步：git checkout dev && git merge main
6. 完成交付后清理 worktree 和分支
```

## 生产部署互斥

同一台机器上的部署任务使用 Git 公共目录下的 `deploy.lock` 锁目录。同一仓库的多个 worktree 共用这个目录。用原子的 `mkdir` 抢锁，在锁被占用时等待。

```bash
(
  git_dir="$(git rev-parse --path-format=absolute --git-common-dir)" || exit 1
  lock="$git_dir/deploy.lock"

  until mkdir "$lock" 2>/dev/null; do
    [ -d "$lock" ] || exit 1
    sleep 10
  done

  trap 'rmdir "$lock"' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM

  # 在此执行已授权的部署命令
)
```

- 如果进程崩溃留下锁目录，先确认部署已停止，再移除锁。
- 独立克隆或跨机器的部署使用同一个部署平台或 CI 并发组实现互斥。
- 执行迁移后的首次部署前，确认旧流程的部署已经结束。
