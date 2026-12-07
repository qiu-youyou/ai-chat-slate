<script setup lang="ts">
import { computed, onUnmounted } from 'vue'
import { createMockAdapter, useChat } from '@aichatslate/core'

const { messages, isStreaming, send, abort, clear } = useChat(
  createMockAdapter({ reply: '文本正在逐段到达。\n换行也会保留。', delay: 70, chunkSize: 1 }),
)
const stream = computed(() => messages.value.find((message) => message.role === 'assistant')?.content ?? '')

function replay() {
  clear()
  void send('播放一段文本')
}

onUnmounted(abort)
</script>

# StreamText

来自 `@aichatslate/vue` 的纯文本显示组件，保留换行，可在接收回复时显示闪烁光标。适配器提供增量，调用方把已收到的完整文本传给 `stream`。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <StreamText :stream="stream || '点击播放，查看逐段输出。'" :show-cursor="isStreaming" />
    <div class="demo-actions">
      <Button :disabled="isStreaming" @click="replay">播放流式文本</Button>
    </div>
  </div>
</DemoContainer>

```vue
<StreamText :stream="message.content" :show-cursor="isStreaming" />
```

## API

### Props

| 属性         | 类型      | 默认值 | 说明             |
| ------------ | --------- | ------ | ---------------- |
| `stream`     | `string`  | 必填   | 当前已接收的文本 |
| `showCursor` | `boolean` | `true` | 显示闪烁光标     |

### Events

| 事件 | 参数 |
| ---- | ---- |
| —    | —    |

### Slots

| 插槽 | 参数 |
| ---- | ---- |
| —    | —    |

### CSS Variables

| 变量                | 作用     |
| ------------------- | -------- |
| `--ai-chat-primary` | 光标颜色 |
