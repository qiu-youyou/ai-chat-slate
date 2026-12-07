<script setup lang="ts">
const content = [
  '**任务完成。** 你可以继续检查结果。',
  '',
  '- 查看执行状态',
  '- [打开相关文档](https://example.com)',
  '',
  '```ts status.ts',
  'const status = "done"',
  '```',
].join('\n')
</script>

# MarkdownRenderer

来自 `@aichatslate/markdown`，把 Markdown 字符串渲染为富文本。顶层围栏代码块交给 CodeBlock 高亮。输入中的 HTML 标签按文本处理。

## 基础用法

<DemoContainer>
  <MarkdownRenderer :content="content" />
</DemoContainer>

```vue
<script setup lang="ts">
import { MarkdownRenderer } from '@aichatslate/markdown'
import '@aichatslate/markdown/style.css'

const content = '**任务完成。** 你可以继续检查结果。'
</script>

<template>
  <MarkdownRenderer :content="content" />
</template>
```

流式回复时，可以把每次更新后的 `message.content` 传给组件。围栏标记可写成 `ts status.ts`，其中 `ts` 用于高亮，`status.ts` 显示在标题栏。复制按钮读取围栏内的代码原文。

## API

### Props

| 属性           | 类型      | 默认值        | 说明                     |
| -------------- | --------- | ------------- | ------------------------ |
| `content`      | `string`  | 必填          | 要渲染的 Markdown 字符串 |
| `theme`        | `string`  | `github-dark` | 代码高亮主题             |
| `copyFeedback` | `boolean` | `true`        | 宣读代码复制结果         |

### Events

| 事件   | 参数               |
| ------ | ------------------ |
| `copy` | `success: boolean` |

### Slots

| 插槽        | 用途             |
| ----------- | ---------------- |
| `code-icon` | 代码标题左侧图标 |

### CSS Variables

| 变量                         | 作用                     |
| ---------------------------- | ------------------------ |
| `--ai-chat-primary`          | 链接颜色                 |
| `--ai-chat-border-color`     | 引用线、表格边框和分隔线 |
| `--ai-chat-muted-color`      | 引用文字                 |
| `--ai-chat-system-bubble-bg` | 表头和内联代码背景       |
| `--ai-chat-code-font-family` | 内联代码和代码块字体     |

围栏代码块的变量见 [CodeBlock](/components/code-block)。
