# Codex 项目入口

- 开工前读取根目录的 `CLAUDE.md`，再读取 `.agents/rules-index.md`。索引中的全局规则开工时读取，带 `paths` 的规则在读取或修改匹配文件前打开原文。
- Claude Code 配置是维护入口。修改技能、规则或项目 hooks 后运行 `pnpm agents:sync`，然后运行 `pnpm agents:check`。
