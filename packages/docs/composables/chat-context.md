<script setup lang="ts">
import { createMockAdapter, useChat } from '@ai-chat/core'
import { provideChat, useChatContext } from '@ai-chat/vue'

const adapter = createMockAdapter({ reply: '这是共享的对话实例。', chunkSize: 2, delay: 50 })
const chat = useChat(adapter)

provideChat(chat)

const injectedChat = useChatContext()
const { messages, isStreaming, send } = injectedChat || {}
</script>

# 对话上下文

`provideChat` 和 `useChatContext` 用于在 Vue 组件树中共享 `useChat` 实例。

## 使用场景

`useChat` 返回的是独立的对话实例。多数情况下，每个对话各自创建实例即可：

```ts
// 组件 A
const chatA = useChat(adapterA)

// 组件 B
const chatB = useChat(adapterB)
```

但在以下场景需要共享实例：

- 父组件管理对话状态，多个子组件需要访问同一对话
- 输入框和消息列表分离在不同组件中
- 需要在组件树深层访问顶层的对话实例

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <div class="demo-actions">
      <Button 
        :disabled="isStreaming" 
        @click="send?.('provideChat 和 useChatContext 如何配合使用？')"
      >
        发送示例消息
      </Button>
    </div>
    <p v-if="injectedChat" role="status">
      {{ isStreaming ? '正在接收' : '已就绪' }} / 消息数：{{ messages?.length ?? 0 }}
    </p>
    <MessageList v-if="messages?.length" :messages="messages" />
  </div>
</DemoContainer>

**父组件**（提供实例）：

```vue
<script setup lang="ts">
import { useChat } from '@ai-chat/core'
import { provideChat } from '@ai-chat/vue'

const chat = useChat(adapter)
provideChat(chat)
</script>

<template>
  <div>
    <MessageList />
    <InputArea />
  </div>
</template>
```

**子组件**（消费实例）：

```vue
<script setup lang="ts">
import { useChatContext } from '@ai-chat/vue'

const chat = useChatContext()
// chat 为 null 表示未提供，否则就是父组件传入的实例
</script>
```

## API

### provideChat

```ts
function provideChat(chat: ChatState): void
```

在当前组件提供 `useChat` 实例，所有后代组件都可以通过 `useChatContext()` 访问。

**参数：**

- `chat` — `useChat()` 的返回值

**使用限制：**

- 必须在组件的 `setup` 中调用
- 一个组件树中可以多次调用，子组件会获取最近的实例

### useChatContext

```ts
function useChatContext(): ChatState | null
```

注入最近的 `provideChat` 提供的实例。

**返回值：**

- `ChatState` — 对话实例，包含 `messages`、`send`、`abort` 等
- `null` — 组件树中未找到提供的实例

### ChatContextKey

```ts
const ChatContextKey: InjectionKey<ChatState>
```

注入键常量，可用于手动 `provide` / `inject`：

```ts
import { provide, inject } from 'vue'
import { ChatContextKey } from '@ai-chat/vue'

// 等价于 provideChat(chat)
provide(ChatContextKey, chat)

// 等价于 useChatContext()
const chat = inject(ChatContextKey, null)
```

## 实例隔离

`provideChat` 是基于 Vue 的 `provide/inject` 机制，不同组件树的实例互相隔离：

```vue
<template>
  <!-- 对话 A -->
  <div>
    <ChatA /> <!-- 内部 provideChat(chatA) -->
  </div>
  
  <!-- 对话 B -->
  <div>
    <ChatB /> <!-- 内部 provideChat(chatB) -->
  </div>
</template>
```

`ChatA` 和 `ChatB` 各自的子组件只能访问到对应的实例，不会相互影响。

## 配合组件使用

### Conversation 组件

`Conversation` 组件内部使用了 `provideChat`，所以在它内部的自定义插槽中可以直接使用 `useChatContext()`：

```vue
<template>
  <Conversation :chat="chat">
    <template #input>
      <CustomInput />
    </template>
  </Conversation>
</template>
```

```vue
<!-- CustomInput.vue -->
<script setup lang="ts">
import { useChatContext } from '@ai-chat/vue'

const chat = useChatContext()
// 可以直接访问 chat.send, chat.isStreaming 等
</script>
```

### 消息列表和输入框分离

```vue
<script setup lang="ts">
import { useChat } from '@ai-chat/core'
import { provideChat, MessageList, PromptInput } from '@ai-chat/vue'

const chat = useChat(adapter)
provideChat(chat)
</script>

<template>
  <div class="chat-layout">
    <MessageList /> <!-- 自动从上下文获取 messages -->
    <PromptInput /> <!-- 自动从上下文获取 send -->
  </div>
</template>
```
