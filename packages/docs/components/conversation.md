# Conversation 系列

对话容器组件，提供滚动管理和自动吸底功能。包含 4 个子组件：

- **Conversation** — 根容器，provide 滚动上下文
- **ConversationContent** — 可滚动消息区，max-width 768px 居中
- **ConversationEmpty** — 欢迎屏（空对话占位）
- **ConversationScrollBtn** — 回到底部浮动按钮

## 基础用法

<script setup lang="ts">
import { ref } from 'vue'

const selectedPrompt = ref('')
const suggestions = [{ label: '解释 CSS Grid', prompt: '解释 CSS Grid 如何安排聊天界面。' }]
</script>

<DemoContainer>
  <Conversation style="height: 260px">
    <ConversationContent>
      <ConversationEmpty title="今天想聊什么？" :suggestions="suggestions" @suggest="selectedPrompt = $event">
        <p v-if="selectedPrompt" role="status">{{ selectedPrompt }}</p>
      </ConversationEmpty>
    </ConversationContent>
  </Conversation>
</DemoContainer>

```vue
<script setup lang="ts">
import { Conversation, ConversationContent, ConversationEmpty } from '@ai-chat/vue'

const emit = defineEmits<{ suggest: [prompt: string] }>()
const suggestions = [{ label: '解释 CSS Grid', prompt: '解释 CSS Grid 如何安排聊天界面。' }]
</script>

<template>
  <Conversation>
    <ConversationContent>
      <ConversationEmpty
        title="今天想聊什么？"
        :suggestions="suggestions"
        @suggest="emit('suggest', $event)"
      />
    </ConversationContent>
  </Conversation>
</template>
```

## 与 useChat 组合

```vue
<script setup lang="ts">
import { useChat } from '@ai-chat/core'
import {
  Conversation,
  ConversationContent,
  ConversationEmpty,
  Message,
  MessageContent,
} from '@ai-chat/vue'

const chat = useChat(adapter)
</script>

<template>
  <Conversation>
    <ConversationContent>
      <ConversationEmpty v-if="chat.messages.length === 0" title="有什么可以帮你的？" />

      <Message v-for="msg in chat.messages" :key="msg.id" :from="msg.role">
        <MessageContent>{{ msg.content }}</MessageContent>
      </Message>
    </ConversationContent>
  </Conversation>
</template>
```

## API

### Conversation

无 Props。作为容器使用，provide 滚动上下文给子组件。

### ConversationContent

| 插槽名  | 说明         |
| ------- | ------------ |
| default | 消息内容区域 |

### ConversationEmpty

| 属性          | 说明                                  |
| ------------- | ------------------------------------- |
| `title`       | 空状态标题                            |
| `description` | 描述文字                              |
| `icon`        | 替换默认图标的文本                    |
| `suggestions` | 由 `label` 和 `prompt` 组成的建议列表 |

点击建议时发出 `suggest` 事件，参数为对应的 `prompt`。可用 `icon` 和 `suggestions` 插槽分别定制图标和建议区，默认插槽用于补充空状态内容。

### ConversationScrollBtn

| 事件名 | 说明                 |
| ------ | -------------------- |
| click  | 用户点击回到底部按钮 |
