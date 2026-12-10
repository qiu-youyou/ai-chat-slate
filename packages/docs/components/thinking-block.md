# ThinkingBlock

渲染思考型模型（DeepSeek R1、Claude 等）的推理过程。接收 `ThinkingInfo` 对象，显示可展开/折叠的思考内容块，并在流式期间自动展开。

## Props

| 属性   | 类型           | 必填 | 说明                                                |
| ------ | -------------- | ---- | --------------------------------------------------- |
| `info` | `ThinkingInfo` | 是   | 思考过程信息（content / active / duration / steps） |

## 触发器文案三态

| 状态                                    | 文案                                             |
| --------------------------------------- | ------------------------------------------------ |
| `info.active === true`（流式中）        | "正在思考…"，图标呼吸动画                        |
| `info.active === false` 且有 `duration` | "已思考 X 秒"（< 10s 保留 1 位小数，≥ 10s 取整） |
| 其他                                    | "思考过程"                                       |

## 展开态逻辑

流式开始（`active → true`）时自动展开，结束后自动折叠。用户点击触发器后，展开/折叠完全归用户控制，不再受 `active` 变化影响。

## 基础用法

通常通过 `MessageContent` 的 `thinking` prop 自动渲染，不需要手动引入：

```vue
<script setup>
import { MessageContent } from '@ai-chat/vue'
const thinking = { content: '先确认用户意图…', active: false, duration: 3200 }
</script>

<template>
  <MessageContent :thinking="thinking">
    <p>这是回复正文。</p>
  </MessageContent>
</template>
```

如需独立使用：

```vue
<script setup>
import { ThinkingBlock } from '@ai-chat/vue'
const info = { content: '逐步推导…', active: false, duration: 8500 }
</script>

<template>
  <ThinkingBlock :info="info" />
</template>
```

## 无障碍

触发器是 `type="button"`，键盘可操作。`prefers-reduced-motion: reduce` 时关闭所有动画。
