<script setup lang="ts">
import { computed, onUnmounted } from 'vue'
import { withBase } from 'vitepress'
import { useChat } from '@aichatslate/core'
import type { Message } from '@aichatslate/core'
import { ChatWindow, InputArea, MessageBubble, MessageList } from '@aichatslate/vue'
import { MarkdownRenderer } from '@aichatslate/markdown'
import '@aichatslate/markdown/math.css'
import DemoContainer from './DemoContainer.vue'
import { createPreviewAdapter } from '../utils/mock-adapter'

const previewMessages: Message[] = [
  {
    id: 'welcome-user',
    role: 'user',
    content: '这套组件能接入我的后端吗？',
    createdAt: new Date(0),
  },
  {
    id: 'welcome-assistant',
    role: 'assistant',
    content: '可以。实现 `ChatAdapter` 后，就能接收流式回复。发送「富文本」体验公式和图示。',
    createdAt: new Date(0),
  },
]

const { messages, isStreaming, error, send, abort } = useChat(createPreviewAdapter(), {
  initialMessages: previewMessages,
  maxHistory: 20,
})

const streamingMessageId = computed(() => {
  const last = messages.value.at(-1)
  return isStreaming.value && last?.role === 'assistant' ? last.id : undefined
})

onUnmounted(abort)
</script>

<template>
  <DemoContainer class="playground">
    <div class="playground__bar">
      <span class="playground__status" role="status">
        {{ isStreaming ? '正在回复' : '对话预览' }}
      </span>
      <a :href="withBase('/playground')">打开 Playground</a>
    </div>
    <ChatWindow height="274px">
      <div v-if="!messages.length" class="playground__empty">
        <p>输入消息，或选择下方的回复示例。</p>
      </div>
      <MessageList v-else v-slot="{ message }" class="playground__messages" :messages="messages">
        <MessageBubble :message="message">
          <MarkdownRenderer
            v-if="message.role === 'assistant'"
            :content="message.content"
            :streaming="message.id === streamingMessageId"
            :mermaid-preview-url="withBase('/mermaid-preview.html')"
            math
          />
          <template v-else>{{ message.content }}</template>
        </MessageBubble>
      </MessageList>
      <template #footer>
        <div class="playground__footer">
          <InputArea
            :disabled="isStreaming"
            placeholder="试着发送一条消息"
            @send="send"
            @abort="abort"
          />
          <p v-if="error" class="playground__error" role="alert">{{ error.message }}</p>
        </div>
      </template>
    </ChatWindow>
  </DemoContainer>
</template>

<style scoped>
.playground {
  --ai-chat-gap: 16px;
  --ai-chat-radius: 0;
  --ai-chat-input-radius: 10px;

  padding: 0;
  overflow: hidden;
  background: var(--ai-chat-bg, #fff);
}

.playground {
  --ai-chat-gap: 12px;
  --ai-chat-avatar-bg: var(--docs-demo-bubble, #eef3fa);
  --ai-chat-avatar-text-color: var(--vp-c-brand-1, #2353a3);

  margin: 0;
  border-color: var(--docs-preview-border, #d4e0f0);
  box-shadow: 0 12px 32px rgb(23 52 93 / 12%);
}

.playground__bar {
  display: flex;
  min-height: 56px;
  padding: 8px 16px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--ai-chat-border-color, #e5e7eb);
  font-size: 13px;
  font-weight: 600;
}

.playground__status {
  color: var(--ai-chat-text-color, #1f2328);
}

.playground__bar a {
  padding: 4px 0;
  color: var(--vp-c-brand-1, #2353a3);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.playground > :deep(.ai-chat-window) {
  border: 0;
}

.playground__empty {
  display: flex;
  height: 100%;
  padding: 16px;
  align-items: center;
  justify-content: center;
  color: var(--ai-chat-muted-color, #6b7280);
  text-align: center;
}

.playground__messages {
  min-height: 0;
}

.playground :deep(.ai-bubble__content) {
  font-size: 14px;
}

.playground :deep(.ai-markdown-html p) {
  margin: 0;
}

.playground__error {
  margin-top: 8px;
  color: var(--vp-c-danger-1, #dc2626);
}

@media (max-width: 480px) {
  .playground {
    --ai-chat-gap: 8px;
  }
}
</style>
