# ConversationScrollBtn

滚动到底部按钮，当消息列表未滚动到底部时显示。

## 基础用法

```vue
<script setup>
import { Conversation, ConversationScrollBtn } from '@ai-chat/vue'
</script>

<template>
  <Conversation>
    <!-- 消息列表 -->
    <ConversationScrollBtn />
  </Conversation>
</template>
```

## Props

| 属性 | 类型 | 默认值 | 说明             |
| ---- | ---- | ------ | ---------------- |
| -    | -    | -      | 自动检测滚动状态 |

## 插槽

| 名称    | 说明                             |
| ------- | -------------------------------- |
| default | 按钮内容（默认显示向下箭头图标） |
