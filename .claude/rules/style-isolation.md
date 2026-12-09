---
paths:
  - 'packages/vue/src/**/*'
  - 'packages/markdown/src/**/*'
  - 'packages/markdown/scripts/copy-math-assets.mjs'
  - 'packages/markdown/preview/**/*'
---

# 组件样式隔离

- 自有类名使用 `ai-chat-` 前缀，组件的子元素和变体使用 BEM 命名。
- 层序在 `packages/vue/src/styles/tokens.css` 顶部声明。子树重置用 `ai-chat-base`，令牌用 `ai-chat-tokens`，组件规则用 `ai-chat-components`，关键帧用 `ai-chat-animations`。组件的 scoped 样式也归层。
- 全局 `:root` 和 `:host` 仅用于主题入口的命名空间令牌。子树通配重置集中在 `tokens.css`，仅设置聊天容器及其子树的 `box-sizing`。组件中的标签选择器须由自身的类名限定。
- 发布到宿主页的 CSS 禁止 `!important`。第三方样式经可选子路径导出，保留组件渲染必需的生成类名，并限制在组件容器内。独立 iframe 内的第三方 SVG 样式由渲染器管理。
- 组件消费 `--ai-chat-*` 色值令牌。配色字面量集中在令牌定义中，独立 Markdown 包保留局部默认值。
- 组件内层叠值可用 0 至 10。Teleport 弹层或其他需要和宿主协调的层叠值先在 `tokens.css` 定义令牌，再由组件引用。
