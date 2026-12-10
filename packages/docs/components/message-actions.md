# MessageActions

`Message` 自带操作组。需要自定义操作时，在 `actions` 插槽中组合 `MessageActions` 和 `MessageAction`。

## 基础用法

<DemoContainer>
  <Message from="assistant">
    <MessageContent>这是一条助手回复。</MessageContent>
    <template #actions>
      <MessageActions>
        <MessageAction label="重试" @click="() => {}" />
      </MessageActions>
    </template>
  </Message>
</DemoContainer>

```vue
<script setup lang="ts">
import { Message, MessageContent, MessageActions, MessageAction } from '@ai-chat/vue'

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <Message from="assistant">
    <MessageContent>这是一条助手回复。</MessageContent>
    <template #actions>
      <MessageActions>
        <MessageAction label="重试" @click="emit('retry')" />
      </MessageActions>
    </template>
  </Message>
</template>
```

## API

`MessageActions` 的默认插槽接收操作按钮。

| MessageAction 属性 | 类型      | 说明                             |
| ------------------ | --------- | -------------------------------- |
| `label`            | `string`  | 按钮的可见文案、无障碍名称和提示 |
| `disabled`         | `boolean` | 禁用按钮                         |
| `pressed`          | `boolean` | 切换按钮的选中状态               |

`MessageAction` 的默认插槽可以替换可见文案，点击时发出 `click` 事件。
