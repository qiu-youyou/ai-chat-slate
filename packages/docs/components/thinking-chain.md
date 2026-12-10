# ThinkingChain

渲染结构化多步骤思维链（RAG 检索 → 重排 → 生成这类分阶段过程），消费 `ThinkingInfo.steps` 数组。与 `ThinkingBlock` 是渐进增强关系：`ThinkingBlock` 管单块文本思考，`ThinkingChain` 管结构化步骤。

## Props

| 属性    | 类型             | 必填 | 说明                       |
| ------- | ---------------- | ---- | -------------------------- |
| `steps` | `ThinkingStep[]` | 否   | 多步骤思维链；为空时不渲染 |

## ThinkingStep

```ts
interface ThinkingStep {
  id: string
  label: string
  status: 'pending' | 'active' | 'complete' | 'error'
  content?: string
  error?: string
  duration?: number
}
```

## 步骤四态

| 状态       | 展示                        |
| ---------- | --------------------------- |
| `pending`  | 灰色圆圈，等待执行          |
| `active`   | accent 色脉冲，正在执行     |
| `complete` | 绿色对勾，渐入              |
| `error`    | 红色叹号，显示 `step.error` |

## 基础用法

```vue
<script setup>
import { ThinkingChain } from '@ai-chat/vue'
const steps = [
  { id: '1', label: '检索知识库', status: 'complete', duration: 320 },
  { id: '2', label: '重排结果', status: 'active' },
  { id: '3', label: '生成回答', status: 'pending' },
]
</script>

<template>
  <ThinkingChain :steps="steps" />
</template>
```

## 与 ThinkingBlock 组合

在消息中先渲染 ThinkingChain（若有 steps），再渲染 ThinkingBlock（文本思考）：

```vue
<template>
  <ThinkingChain v-if="info.steps?.length" :steps="info.steps" />
  <ThinkingBlock :info="info" />
</template>
```
