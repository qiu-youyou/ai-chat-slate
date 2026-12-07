<script setup lang="ts">
import { onUnmounted } from 'vue'
import { withBase } from 'vitepress'
import { useChat } from '@aichatslate/core'
import type { Message } from '@aichatslate/core'
import { Button, ChatWindow, InputArea, MessageBubble, MessageList } from '@aichatslate/vue'
import { MarkdownRenderer } from '@aichatslate/markdown'
import DemoContainer from './DemoContainer.vue'
import { createPlaygroundAdapter, playgroundPrompts } from '../utils/mock-adapter'

const props = defineProps<{ preview?: boolean }>()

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
    content: '可以。实现 `ChatAdapter` 后，界面就能接收后端的流式回复。',
    createdAt: new Date(0),
  },
]

const { messages, isStreaming, error, send, abort, clear } = useChat(
  createPlaygroundAdapter(props.preview),
  {
    initialMessages: props.preview ? previewMessages : [],
    maxHistory: 20,
  },
)

onUnmounted(abort)
</script>

<template>
  <DemoContainer class="playground" :class="{ 'playground--preview': preview }">
    <div class="playground__bar">
      <span class="playground__status" role="status">
        {{ isStreaming ? '正在回复' : preview ? '对话预览' : '本地模拟对话' }}
      </span>
      <a v-if="preview" :href="withBase('/playground')">打开 Playground</a>
      <Button v-else variant="secondary" :disabled="!messages.length" @click="clear"
        >清空对话</Button
      >
    </div>
    <ChatWindow :height="preview ? '274px' : 'clamp(400px, 62dvh, 620px)'">
      <div v-if="!messages.length" class="playground__empty">
        <p>输入消息，或选择下方的回复示例。</p>
      </div>
      <MessageList v-else v-slot="{ message }" class="playground__messages" :messages="messages">
        <MessageBubble :message="message">
          <MarkdownRenderer v-if="message.role === 'assistant'" :content="message.content" />
          <template v-else>{{ message.content }}</template>
        </MessageBubble>
      </MessageList>
      <template #footer>
        <div class="playground__footer">
          <div
            v-if="!preview"
            class="demo-actions playground__prompts"
            aria-label="回复示例"
            role="group"
          >
            <Button
              v-for="{ label, prompt } in playgroundPrompts"
              :key="prompt"
              variant="secondary"
              :disabled="isStreaming"
              @click="send(prompt)"
            >
              {{ label }}
            </Button>
          </div>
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

.playground--preview {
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

.playground__prompts {
  margin-bottom: 10px;
}

.playground__prompts :deep(button) {
  min-height: 44px;
}

.playground__messages {
  max-height: 100%;
  overflow-y: auto;
}

.playground--preview :deep(.ai-bubble__content) {
  font-size: 14px;
}

.playground--preview :deep(.ai-markdown-html p) {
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
