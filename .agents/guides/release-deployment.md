# 发版与部署

## 组件库发版

按用户授权执行合并、发布、推送和回流。只检查发版条件时停在预检。主工作区用于合并和发版，保留其他 worktree 的分支和改动。

1. 核对工作区、远端分支、待合并提交、发布目标和现有标签。常规发版将已验收的 `dev` 合入 `main`，生产修复只将基于 `main` 的 `fix/*` 合入 `main`。确认合并结果。
2. 在 `main` 运行 `pnpm changeset status`，核对待发布包及版本。[Changesets 配置](../../.changeset/config.json) 将三个库包编为固定版本组，忽略 docs。没有预期的版本变更时先查明原因。
3. 运行一次 `pnpm changeset version`，核对各包版本、内部依赖、CHANGELOG 和已消费的 changeset。必要时同步锁文件。配置为 `commit: false`，用 `$commit` 单独提交本次版本变更。
4. 在版本提交上运行 `pnpm install --frozen-lockfile`、`pnpm lint`、`pnpm build`、`pnpm type-check` 和 `pnpm test`。核对各包导出与 dist 产物、目标 registry 和发布权限。验证失败时停止发布。
5. 确认推送对文档部署的影响后，执行 `git push origin main` 并核实远端提交及 CI 结果。在同一干净提交上执行 `pnpm changeset publish`。若部分成功，先核对 registry 已发布版本和本地标签，再处理缺失项，避免重复升版。
6. 核对 Changesets 生成的包标签。项目统一标签 `v<version>` 使用本次固定组版本，缺失时才在发布提交创建。逐个核实目标提交，仅用 `git push origin refs/tags/<标签名>` 推送本次标签。已有同名标签指向不同提交时停止并报告。
7. 按授权将 `main` 回流到 `dev`，核对合并结果并推送 `dev`。报告发布版本、分支、标签和回流状态。

## 文档站部署

[CI 工作流](../../.github/workflows/ci.yml) 在 `main` 上手动触发，或在开启 `DOCS_AUTO_DEPLOY` 后推送到 `main` 时，可在 CI 通过后部署文档站。先检查已有运行，避免重复部署。分别核实 CI、远端部署和公网访问结果。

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
