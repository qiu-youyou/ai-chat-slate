<script setup lang="ts">
import { ref } from 'vue'
import type { Message } from '@aichatslate/core'

const messages = ref<Message[]>([
  { id: 'user-1', role: 'user', content: '安装后从哪里开始？', createdAt: new Date(0) },
  { id: 'assistant-1', role: 'assistant', content: '先用内置 mock 跑通一轮对话。', createdAt: new Date(0) },
])

function append() {
  messages.value.push({
    id: `assistant-${messages.value.length}`,
    role: 'assistant',
    content: '接下来把 mock 换成你的 ChatAdapter。',
    createdAt: new Date(),
  })
}
</script>

# MessageList

来自 `@aichatslate/vue` 的消息列表，默认把每条消息交给 MessageBubble 渲染。给列表自身设置可滚动高度后，新消息或最后一条消息的文本更新会触发滚动到底部。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <MessageList :messages="messages" style="max-height: 144px; overflow-y: auto" />
    <div class="demo-actions">
      <Button variant="secondary" @click="append">追加消息</Button>
    </div>
  </div>
</DemoContainer>

```vue
<MessageList :messages="messages" style="max-height: 144px; overflow-y: auto" />
```

用默认插槽渲染 Markdown 回复时，可以保留 MessageBubble 的头像和对齐样式。

```vue
<MessageList v-slot="{ message }" :messages="messages">
  <MessageBubble :message="message">
    <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
    <template v-else>{{ message.content }}</template>
  </MessageBubble>
</MessageList>
```

## API

### Props

| 属性       | 类型        | 默认值 | 说明                       |
| ---------- | ----------- | ------ | -------------------------- |
| `messages` | `Message[]` | 必填   | 用 `message.id` 标识每一项 |

### Events

| 事件 | 参数 |
| ---- | ---- |
| —    | —    |

### Slots

| 插槽      | 参数                                  | 说明                                   |
| --------- | ------------------------------------- | -------------------------------------- |
| `default` | `{ message: Message, index: number }` | 单条消息的渲染，默认使用 MessageBubble |

### CSS Variables

| 变量            | 作用                 |
| --------------- | -------------------- |
| `--ai-chat-gap` | 列表内边距和消息间距 |

默认消息样式的变量见 [MessageBubble](/components/message-bubble)。
