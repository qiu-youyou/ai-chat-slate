# ConversationScrollBtn

滚动到底部按钮，当消息列表未滚动到底部时显示。

## 基础用法

<DemoContainer>
  <div style="height: 300px; border-radius: 12px; overflow: hidden; border: 1px solid var(--vp-c-divider);">
    <Conversation>
      <ConversationContent>
        <Message v-for="i in 20" :key="i" from="assistant">
          <MessageContent>这是第 {{ i }} 条消息</MessageContent>
        </Message>
      </ConversationContent>
      <ConversationScrollBtn />
    </Conversation>
  </div>
</DemoContainer>

```vue
<script setup lang="ts">
import { Conversation, ConversationContent, ConversationScrollBtn } from '@ai-chat/vue'
</script>

<template>
  <Conversation>
    <ConversationContent>
      <!-- 消息列表 -->
    </ConversationContent>
    <ConversationScrollBtn />
  </Conversation>
</template>
```

## API

### Props

无。自动检测滚动状态。

### 插槽

| 名称    | 说明                             |
| ------- | -------------------------------- |
| default | 按钮内容（默认显示向下箭头图标） |
