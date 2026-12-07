<script setup lang="ts">
import { onUnmounted } from 'vue'
import { createMockAdapter, useChat } from '@aichatslate/core'

const { messages, isStreaming, send, abort } = useChat(
  createMockAdapter({ reply: '收到了。现在可以继续输入下一条消息。', delay: 90, chunkSize: 1 }),
)

onUnmounted(abort)
</script>

# InputArea

来自 `@aichatslate/vue` 的消息输入区。Enter 发送，Shift+Enter 换行。输入法正在组合文字时，Enter 用于确认候选词。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <InputArea :disabled="isStreaming" @send="send" @abort="abort" />
    <MessageList v-if="messages.length" :messages="messages" style="max-height: 176px; overflow-y: auto" />
  </div>
</DemoContainer>

```vue
<InputArea :disabled="isStreaming" @send="send" @abort="abort" />
```

把 `useChat` 的流式状态传给 `disabled`。回复进行中，输入框暂时禁用，发送按钮切换为停止按钮。

## API

### Props

| 属性          | 类型      | 默认值                                     | 说明                   |
| ------------- | --------- | ------------------------------------------ | ---------------------- |
| `disabled`    | `boolean` | `false`                                    | 禁用输入，显示停止按钮 |
| `placeholder` | `string`  | `'输入消息，Enter 发送，Shift+Enter 换行'` | 输入提示               |

### Events

| 事件    | 参数              | 说明                         |
| ------- | ----------------- | ---------------------------- |
| `send`  | `content: string` | 发送去除首尾空白后的非空消息 |
| `abort` | —                 | 点击停止时触发               |

### Slots

| 插槽      | 参数 | 说明                   |
| --------- | ---- | ---------------------- |
| `prepend` | —    | 输入框前的自定义操作区 |

### CSS Variables

| 变量                                           | 作用                         |
| ---------------------------------------------- | ---------------------------- |
| `--ai-chat-input-bg`、`--ai-chat-input-radius` | 输入区背景和圆角             |
| `--ai-chat-border-color`                       | 输入区边框和停止按钮背景     |
| `--ai-chat-primary`                            | 发送按钮背景和输入框焦点描边 |
| `--ai-chat-text-color`                         | 输入文字和停止按钮文字       |
| `--ai-chat-user-bubble-text-color`             | 发送按钮文字                 |
