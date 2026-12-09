# 主题定制

聊天组件使用 `--ai-chat-*` CSS 变量。默认样式由 `@ai-chat/vue/style.css` 提供，亮色为默认外观。

## 用配置器生成 CSS

打开[主题配置器](/theme-builder)，分别编辑亮色和暗色变量。修改会实时更新对话预览。点击「保存」可在此浏览器恢复配置，也可以复制或下载 CSS。

把下载的 `chatslate-theme.css` 放进项目，再按以下顺序引入。

```ts
import '@ai-chat/vue/style.css'
import './styles/chatslate-theme.css'
```

选择器 `:root:not([data-theme='dark'])` 和 `[data-theme='light']` 对应亮色，`[data-theme='dark']` 对应暗色。要把主题限制在某个对话内，可以给导出规则添加自己的容器选择器。

## 在组件上设置主题

```vue
<Conversation theme="purple" dark-mode />

<Conversation
  dark-mode="auto"
  :custom-theme="{ '--ai-chat-color-accent-500': '#0f766e', '--ai-chat-bubble-radius': '6px' }"
/>
```

`theme` 可以选择 `default`、`purple`、`green` 或 `warm`。`dark-mode` 支持布尔值和 `'auto'`。省略时跟随宿主的外观。预设和 `custom-theme` 应用于当前容器，同名自定义变量优先于预设。

```ts
import { useTheme } from '@ai-chat/vue'

const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme()
setTheme('system')
```

`useTheme()` 默认在 `<html>` 上设置 `data-theme` 并保存外观偏好。嵌入宿主时，可传入 `{ target: 'component' }`，再将 `resolvedTheme` 绑定到容器的 `data-theme`。传入 `{ persist: false }` 可关闭浏览器持久化。

页面如果需要在应用挂载前按浏览器偏好渲染，可以在入口 HTML 的 `<head>` 中提前设置 `data-theme`。以下脚本对应 `useTheme()` 的默认存储键。

```html
<script>
  ;(() => {
    let preference
    try {
      preference = localStorage.getItem('ai-chatslate-theme')
    } catch {}
    const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    document.documentElement.dataset.theme =
      preference === 'light' || preference === 'dark' ? preference : system
  })()
</script>
```

## 动画、断点和状态色

- `--ai-chat-duration-fast` 和 `--ai-chat-duration-normal` 分别控制按钮交互和对话外观切换过渡，`--ai-chat-easing` 控制缓动。浏览器的减少动态效果设置优先。
- `--ai-chat-breakpoint-sm`、`-md`、`-lg`、`-xl` 是从小到大排列的起始宽度，默认是 480、640、1024、1280px。挂载后的 `Conversation` 根据自身宽度应用尺寸档位，配置器可以切换预览宽度。断点应按顺序递增。
- `StatusBadge` 的 `tone` 可选 `error`、`warning` 或 `success`，分别使用 `--ai-chat-color-error`、`--ai-chat-color-warning` 和 `--ai-chat-color-success`。

## 手动覆盖变量

<DemoContainer style="--ai-chat-primary: #0f766e; --ai-chat-button-radius: 999px">
  <Button>品牌色按钮</Button>
</DemoContainer>

```css
.brand-chat {
  --ai-chat-color-accent-500: #0f766e;
  --ai-chat-color-accent-400: #5eead4;
  --ai-chat-button-radius: 999px;
}
```

给该容器加上 `data-theme="light"` 或 `data-theme="dark"`，组件会按容器内的原始令牌计算语义和组件默认值。同时加上 `data-ai-chat-theme` 可让容器内的原生控件也使用同一套亮暗外观。整页的 `color-scheme` 由宿主应用设置。既有的 `--ai-chat-primary`、`--ai-chat-bg`、`--ai-chat-text-color` 等变量也可以继续用于直接覆盖样式。

## 样式隔离与宿主覆盖

组件类名使用 `ai-chat-` 前缀，样式限定在组件内。聊天容器及其子树有独立的 `box-sizing` 默认值。公式样式通过 `@ai-chat/markdown/math.css` 按需引入。

组件样式按重置、令牌、组件、动画依次分层。一起使用 Vue 和 Markdown 包时，先引入 `@ai-chat/vue/style.css` 注册层顺序。宿主可在局部容器设置 `--ai-chat-*` 变量，也可用普通未分层 CSS 覆盖组件的具体属性。宿主自己的全局重置可放在较低优先级的层或限定到其页面容器。

亮暗令牌使用原生 `light-dark()` 读取组件的颜色方案。宿主构建若再次压缩 CSS，需保留这个函数，例如在使用 Lightning CSS 的 Vite 构建中设置 `build.cssTarget: 'esnext'`。

## CSS 变量

| 用途                         | 变量                                                                                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 容器、文字与边框             | `--ai-chat-bg`、`--ai-chat-text-color`、`--ai-chat-muted-color`、`--ai-chat-border-color`                                                                              |
| 主题色                       | `--ai-chat-primary`                                                                                                                                                    |
| 布局                         | `--ai-chat-gap`、`--ai-chat-radius`                                                                                                                                    |
| 输入区与按钮                 | `--ai-chat-input-bg`、`--ai-chat-input-radius`、`--ai-chat-button-radius`、`--ai-chat-button-text-color`、`--ai-chat-send-text-color`                                  |
| 消息气泡                     | `--ai-chat-bubble-bg`、`--ai-chat-bubble-radius`                                                                                                                       |
| 用户消息                     | `--ai-chat-user-bubble-bg`、`--ai-chat-user-bubble-text-color`                                                                                                         |
| 系统消息与 Markdown 内联代码 | `--ai-chat-system-bubble-bg`、`--ai-chat-system-text-color`（用于系统消息）                                                                                            |
| 头像                         | `--ai-chat-avatar-bg`、`--ai-chat-avatar-text-color`                                                                                                                   |
| 代码块                       | `--ai-chat-code-bg`、`--ai-chat-code-border-color`、`--ai-chat-code-header-bg`、`--ai-chat-code-lang-color`、`--ai-chat-code-text-color`、`--ai-chat-code-font-family` |

用 `--ai-chat-prompt-input-bg` 和 `--ai-chat-prompt-input-radius` 单独定制组合输入框，用 `--ai-chat-message-user-bg` 和 `--ai-chat-message-user-text-color` 单独定制组合消息的用户气泡。省略这些变量时，组件仍会读取表中的共用变量。

Shiki 的语法颜色由 `CodeBlock` 或 `MarkdownRenderer` 的 `theme` prop 控制。随着亮暗切换，将其设置为 `github-light` 或 `github-dark`。
