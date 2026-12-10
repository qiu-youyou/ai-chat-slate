<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { useChat } from '@ai-chat/core'
import type { Message as ChatMessage } from '@ai-chat/core'
import {
  ChatWindow,
  ConversationEmpty,
  Message,
  MessageContent,
  MessageList,
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'
import '@ai-chat/markdown/math.css'
import DemoContainer from './DemoContainer.vue'
import { createPreviewAdapter } from '../utils/mock-adapter'

const { isDark } = useData()
const draft = ref('')

const previewMessages: ChatMessage[] = [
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
    <ChatWindow height="274px" class="playground__window" :dark-mode="isDark">
      <ConversationEmpty v-if="!messages.length" title="输入消息，开始对话" />
      <MessageList v-else v-slot="{ message }" :messages="messages">
        <Message :from="message.role">
          <MessageContent>
            <MarkdownRenderer
              v-if="message.role === 'assistant'"
              :content="message.content"
              :theme="isDark ? 'github-dark' : 'github-light'"
              :mermaid-theme="isDark ? 'dark' : 'light'"
              :streaming="message.id === streamingMessageId"
              :mermaid-preview-url="withBase('/mermaid-preview.html')"
              math
            />
            <template v-else>{{ message.content }}</template>
          </MessageContent>
        </Message>
      </MessageList>
      <template #footer>
        <div class="playground__footer">
          <PromptInput
            v-model="draft"
            :status="isStreaming ? 'streaming' : 'ready'"
            @send="send"
            @abort="abort"
          >
            <PromptInputBody
              ><PromptInputTextarea placeholder="试着发送一条消息"
            /></PromptInputBody>
            <PromptInputFooter><PromptInputSubmit /></PromptInputFooter>
          </PromptInput>
          <p v-if="error" class="playground__error" role="alert">{{ error.message }}</p>
        </div>
      </template>
    </ChatWindow>
  </DemoContainer>
</template>

<style scoped>
.playground {
  padding: 0;
  overflow: hidden;
  background: var(--ai-chat-bg, #fff);
}

.playground {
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

.playground__window {
  --ai-chat-border-color: transparent;
  --ai-chat-radius: 0;
}

.playground__error {
  margin-top: 8px;
  color: var(--vp-c-danger-1, #dc2626);
}
</style>
