<script setup lang="ts">
import { computed } from 'vue'
import { createMockAdapter, useChat } from '@aichatslate/core'
import { ChatWindow, InputArea, MessageBubble, MessageList, StreamText } from '@aichatslate/vue'
import { MarkdownRenderer } from '@aichatslate/markdown'

const reply = [
  '你好！我是 **AI Chatslate** 的 playground 演示。',
  '',
  '当前对话由内置的 `createMockAdapter` 驱动，接入真实后端只需替换为自己的 `ChatAdapter` 实现。',
  '',
  '试试这些 Markdown 能力：',
  '',
  '- **加粗**与*斜体*',
  '- [链接](https://example.com)',
  '- 代码高亮：',
  '',
  '```ts',
  'const adapter: ChatAdapter = {',
  '  async *sendMessage(options) {',
  '    yield { type: "text", content: "流式输出" }',
  '  },',
  '}',
  '```',
  '',
  '发送消息体验流式打字机效果，流式过程中可点击「停止」中断。',
].join('\n')

const adapter = createMockAdapter({ reply, delay: 25, chunkSize: 2 })
const { messages, isStreaming, error, send, abort, clear } = useChat(adapter, {
  maxHistory: 20,
})

const streaming = computed(() => isStreaming.value)
</script>

<template>
  <div class="playground">
    <ChatWindow height="520px">
      <MessageList v-slot="{ message }" :messages="messages">
        <MessageBubble :message="message">
          <template v-if="message.role === 'assistant'">
            <MarkdownRenderer v-if="message.content" :content="message.content" />
            <StreamText v-else stream="" />
          </template>
          <template v-else>{{ message.content }}</template>
        </MessageBubble>
      </MessageList>
      <template #footer>
        <div class="playground__footer">
          <InputArea :disabled="streaming" @send="send" @abort="abort" />
          <button class="playground__clear" type="button" @click="clear">清空对话</button>
        </div>
      </template>
    </ChatWindow>
    <p v-if="error" class="playground__error">出错了：{{ error.message }}</p>
  </div>
</template>

<style scoped>
.playground__footer {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}

.playground__footer > :first-child {
  flex: 1;
}

.playground__clear {
  height: 40px;
  padding: 0 12px;
  font-size: 13px;
  border: 1px solid var(--vp-c-border, #e5e7eb);
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}

.playground__error {
  margin-top: 8px;
  color: #dc2626;
  font-size: 13px;
}
</style>
