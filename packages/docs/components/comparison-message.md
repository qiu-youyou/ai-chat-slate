# ComparisonMessage

将两个候选回复并排展示，用于 A/B 对比场景（例如对比不同模型或不同提示词的输出）。

## Props

| 属性         | 类型                                                              | 必填 | 说明         |
| ------------ | ----------------------------------------------------------------- | ---- | ------------ |
| `comparison` | `{ left: ComparisonItem; right: ComparisonItem; label?: string }` | 是   | A/B 对比数据 |

## ComparisonItem

```ts
interface ComparisonItem {
  label?: string // 侧标题（如 "模型 A"）
  content: string // 回复正文
  metadata?: Record<string, unknown>
}
```

## 基础用法

```vue
<script setup>
import { ComparisonMessage } from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'

const comparison = {
  label: '回复对比',
  left: { label: '模型 A', content: '**优势**：回复简洁。' },
  right: { label: '模型 B', content: '**优势**：回复详尽，包含示例代码。' },
}
</script>

<template>
  <ComparisonMessage :comparison="comparison">
    <template #left="{ item }">
      <MarkdownRenderer :content="item.content" />
    </template>
    <template #right="{ item }">
      <MarkdownRenderer :content="item.content" />
    </template>
  </ComparisonMessage>
</template>
```

## 布局

- 默认横向双栏（`grid-template-columns: 1fr 1fr`），各侧独立滚动
- 窄屏（< 480px）自动降为单列纵向排列
- 双侧内容均为空时不渲染

## Slots

| 插槽    | Slot props                 | 说明                       |
| ------- | -------------------------- | -------------------------- |
| `left`  | `{ item: ComparisonItem }` | 左侧内容；不传时显示纯文本 |
| `right` | `{ item: ComparisonItem }` | 右侧内容；不传时显示纯文本 |
