<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import type { Message as ChatMessage } from '@ai-chat/core'
import { MarkdownRenderer } from '@ai-chat/markdown'
import {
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

defineProps<{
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
      :layout="message.attachments?.some((item) => item.type === 'image') ? 'grid' : 'inline'"
    />
    <MessageContent
      :thinking="message.role === 'assistant' ? message.metadata?.thinking?.join('') : undefined"
    >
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
        </div>
      </template>
      <template v-else>{{ message.content }}</template>
    </MessageContent>
  </Message>
</template>
