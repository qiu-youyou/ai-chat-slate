# Message 系列

`Message` 根据角色显示默认头像。助手消息默认提供复制、赞同和不赞同按钮。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <Message from="user">
      <MessageContent>你好，请帮我写一段代码。</MessageContent>
    </Message>
    <Message from="assistant">
      <MessageContent>好的，这是你要的代码示例。</MessageContent>
    </Message>
    <Message from="system">
      <MessageContent>对话已恢复。</MessageContent>
    </Message>
  </div>
</DemoContainer>

```vue
<script setup lang="ts">
import { Message, MessageContent } from '@ai-chat/vue'
import '@ai-chat/vue/style.css'
</script>

<template>
  <Message from="assistant">
    <MessageContent>好的，这是你要的代码示例。</MessageContent>
  </Message>
</template>
```

## API

| 属性               | 类型                          | 默认值  | 说明                             |
| ------------------ | ----------------------------- | ------- | -------------------------------- |
| `from`             | `MessageRole`                 | 必填    | 用户、助手或系统                 |
| `showActions`      | `boolean`                     | `true`  | 显示助手消息的默认按钮           |
| `copyDisabled`     | `boolean`                     | `false` | 禁用默认复制按钮                 |
| `v-model:feedback` | `'like' \| 'dislike' \| null` | —       | 当前反馈。再次点击同一按钮时清除 |

| 插槽      | 说明                                                      |
| --------- | --------------------------------------------------------- |
| `default` | 消息正文，可组合 `MessageContent` 和 `MessageAttachments` |
| `avatar`  | 替换默认头像                                              |
| `header`  | 显示名称和时间                                            |
| `actions` | 替换默认操作组                                            |

| 事件      | 说明                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `copy`    | 参数为 `MouseEvent`。默认复制正文的可见文本，可用 `@copy.prevent` 接管 |
| `like`    | 用户点击赞同                                                           |
| `dislike` | 用户点击不赞同                                                         |

`MessageContent` 默认从父级消息继承角色，也可以使用 `from` 单独指定角色。传入 `thinking` 可展示可折叠的分析过程。
