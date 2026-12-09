# Message 系列

消息渲染组件，包含头像、内容和操作按钮。包含 5 个子组件：

- **Message** — 消息项，根据 `from` 区分用户/助手样式
- **MessageContent** — 消息正文容器
- **MessageActions** — 操作按钮容器（hover 显示）
- **MessageAction** — 单个操作按钮
- **MessageAttachments** — 附件容器

## 基础用法

<DemoContainer>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <Message from="user">
      <MessageContent>你好，请帮我写一段代码</MessageContent>
    </Message>
    <Message from="assistant">
      <MessageContent>好的，这是你要的代码示例。</MessageContent>
      <MessageActions>
        <MessageAction label="复制">📋</MessageAction>
        <MessageAction label="重试">🔄</MessageAction>
      </MessageActions>
    </Message>
  </div>
</DemoContainer>

```vue
<script setup lang="ts">
import { Message, MessageContent, MessageActions, MessageAction } from '@ai-chat/vue'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <Message from="user">
      <MessageContent>你好，请帮我写一段代码</MessageContent>
    </Message>
    <Message from="assistant">
      <MessageContent>好的，这是你要的代码示例。</MessageContent>
      <MessageActions>
        <MessageAction label="复制" @click="handleCopy">
          <!-- 复制图标 -->
        </MessageAction>
      </MessageActions>
    </Message>
  </div>
</template>
```

## API

### Message

| 属性名 | 类型                                | 默认值 | 说明             |
| ------ | ----------------------------------- | ------ | ---------------- |
| from   | `'user' \| 'assistant' \| 'system'` | —      | 消息角色（必填） |

### MessageContent

无 Props。slot 放消息正文。

### MessageActions

无 Props。默认 `opacity: 0`，父级 `.ai-chat-message` hover 时显示。

### MessageAction

| 属性名 | 类型     | 默认值 | 说明                           |
| ------ | -------- | ------ | ------------------------------ |
| label  | `string` | —      | 按钮的无障碍名称和提示（必填） |

| 插槽名  | 说明          |
| ------- | ------------- |
| default | 按钮图标/内容 |

| 事件名 | 说明     |
| ------ | -------- |
| click  | 按钮点击 |
