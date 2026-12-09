<script setup lang="ts">
import { useData } from 'vitepress'

const { isDark } = useData()
const code = 'const greeting: string = "你好，AI Chatslate"\nconsole.log(greeting)'
</script>

<style scoped>
.code-demo {
  --ai-chat-code-bg: var(--vp-c-bg, #fff);
  --ai-chat-code-header-bg: var(--vp-c-bg-soft, #f6f8fa);
  --ai-chat-code-border-color: var(--vp-c-divider, #e5e7eb);
  --ai-chat-code-lang-color: var(--vp-c-text-2, #475569);
  --ai-chat-code-text-color: var(--vp-c-text-1, #1f2328);
}
</style>

# CodeBlock

来自 `@ai-chat/markdown`，用 Shiki 为代码添加语法高亮。高亮异步加载，加载期间和高亮失败时显示原始代码。

## 基础用法

<DemoContainer class="code-demo">
  <CodeBlock :code="code" language="typescript" filename="greeting.ts" :theme="isDark ? 'github-dark' : 'github-light'" />
</DemoContainer>

```vue
<script setup lang="ts">
import { CodeBlock } from '@ai-chat/markdown'
import '@ai-chat/markdown/style.css'

const code = 'const greeting: string = "你好，AI Chatslate"'
</script>

<template>
  <CodeBlock :code="code" language="typescript" filename="greeting.ts" theme="github-dark" />
</template>
```

## API

### Props

| 属性           | 类型      | 默认值          | 说明                                 |
| -------------- | --------- | --------------- | ------------------------------------ |
| `code`         | `string`  | 必填            | 要展示的代码                         |
| `language`     | `string`  | `'text'`        | 语言标识，未加载的语言以纯文本显示   |
| `filename`     | `string`  | 语言标识        | 标题栏显示的文件名                   |
| `copyFeedback` | `boolean` | `true`          | 宣读复制结果。页面自行反馈时可关闭   |
| `theme`        | `string`  | `'github-dark'` | 内置 `github-dark` 和 `github-light` |

### Events

| 事件   | 参数               |
| ------ | ------------------ |
| `copy` | `success: boolean` |

### Slots

| 插槽   | 用途           |
| ------ | -------------- |
| `icon` | 文件名左侧图标 |

### CSS Variables

| 变量                          | 作用                 |
| ----------------------------- | -------------------- |
| `--ai-chat-bubble-radius`     | 代码块圆角           |
| `--ai-chat-code-bg`           | 代码容器背景         |
| `--ai-chat-code-border-color` | 外边框和语言栏分隔线 |
| `--ai-chat-code-lang-color`   | 语言标签文字         |
| `--ai-chat-code-header-bg`    | 语言栏背景           |
| `--ai-chat-code-font-family`  | 等宽字体             |
| `--ai-chat-code-text-color`   | 纯文本回退文字       |

高亮区默认使用所选 Shiki 主题的配色。可用 `--ai-chat-code-highlight-fg` 和 `--ai-chat-code-highlight-bg` 覆盖高亮区的默认文字色和背景色。语法色随 Shiki 主题切换。
