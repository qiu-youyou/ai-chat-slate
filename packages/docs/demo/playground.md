# Playground

由内置 mock 适配器驱动的完整对话示例 —— 组件组合、流式输出、Markdown 渲染与中止控制的完整体验。

::: tip
替换 `createMockAdapter()` 为你自己的 `ChatAdapter` 实现，即可接入真实后端，组件层无需任何改动。
:::

<script setup>
import PlaygroundDemo from './PlaygroundDemo.vue'
</script>

<PlaygroundDemo />
