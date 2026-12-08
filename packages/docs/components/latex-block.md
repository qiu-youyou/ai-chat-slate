<script setup lang="ts">
import '@aichatslate/markdown/math.css'

const content = [
  '勾股定理可以写成 $a^2 + b^2 = c^2$。',
  '',
  '$$',
  '\\frac{1}{2} a b',
  '$$',
].join('\n')
</script>

# LaTeX 公式

给 [MarkdownRenderer](/components/markdown-renderer) 设置 `math`，并引入公式样式。

<DemoContainer>
  <MarkdownRenderer :content="content" math />
</DemoContainer>

```vue
<script setup lang="ts">
import { MarkdownRenderer } from '@aichatslate/markdown'
import '@aichatslate/markdown/style.css'
import '@aichatslate/markdown/math.css'

const content = '勾股定理可以写成 $a^2 + b^2 = c^2$。'
</script>

<template>
  <MarkdownRenderer :content="content" math />
</template>
```

## 分隔符

- 行内公式用同一行的 `$…$`。开标记后、闭标记前须紧贴公式，闭标记后紧跟 ASCII 数字时按文本显示。
- 块级公式用独占两行的 `$$` 分隔符，两行之间写公式。
- 转义的美元符号、行内代码和围栏中的美元符号遵循 Markdown 规则。

```md
公式面积为 $A = ab/2$。

$$
\frac{1}{2} ab
$$
```

## 加载和回退

服务端和首次水合显示带分隔符的原文。浏览器遇到符合条件的公式时才加载渲染器和净化模块，字体在排版时请求。成功排版的公式包含用于辅助阅读的 MathML。公式未闭合、内容超过 2 KiB 或排版失败时仍显示带分隔符的原文。

Playground 的「复制回复」会按原顺序复制公式源码和正文。
