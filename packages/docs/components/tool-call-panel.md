# ToolCallPanel

工具调用面板组件，展示 AI 调用工具的完整过程和结果，包含状态标记和耗时信息。

## 基础用法

```vue
<script setup lang="ts">
import { ToolCallPanel } from '@ai-chat/vue'
import type { ToolCall } from '@ai-chat/core'

// 调用中状态
const callingTool: ToolCall = {
  id: 'call_1',
  name: 'search',
  arguments: '{"query":"Vue 3 composition API"}',
}

// 完成状态
const completedTool: ToolCall = {
  id: 'call_2',
  name: 'getWeather',
  arguments: '{"city":"北京"}',
  result: { temperature: 15, condition: '晴' },
  duration: 1200,
}

// 错误状态
const errorTool: ToolCall = {
  id: 'call_3',
  name: 'database_query',
  arguments: '{"table":"users"}',
  error: '连接超时',
  duration: 5000,
}
</script>

<template>
  <ToolCallPanel :tool-call="callingTool" />
  <ToolCallPanel :tool-call="completedTool" />
  <ToolCallPanel :tool-call="errorTool" />
</template>
```

## 状态自动识别

组件会根据 `ToolCall` 对象的属性自动判断状态：

| 条件                           | 状态标记 | 徽章颜色 |
| ------------------------------ | -------- | -------- |
| 有 `error` 属性                | 失败     | 红色     |
| 有 `result` 属性               | 完成     | 绿色     |
| 仅有 `id`、`name`、`arguments` | 调用中   | 黄色     |

## 折叠控制

```vue
<template>
  <!-- 默认折叠 -->
  <ToolCallPanel :tool-call="tool" />

  <!-- 默认展开 -->
  <ToolCallPanel :tool-call="tool" :default-open="true" />
</template>
```

## 自定义插槽

虽然 ToolCallPanel 是开箱即用的高级组件，但你可以使用底层组件自定义：

```vue
<script setup lang="ts">
import {
  ToolCall,
  ToolCallHeader,
  ToolCallContent,
  ToolCallInput,
  ToolCallOutput,
} from '@ai-chat/vue'
</script>

<template>
  <ToolCall :tool-call="myTool">
    <ToolCallHeader>
      <!-- 自定义标题内容 -->
    </ToolCallHeader>
    <ToolCallContent>
      <ToolCallInput />
      <ToolCallOutput />
    </ToolCallContent>
  </ToolCall>
</template>
```

## 数据类型

```typescript
interface ToolCall {
  id: string
  name?: string
  arguments: string // JSON 字符串
  result?: unknown
  error?: string
  duration?: number // 毫秒
  metadata?: Record<string, unknown>
}
```

## API

### Props

| 属性名       | 类型                         | 默认值  | 说明                 |
| ------------ | ---------------------------- | ------- | -------------------- |
| tool-call    | `ToolCall \| LegacyToolCall` | —       | 工具调用数据（必填） |
| default-open | `boolean`                    | `false` | 是否默认展开         |

## 样式定制

使用 CSS 变量自定义样式：

```css
.ai-chat-tool-call-panel {
  --ai-chat-tool-bg: #f8f9fa;
  --ai-chat-border-color: #dee2e6;
  --ai-chat-muted-color: #6c757d;
  --ai-chat-hover-bg: rgba(128, 128, 128, 0.15);
}
```

## 使用场景

### 在消息中展示工具调用

```vue
<script setup lang="ts">
import { MessageList, MessageBubble, ToolCallPanel } from '@ai-chat/vue'
import type { Message } from '@ai-chat/core'

const messages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: '正在查询天气信息...',
    metadata: {
      toolCalls: [
        {
          id: 'call_1',
          name: 'getWeather',
          arguments: '{"city":"上海"}',
          result: { temp: 20, condition: '多云' },
          duration: 800,
        },
      ],
    },
    createdAt: new Date(),
  },
]
</script>

<template>
  <MessageList :messages="messages">
    <template #message="{ message }">
      <MessageBubble :role="message.role">
        {{ message.content }}
        <ToolCallPanel
          v-for="tool in message.metadata?.toolCalls"
          :key="tool.id"
          :tool-call="tool"
        />
      </MessageBubble>
    </template>
  </MessageList>
</template>
```

## 相关组件

- [ToolCall](/components/tool-call) - 底层工具调用容器
- [StatusBadge](/components/status-badge) - 状态徽章组件
