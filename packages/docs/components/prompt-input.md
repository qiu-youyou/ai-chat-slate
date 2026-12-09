# PromptInput 系列

可组合的富输入系统，包含 8 个子组件：

- **PromptInput** — 外层容器，provide 输入上下文
- **PromptInputTextarea** — 自适应高度输入框（Enter 发送 / Shift+Enter 换行）
- **PromptInputSubmit** — 发送/停止按钮
- **PromptInputBody** — 输入行容器
- **PromptInputFooter** — 底部工具栏容器
- **PromptInputTools** — 工具按钮组
- **PromptInputButton** — 单个工具按钮
- **PromptInputHeader** — 顶部附件预览区域

## 基础用法

<DemoContainer>
  <PromptInput>
    <PromptInputTextarea placeholder="输入消息..." />
    <PromptInputSubmit />
    <template #footer>
      <PromptInputFooter>
        <template #tools>
          <PromptInputTools>
            <PromptInputButton label="上传">📎</PromptInputButton>
          </PromptInputTools>
        </template>
        <template #hint>
          <span style="color: var(--vp-c-text-2); font-size: 12px;">
            Enter 发送，Shift+Enter 换行
          </span>
        </template>
      </PromptInputFooter>
    </template>
  </PromptInput>
</DemoContainer>

```vue
<script setup lang="ts">
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
  PromptInputFooter,
  PromptInputTools,
  PromptInputButton,
} from '@ai-chat/vue'

const handleSend = (text: string) => {
  console.log('发送消息:', text)
}
</script>

<template>
  <PromptInput>
    <PromptInputTextarea placeholder="输入消息..." @send="handleSend" />
    <PromptInputSubmit />
    <template #footer>
      <PromptInputFooter>
        <template #tools>
          <PromptInputTools>
            <PromptInputButton label="上传">
              <!-- 图标 -->
            </PromptInputButton>
          </PromptInputTools>
        </template>
        <template #hint>
          <span>Enter 发送，Shift+Enter 换行</span>
        </template>
      </PromptInputFooter>
    </template>
  </PromptInput>
</template>
```

## API

### PromptInput

无 Props。provide 输入上下文给子组件。

| 插槽名  | 说明                          |
| ------- | ----------------------------- |
| default | 输入主体（Textarea + Submit） |
| footer  | 底部工具栏                    |

### PromptInputTextarea

| 属性名      | 类型     | 默认值                | 说明           |
| ----------- | -------- | --------------------- | -------------- |
| placeholder | `string` | `'Type a message...'` | 输入框占位文本 |

| 事件名 | 参数                | 说明              |
| ------ | ------------------- | ----------------- |
| send   | `(content: string)` | 用户按 Enter 提交 |

### PromptInputSubmit

无 Props。自动根据流式状态切换发送/停止图标。

### PromptInputButton

| 属性名 | 类型      | 默认值  | 说明                           |
| ------ | --------- | ------- | ------------------------------ |
| label  | `string`  | —       | 按钮的无障碍名称和提示（必填） |
| active | `boolean` | `false` | 激活状态                       |
