<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { Message } from '@aichatslate/core'
import MessageBubble from './MessageBubble.vue'

const props = defineProps<{ messages: Message[] }>()

const listEl = ref<HTMLElement | null>(null)

// 新消息或最后一条内容更新（流式）时自动滚到底部
watch(
  () => [props.messages.length, props.messages[props.messages.length - 1]?.content] as const,
  async () => {
    await nextTick()
    scrollToBottom()
  },
)

function scrollToBottom(): void {
  const el = listEl.value
  if (!el) return
  try {
    el.scrollTop = el.scrollHeight
  } catch {
    // 个别环境（如 jsdom）不支持滚动，安全忽略
  }
}
</script>

<template>
  <div ref="listEl" class="ai-message-list" role="log" aria-live="polite">
    <div v-for="(message, index) in messages" :key="message.id" class="ai-message-list__item">
      <slot :message="message" :index="index">
        <MessageBubble :message="message" />
      </slot>
    </div>
  </div>
</template>

<style scoped>
.ai-message-list {
  display: flex;
  flex-direction: column;
  gap: var(--ai-chat-gap, 12px);
  padding: var(--ai-chat-gap, 12px);
}

.ai-message-list__item {
  flex-shrink: 0;
}
</style>
