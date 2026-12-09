# MessageActions

消息操作按钮组，提供复制、重试、删除等操作。

## 基础用法

<DemoContainer>
  <Message from="assistant">
    <MessageContent>这是一条 AI 回复的消息。鼠标悬停显示操作按钮。</MessageContent>
    <MessageActions>
      <MessageAction label="复制">📋</MessageAction>
      <MessageAction label="重试">🔄</MessageAction>
      <MessageAction label="删除">🗑️</MessageAction>
    </MessageActions>
  </Message>
</DemoContainer>

```vue
<script setup lang="ts">
import { Message, MessageContent, MessageActions, MessageAction } from '@ai-chat/vue'
</script>

<template>
  <Message from="assistant">
    <MessageContent>消息内容</MessageContent>
    <MessageActions>
      <MessageAction label="复制" @click="handleCopy">📋</MessageAction>
      <MessageAction label="重试" @click="handleRetry">🔄</MessageAction>
    </MessageActions>
  </Message>
</template>
```

## API

### MessageActions

作为操作按钮容器，通常配合 `MessageAction` 使用。

| 插槽名  | 说明         |
| ------- | ------------ |
| default | 操作按钮列表 |

### MessageAction

单个操作按钮组件。

| 属性  | 类型     | 默认值 | 说明                           |
| ----- | -------- | ------ | ------------------------------ |
| label | `string` | —      | 按钮的无障碍名称和提示（必填） |

| 事件名 | 参数 | 说明     |
| ------ | ---- | -------- |
| click  | -    | 点击按钮 |
