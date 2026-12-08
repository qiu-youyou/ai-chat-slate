---
paths:
  - 'packages/vue/src/**/*'
  - 'packages/markdown/src/**/*'
  - 'packages/markdown/scripts/copy-math-assets.mjs'
  - 'packages/markdown/preview/**/*'
  - 'packages/docs/.vitepress/**/*'
---

# 前端主题与样式

## 样式边界

- Vue 组件默认使用 `<style scoped>` 和 `ai-*` 类名。标签选择器与 `:deep()` 从组件自己的容器开始，只覆盖所需的子树。
- 发布样式禁止全局重置或修改 `html`、`body`、`:root`、通用主题属性和宿主控件。默认主题入口可在 `:root` 和 `:host` 声明命名空间内的 CSS 变量。
- 引入第三方样式前检查实际产物。渲染规则限制在对应组件容器内，保留组件所需的字体和资源路径。文档站复用发布用的第三方样式产物。
- 页面样式优先放在页面组件中。VitePress 站点主题入口可设置 `--vp-*` 及站点变量，页面覆盖再用页面容器限定。

## 主题边界

- 公共主题变量使用 `--ai-chat-*`，内部默认值使用 `--_ai-chat-*`。新增默认值时同步 `tokens.css` 和 `tokens-meta.ts`，保持祖先容器的公共变量可继承。
- 优先复用已有语义变量处理亮暗、悬停、焦点、禁用和状态色。修改原始变量后，在真实组件上核对派生颜色。
- 局部主题用 `Conversation` 的主题属性或带 `data-ai-chat-theme` 的容器。沿用 `data-theme` 接收亮暗状态，`color-scheme` 在组件边界生效。
- 新增可独立使用且读取亮暗令牌的组件时，在 `tokens.css` 的 `color-scheme` 边界中登记根类名。
- 嵌入场景用 `useTheme({ target: 'component' })`，由调用方绑定主题容器。应用管理整站主题时才使用 `target: 'html'`，并由应用决定整页的 `color-scheme`。
- 调整隔离边界时，在同一页面验证宿主原生控件、独立组件和并存的亮暗容器。涉及第三方 CSS 时同时检查组件外的同名元素和组件内的实际渲染。
