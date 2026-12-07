# ChatWindow

来自 `@aichatslate/vue` 的聊天布局容器。主体区域可滚动，底部插槽适合放输入区。

## 基础用法

<DemoContainer>
  <ChatWindow height="220px">
    <div style="padding: 12px">这里是消息区。</div>
    <template #footer>
      <div>这里是底部操作区。</div>
    </template>
  </ChatWindow>
</DemoContainer>

```vue
<script setup lang="ts">
import { ChatWindow } from '@aichatslate/vue'
import '@aichatslate/vue/style.css'
</script>

<template>
  <ChatWindow height="220px">
    <div style="padding: 12px">这里是消息区。</div>
    <template #footer>这里是底部操作区。</template>
  </ChatWindow>
</template>
```

## API

### Props

| 属性     | 类型     | 默认值   | 说明                                         |
| -------- | -------- | -------- | -------------------------------------------- |
| `height` | `string` | `'100%'` | CSS 高度。用百分比时，父容器需要有明确的高度 |

### Events

| 事件 | 参数 |
| ---- | ---- |
| —    | —    |

### Slots

| 插槽      | 参数 | 说明               |
| --------- | ---- | ------------------ |
| `default` | —    | 可滚动的主体区域   |
| `footer`  | —    | 主体下方的固定区域 |

### CSS Variables

| 变量                     | 作用               |
| ------------------------ | ------------------ |
| `--ai-chat-bg`           | 容器背景           |
| `--ai-chat-text-color`   | 容器文字           |
| `--ai-chat-border-color` | 外边框和底栏分隔线 |
| `--ai-chat-radius`       | 容器圆角           |
| `--ai-chat-gap`          | 底栏内边距         |
