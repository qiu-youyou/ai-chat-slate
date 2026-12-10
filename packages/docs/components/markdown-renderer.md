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

来自 `@ai-chat/markdown`，把 Markdown 字符串渲染为富文本。顶层围栏代码块交给 CodeBlock 高亮。输入中的 HTML 标签按文本处理。

## 基础用法

<DemoContainer>
  <MarkdownRenderer :content="content" />
</DemoContainer>

```vue
<script setup lang="ts">
import { MarkdownRenderer } from '@ai-chat/markdown'
import '@ai-chat/markdown/style.css'

const content = '**任务完成。** 你可以继续检查结果。'
</script>

<template>
  <MarkdownRenderer :content="content" />
</template>
```

流式回复时，每次传入完整的 `message.content`。仅在当前会话的末条助手消息生成时设置 `streaming`。完成、停止或失败时将它设为 `false`，组件立即按保留的全文渲染。历史消息使用默认值。

顶层围栏可写成 `ts status.ts`。其中 `ts` 用于高亮，`status.ts` 显示在标题栏。复制按钮读取围栏里的代码原文。未闭合、语言或主题不受支持、超过 32 KiB 或高亮失败时显示源码。达到 2,048 字符的单行保留纯文本。引用和列表里的围栏保留在原位置。

## 链接和图片

默认只保留绝对 HTTPS 链接和页内锚点。Markdown 链接在当前窗口打开。要启用相对链接，传入固定的绝对 HTTPS `linkBaseUrl`，解析后的链接须与其同源。以 `//` 开头的地址会被拒绝。

图片默认只显示替代文字。要显示图片，提供信任的 HTTPS 来源列表，例如 `:image-origins="['https://static.example.com']"`。组件检查初始图片地址。部署时可用 CSP 或可信图片代理限制重定向后的请求。

## Mermaid 图示

将包中导出的 `@ai-chat/markdown/mermaid-preview.html` 复制到可信静态路径，并把该路径传给 `mermaidPreviewUrl`。可以在项目根目录执行下面的命令，按站点的静态资源目录调整目标路径。

```sh
mkdir -p public/chat
cp "$(node -p "require.resolve('@ai-chat/markdown/mermaid-preview.html')")" public/chat/
```

```vue
<MarkdownRenderer :content="content" mermaid-preview-url="/chat/mermaid-preview.html" />
```

使用部署路径下的同站相对 URL 或可信的绝对 HTTPS URL。同站相对路径也适用于本地 HTTP 开发。如果站点设有 CSP，允许聊天页面通过 `frame-src` 加载这个地址。静态服务应保留预览文件的内容和页面自身的 CSP。

仅顶层闭合的 `mermaid` 围栏支持预览。图源上限为 8 KiB，支持 `flowchart`、`graph` 和 `sequenceDiagram`。点击「预览图示」后才请求预览页。图示在隔离 iframe 内渲染，预览失败或超时后仍能阅读和复制源码。

图示默认跟随聊天主题的主色。可以设置 `--ai-chat-diagram-accent` 单独调整图示配色，图源中通过 `style`、`classDef` 或 `linkStyle` 声明的颜色优先。升级后请同步更新部署的 `mermaid-preview.html`。

在 [Playground](/playground) 选择「公式和图示」，或发送「富文本」体验流式生成。要启用 LaTeX 公式，请为 `MarkdownRenderer` 设置 `math` 并引入 `@ai-chat/markdown/math.css`。

## API

### Props

| 属性                | 类型                | 默认值        | 说明                           |
| ------------------- | ------------------- | ------------- | ------------------------------ |
| `content`           | `string`            | 必填          | 当前完整的 Markdown 字符串     |
| `theme`             | `string`            | `github-dark` | 代码高亮主题                   |
| `copyFeedback`      | `boolean`           | `true`        | 宣读代码复制结果               |
| `locale`            | `'zh-CN' \| 'en'`   | `'zh-CN'`     | 代码复制与图示预览控件的语言   |
| `streaming`         | `boolean`           | `false`       | 按动画帧合并当前消息的生成更新 |
| `linkBaseUrl`       | `string`            | 省略          | 相对链接的绝对 HTTPS 基准地址  |
| `imageOrigins`      | `readonly string[]` | `[]`          | 允许加载图片的 HTTPS 来源      |
| `math`              | `boolean`           | `false`       | 识别并排版 LaTeX 公式          |
| `mermaidPreviewUrl` | `string`            | 省略          | 宿主发布的可信预览页地址       |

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
