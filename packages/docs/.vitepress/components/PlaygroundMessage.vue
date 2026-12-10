<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import type { Message as ChatMessage, ThinkingInfo } from '@ai-chat/core'
import { MarkdownRenderer } from '@ai-chat/markdown'
import {
  ComparisonMessage,
  Message,
  MessageContent,
  MessageAttachments,
  ToolCall,
  ToolCallHeader,
  ToolCallContent,
  ToolCallInput,
  ToolCallOutput,
} from '@ai-chat/vue'
import '@ai-chat/markdown/math.css'
import { readRenderedReply } from '../utils/markdown-copy'
import { sampleIntro, sampleReplyId } from '../utils/playground-sessions'
import type { Feedback } from '../utils/playground-sessions'

const props = defineProps<{
  message: ChatMessage
  theme: 'light' | 'dark'
  feedback?: Feedback
  streaming: boolean
}>()
const emit = defineEmits<{
  copyReply: [text: string]
  copyCode: [success: boolean]
  feedback: [value: Feedback]
}>()
const body = ref<HTMLElement | null>(null)
const labels = { user: '你', assistant: 'Chatslate', system: '系统' }
const formatTime = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Shanghai',
})

// 优先用顶层 thinking 字段，降级兼容旧 metadata.thinking
const thinkingInfo = computed<ThinkingInfo | undefined>(() => {
  const msg = props.message
  if (msg.role !== 'assistant') return undefined
  if (msg.thinking) return msg.thinking
  if (msg.metadata?.thinking?.length) {
    return { content: msg.metadata.thinking.join(''), active: false }
  }
  return undefined
})

function copyReply() {
  if (!body.value) return
  emit('copyReply', readRenderedReply(body.value))
}
</script>

<template>
  <Message
    :from="message.role"
    :aria-label="labels[message.role]"
    :feedback="feedback"
    :copy-disabled="!message.content"
    @copy.prevent="copyReply"
    @like="emit('feedback', 'like')"
    @dislike="emit('feedback', 'dislike')"
  >
    <template #header>
      {{ labels[message.role] }}
      <time :datetime="message.createdAt.toISOString()">{{
        formatTime.format(message.createdAt)
      }}</time>
    </template>
    <MessageAttachments
      :attachments="message.attachments"
      :clickable="true"
      :layout="message.attachments?.some((item) => item.type === 'image') ? 'grid' : 'inline'"
    />
    <MessageContent :thinking="thinkingInfo">
      <template v-if="message.role === 'assistant'">
        <div ref="body">
          <p v-if="message.id === sampleReplyId" class="sample-intro">{{ sampleIntro }}</p>
          <ToolCall v-if="message.id === sampleReplyId">
            <ToolCallHeader summary="已查看输入区结构" count="3 个文件" />
            <ToolCallContent>
              <ul>
                <li>ChatWindow.vue</li>
                <li>InputArea.vue</li>
                <li>chat-layout.css</li>
              </ul>
            </ToolCallContent>
          </ToolCall>
          <ToolCall
            v-for="(call, index) in message.metadata?.toolCalls"
            :key="call.id ?? index"
            :tool-call="call"
          >
            <ToolCallHeader />
            <ToolCallContent><ToolCallInput /><ToolCallOutput /></ToolCallContent>
          </ToolCall>
          <MarkdownRenderer
            v-if="message.content"
            :content="
              message.id === sampleReplyId
                ? message.content.slice(sampleIntro.length).trimStart()
                : message.content
            "
            :theme="theme === 'dark' ? 'github-dark' : 'github-light'"
            :copy-feedback="false"
            :streaming="streaming"
            :mermaid-preview-url="withBase('/mermaid-preview.html')"
            :mermaid-theme="theme"
            math
            @copy="emit('copyCode', $event)"
          />
          <ComparisonMessage
            v-if="message.comparison"
            :comparison="message.comparison"
            style="margin-top: 10px"
          >
            <template #left>
              <MarkdownRenderer
                :content="message.comparison.left.content"
                :theme="theme === 'dark' ? 'github-dark' : 'github-light'"
                :copy-feedback="false"
              />
            </template>
            <template #right>
              <MarkdownRenderer
                :content="message.comparison.right.content"
                :theme="theme === 'dark' ? 'github-dark' : 'github-light'"
                :copy-feedback="false"
              />
            </template>
            <template #left-footer>
              <button class="comparison-vote-btn" type="button" @click="emit('feedback', 'like')">
                喜欢这个
              </button>
            </template>
            <template #right-footer>
              <button class="comparison-vote-btn" type="button" @click="emit('feedback', 'like')">
                喜欢这个
              </button>
            </template>
          </ComparisonMessage>
        </div>
      </template>
      <template v-else>{{ message.content }}</template>
    </MessageContent>
  </Message>
</template>

<style scoped>
.comparison-vote-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s,
    border-color 0.15s;
}
.comparison-vote-btn:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}
</style>
