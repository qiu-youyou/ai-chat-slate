---
name: dependency-updater
description: 检查或批量更新 pnpm 项目的 npm 依赖。适用于“检查依赖”“更新依赖”以及同类请求。检查只报告候选版本，更新会同步工作区清单、锁文件和本地依赖。
---

# 检查与更新 pnpm 依赖

确定目标项目根目录，在该目录执行本 Skill 的 `scripts/update-dependencies.mjs`。按根目录 `package.json` 的 `engines.node` 和 `packageManager` 选择 Node.js 和 pnpm。

- 检查依赖：`node <Skill目录>/scripts/update-dependencies.mjs check`
- 更新依赖：`node <Skill目录>/scripts/update-dependencies.mjs update`

脚本扫描根目录和 `packages/*/package.json`，通过 `pnpm view` 查询项目配置的 registry。默认选最高的稳定版，允许跨主版本。检查模式列出候选，从不写清单或调用安装。

更新同步同名依赖的常规版本声明，保留 `^`、`~` 或精确写法。已有版本高于候选时保留原声明。`peerDependencies` 只报告，`workspace:`、别名和复合范围等其他声明保持原样。

有更新时从根目录运行一次严格 peer 校验的安装，沿用项目的生命周期脚本配置。明确关联到本轮更新的 peer 冲突按依赖名整组撤回，其余更新最多重试一次。无法定位或重试失败时恢复本轮的清单和根锁文件。如果安装可能已写入，用回退后的锁文件执行一次冻结安装并报告恢复结果。

## 按影响验证

检查模式只报告候选。实际更新后，根据最终保留的变更合并验证，避免重复运行。

- 普通补丁更新核对安装结果和受影响的功能。跨主版本先核对上游迁移说明、运行环境和 peer 兼容性，再验证受影响的用法。
- ESLint、Prettier 分别运行 `pnpm lint`、`pnpm format:check`。TypeScript、vue-tsc 运行 `pnpm type-check`，涉及文档站时补跑 `pnpm --filter @ai-chat/docs typecheck`。
- Vite 或构建插件运行受影响包的构建。Vue、vue-i18n 运行相关组件测试和类型检查。
- Markdown 渲染链路运行相关渲染测试和 `pnpm --filter @ai-chat/markdown build`。涉及数学公式或 Mermaid 时核对对应资源及实际预览。

汇报候选或实际更新、涉及的包、跨主版本项、跳过或撤回原因。区分安装、恢复和功能验证结果，注明未验证项。
