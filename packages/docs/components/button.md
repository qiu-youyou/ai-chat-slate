<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
</script>

# Button

来自 `@aichatslate/vue` 的原生按钮封装，支持主操作、次操作和表单提交。

## 基础用法

<DemoContainer>
  <div class="demo-actions">
    <Button @click="count++">点击次数：{{ count }}</Button>
    <Button variant="secondary" :disabled="count === 0" @click="count = 0">重置</Button>
  </div>
</DemoContainer>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@aichatslate/vue'
import '@aichatslate/vue/style.css'

const count = ref(0)
</script>

<template>
  <Button @click="count++">点击次数：{{ count }}</Button>
  <Button variant="secondary" :disabled="count === 0" @click="count = 0">重置</Button>
</template>
```

## API

### Props

| 属性       | 类型                              | 默认值      | 说明               |
| ---------- | --------------------------------- | ----------- | ------------------ |
| `variant`  | `'primary' \| 'secondary'`        | `'primary'` | 主操作或次操作样式 |
| `type`     | `'button' \| 'submit' \| 'reset'` | `'button'`  | 原生按钮类型       |
| `disabled` | `boolean`                         | `false`     | 禁用按钮           |

### Events

| 事件    | 参数                | 说明             |
| ------- | ------------------- | ---------------- |
| `click` | `event: MouseEvent` | 传递原生点击事件 |

### Slots

| 插槽      | 参数 | 说明     |
| --------- | ---- | -------- |
| `default` | —    | 按钮内容 |

### CSS Variables

| 变量                                                                   | 作用                   |
| ---------------------------------------------------------------------- | ---------------------- |
| `--ai-chat-button-radius`                                              | 按钮圆角               |
| `--ai-chat-primary`                                                    | 主按钮背景和焦点描边   |
| `--ai-chat-user-bubble-text-color`                                     | 主按钮文字             |
| `--ai-chat-text-color`、`--ai-chat-input-bg`、`--ai-chat-border-color` | 次按钮文字、背景和边框 |
