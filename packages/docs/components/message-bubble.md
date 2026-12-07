<script setup lang="ts">
import type { Message } from '@aichatslate/core'

const user: Message = {
  id: 'user',
  role: 'user',
  content: '可以自定义头像吗？',
  createdAt: new Date(0),
}
const assistant: Message = {
  id: 'assistant',
  role: 'assistant',
  content: '可以，用 avatar 插槽替换。',
  createdAt: new Date(0),
}
</script>

# MessageBubble

来自 `@aichatslate/vue` 的单条消息气泡。用户消息靠右，助手和系统消息靠左。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <MessageBubble :message="user" />
    <MessageBubble :message="assistant">
      <template #avatar>助</template>
      <template #actions="{ message }">{{ message.role }}</template>
    </MessageBubble>
  </div>
</DemoContainer>

```vue
<MessageBubble :message="assistant">
  <template #avatar>助</template>
  <template #actions="{ message }">{{ message.role }}</template>
</MessageBubble>
```

## API

### Props

| 属性      | 类型      | 默认值 | 说明                   |
| --------- | --------- | ------ | ---------------------- |
| `message` | `Message` | 必填   | 消息内容、角色及元数据 |

### Events

| 事件 | 参数 |
| ---- | ---- |
| —    | —    |

### Slots

| 插槽      | 参数                   | 说明                                 |
| --------- | ---------------------- | ------------------------------------ |
| `default` | —                      | 气泡内容，默认显示 `message.content` |
| `avatar`  | —                      | 头像，默认显示角色标签               |
| `actions` | `{ message: Message }` | 气泡下方的操作区                     |

### CSS Variables

| 变量                                                           | 作用                         |
| -------------------------------------------------------------- | ---------------------------- |
| `--ai-chat-gap`                                                | 头像与气泡间距               |
| `--ai-chat-avatar-bg`、`--ai-chat-avatar-text-color`           | 头像背景和文字               |
| `--ai-chat-bubble-bg`、`--ai-chat-bubble-radius`               | 默认气泡背景和各角色气泡圆角 |
| `--ai-chat-user-bubble-bg`、`--ai-chat-user-bubble-text-color` | 用户气泡背景和文字           |
| `--ai-chat-system-bubble-bg`、`--ai-chat-system-text-color`    | 系统气泡背景和文字           |
| `--ai-chat-muted-color`                                        | 操作区文字                   |
