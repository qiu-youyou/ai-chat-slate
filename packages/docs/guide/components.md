---
search: false
---

# 组件一览

聊天组件由 `@ai-chat/vue` 提供，富文本组件由 `@ai-chat/markdown` 提供。

## 组合聊天界面

[打开 Playground](/playground) 查看会话、附件和工具结果的完整示例。以下组件由 `@ai-chat/vue` 具名导出。

用 `PromptInputFilePicker` 提供图片和文件入口，用 `PromptInputAttachmentList` 显示待发文件。添加时显示本地预览，发送时才调用应用提供的上传函数。 [输入区与附件用法](/components/prompt-input)

| 组件                                                                                                                                                            | 用法                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Conversation`、`ConversationContent`、`ConversationEmpty`、`ConversationScrollBtn`                                                                             | 用 `ConversationContent` 滚动消息。默认跟随底部，用户上翻后可用 `ConversationScrollBtn` 返回。根组件暴露 `scrollToTop()` 和 `scrollToBottom()`。 |
| `Message`、`MessageContent`、`MessageActions`、`MessageAction`、`MessageAttachments`                                                                            | 为 `Message` 传入 `from`，通过 `avatar`、`header` 和 `actions` 插槽组合消息。使用 `MessageAction` 的 `label` 和 `pressed` 表达操作及选中状态。   |
| `PromptInput`、`PromptInputHeader`、`PromptInputBody`、`PromptInputTextarea`、`PromptInputFooter`、`PromptInputTools`、`PromptInputButton`、`PromptInputSubmit` | 用 `v-model` 保存草稿，`status` 控制发送或停止。表单发出 `send(text, attachments?)` 与 `abort()`。                                               |
| `Attachments`、`Attachment`、`AttachmentPreview`、`AttachmentInfo`、`AttachmentRemove`、`AttachmentEmpty`                                                       | 将 core 附件数据传给 `Attachment`，用 `Attachments layout` 选择 `inline`、`grid` 或 `list`。草稿场景可处理 `AttachmentRemove` 的 `remove` 事件。 |
| `ToolCall`、`ToolCallHeader`、`ToolCallContent`、`ToolCallInput`、`ToolCallOutput`                                                                              | 将 `message.metadata.toolCalls` 中的单项传给 `ToolCall` 的 `toolCall`。使用调用 ID 作为 Vue key，参数和结果更新时保留展开状态。                  |
| `Shimmer`                                                                                                                                                       | 在等首段输出时包裹提示文字。支持 `as` 和毫秒 `duration`，浏览器开启减少动态效果时静态显示。                                                      |

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { createMockAdapter, useChat } from '@ai-chat/core'
import {
  Conversation,
  ConversationContent,
  ConversationScrollBtn,
  Message,
  MessageContent,
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@ai-chat/vue'
import '@ai-chat/vue/style.css'

const draft = ref('')
const { messages, isStreaming, send, abort } = useChat(createMockAdapter())
</script>

<template>
  <Conversation style="height: 360px">
    <ConversationContent>
      <Message v-for="message in messages" :key="message.id" :from="message.role">
        <MessageContent>{{ message.content }}</MessageContent>
      </Message>
    </ConversationContent>
    <ConversationScrollBtn />
  </Conversation>
  <PromptInput
    v-model="draft"
    :status="isStreaming ? 'streaming' : 'ready'"
    @send="send"
    @abort="abort"
  >
    <PromptInputTextarea placeholder="输入消息…" />
    <PromptInputSubmit />
  </PromptInput>
</template>
```

## ChatWindow

[查看 Conversation 系列的实时示例与 API](/components/conversation)

布局容器，管理整体高度。消息区放在默认插槽，输入区放在 `footer` 插槽。

| Prop     | 类型     | 默认值   | 说明                   |
| -------- | -------- | -------- | ---------------------- |
| `height` | `string` | `'100%'` | 容器高度，如 `'600px'` |

插槽：`default`（消息区）、`footer`（输入区）。

## MessageList

[查看 ConversationContent 的滚动与跟随用法](/components/conversation#conversationcontent)

消息列表。受到容器高度约束时，列表跟随底部更新。向上滚动可暂停跟随。

| Prop       | 类型        | 说明                                |
| ---------- | ----------- | ----------------------------------- |
| `messages` | `Message[]` | 消息数组（`useChat` 的 `messages`） |

插槽：`default`（作用域：`message`、`index`），未提供时回退渲染 `MessageBubble`。

> 虚拟滚动在路线图中，当前阶段为常规渲染。

## MessageBubble

[查看 Message 系列的实时示例与 API](/components/message)

单条消息气泡，按 `role` 区分样式（用户右对齐、助手左对齐）。

| Prop      | 类型      | 说明     |
| --------- | --------- | -------- |
| `message` | `Message` | 消息对象 |

插槽：`default`（内容）、`avatar`（头像）、`actions`（操作按钮，作用域：`message`）。

## Button

[查看实时示例与 API](/components/button)

基于原生 `<button>`，按钮内容通过默认插槽传入。`variant` 支持 `primary`（默认）和 `secondary`，`disabled` 默认关闭。默认类型为 `button`，在表单中可显式指定 `type="submit"` 或 `type="reset"`。普通点击通过 `click` 事件传递原生 `MouseEvent`。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@ai-chat/vue'

const count = ref(0)
</script>

<template>
  <Button @click="count++">点击次数：{{ count }}</Button>
  <Button variant="secondary" :disabled="count === 0" @click="count = 0">重置</Button>
</template>
```

## InputArea

[查看 PromptInput 系列的实时示例与 API](/components/prompt-input)

输入框 + 发送/停止按钮。

| Prop          | 类型      | 默认值                                     | 说明                                          |
| ------------- | --------- | ------------------------------------------ | --------------------------------------------- |
| `disabled`    | `boolean` | `false`                                    | 流式响应期间置为 `true`，此时显示「停止」按钮 |
| `placeholder` | `string`  | `'输入消息，Enter 发送，Shift+Enter 换行'` | 占位文案                                      |

事件：`send(content)`、`abort()`。插槽：`prepend`（附件区域，Phase 2）。

`InputArea` 的兼容行为为 `Enter` 发送、`Shift+Enter` 换行。新的接入示例使用 `PromptInput`，默认 `Enter` 换行。

## StreamText

[查看实时示例与 API](/components/stream-text)

流式文本展示，附带打字机光标。

| Prop         | 类型      | 默认值 | 说明             |
| ------------ | --------- | ------ | ---------------- |
| `stream`     | `string`  | —      | 当前已接收的文本 |
| `showCursor` | `boolean` | `true` | 是否显示光标     |

## Markdown 组件（@ai-chat/markdown）

[MarkdownRenderer](/components/markdown-renderer) · [CodeBlock](/components/code-block)

| 组件               | 说明                                                 |
| ------------------ | ---------------------------------------------------- |
| `MarkdownRenderer` | Markdown 渲染，代码块自动交给 `CodeBlock`            |
| `CodeBlock`        | 代码块 + Shiki 语法高亮，`language` / `theme` 可配置 |

## 状态共享

`useChat` 返回组件级状态，不依赖 Pinia。多个对话各自独立创建实例即可；如需在组件树内共享，可使用 `provideChat` / `useChatContext`：

```ts
import { provideChat, useChatContext } from '@ai-chat/vue'

// 上层组件 setup 中
provideChat(chat)

// 任意后代组件 setup 中
const chat = useChatContext()
```
