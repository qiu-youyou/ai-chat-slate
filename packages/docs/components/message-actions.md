# MessageActions

消息操作按钮组，提供复制、编辑、删除等预设操作。

## 基础用法

```vue
<script setup>
import { Message, MessageActions } from '@ai-chat/vue'
</script>

<template>
  <Message role="assistant">
    <template #default>
      <div>消息内容</div>
    </template>
    <template #actions>
      <MessageActions @copy="handleCopy" @retry="handleRetry" @delete="handleDelete" />
    </template>
  </Message>
</template>
```

## Props

| 属性    | 类型       | 默认值                        | 说明           |
| ------- | ---------- | ----------------------------- | -------------- |
| actions | `string[]` | `['copy', 'retry', 'delete']` | 显示的操作按钮 |

## Events

| 事件   | 参数 | 说明     |
| ------ | ---- | -------- |
| copy   | -    | 点击复制 |
| retry  | -    | 点击重试 |
| delete | -    | 点击删除 |
