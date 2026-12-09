<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { withBase } from 'vitepress'
import {
  Attachment,
  Attachments,
  Button,
  Conversation,
  ConversationContent,
  ConversationScrollBtn,
  Message,
  MessageAction,
  MessageActions,
  MessageBubble,
  MessageContent,
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  StatusBadge,
  ToolCall,
  ToolCallContent,
  ToolCallHeader,
  type ThemeMode,
  type ThemeOverrides,
} from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'
import PlaygroundIcon from '../PlaygroundIcon.vue'

defineProps<{ mode: ThemeMode; variables: ThemeOverrides }>()
const sample = [
  '### 春日露台的配色',
  '',
  '用**苔绿**做主色，搭配燕麦白和少量赭石。把饱和度留给植物，让桌布和器皿更轻一些。',
  '',
  '| 色彩 | 建议用途 |',
  '| --- | --- |',
  '| 苔绿 | 花盆、布艺 |',
  '| 燕麦白 | 桌布、背景 |',
  '',
  '- 布艺选哑光材质。',
  '- 赭石适合做小面积点缀。',
  '',
  '> 在自然光下观察样品，再决定最后的颜色。',
  '',
  '```css',
  '.terrace {',
  '  background: #f5f1e8;',
  '  color: #405642;',
  '}',
  '```',
  '',
  '```mermaid',
  'flowchart LR',
  '  A[布艺] --> B[自然光下试色]',
  '  C[器皿] --> B',
  '```',
].join('\n')
const file = {
  type: 'file' as const,
  name: '露台灵感.txt',
  url: 'data:text/plain,terrace',
  mimeType: 'text/plain',
}
const bubbles = [
  { id: 'system', role: 'system', content: '预览中的消息不会发送到服务端。' },
  { id: 'assistant', role: 'assistant', content: '也可以尝试暖橙与深棕的搭配。' },
  { id: 'user', role: 'user', content: '好的，我会试试。' },
] as const
const sampleBubbles = bubbles.map((message) => ({ ...message, createdAt: new Date(0) }))
const draft = ref('再给我一个深色搭配')
const messages = ref<string[]>([])
const liked = ref(false)
const motion = ref(false)
const conversation = ref<InstanceType<typeof Conversation>>()

async function send(text: string) {
  messages.value.push(text)
  draft.value = ''
  await nextTick()
  conversation.value?.scrollToBottom()
}
</script>

<template>
  <Conversation
    ref="conversation"
    class="theme-preview"
    :dark-mode="mode === 'dark'"
    :custom-theme="variables"
  >
    <aside class="theme-preview__rail" aria-label="预览会话">
      <div class="theme-preview__brand">
        <span class="theme-preview__mark"><PlaygroundIcon name="spark" /></span>
        Chatslate
      </div>
      <span class="theme-preview__rail-label">会话示例</span>
      <span class="theme-preview__session" aria-current="true">春日露台配色</span>
      <span class="theme-preview__session">阅读计划</span>
      <span class="theme-preview__session">旅行备忘</span>
    </aside>
    <div class="theme-preview__main">
      <div class="theme-preview__header">
        <strong>春日露台配色</strong>
        <span>示例对话</span>
      </div>
      <div class="theme-preview__examples">
        <div class="theme-preview__statuses">
          <StatusBadge tone="error">错误</StatusBadge>
          <StatusBadge tone="warning">警告</StatusBadge>
          <StatusBadge tone="success">成功</StatusBadge>
        </div>
        <button
          class="theme-preview__motion"
          :class="{ 'is-active': motion }"
          type="button"
          :aria-pressed="motion"
          @click="motion = !motion"
        >
          <span aria-hidden="true"><i /></span>预览动画
        </button>
      </div>
      <div class="theme-preview__thread">
        <ConversationContent label="主题预览对话">
          <Message from="user">
            <template #avatar>我</template>
            <MessageContent>帮我给春日露台配一组自然的颜色。</MessageContent>
          </Message>
          <Message from="assistant">
            <template #avatar><PlaygroundIcon name="spark" /></template>
            <template #header>Chatslate</template>
            <MarkdownRenderer
              :content="sample"
              :theme="mode === 'dark' ? 'github-dark' : 'github-light'"
              :mermaid-preview-url="withBase('/mermaid-preview.html')"
              :mermaid-theme="mode"
            />
            <ToolCall>
              <ToolCallHeader summary="查看配色参考" />
              <ToolCallContent
                ><Attachments><Attachment :data="file" /></Attachments
              ></ToolCallContent>
            </ToolCall>
            <MessageActions>
              <MessageAction label="喜欢这条回复" :pressed="liked" @click="liked = !liked">
                <PlaygroundIcon name="like" />
              </MessageAction>
            </MessageActions>
          </Message>
          <MessageBubble v-for="message in sampleBubbles" :key="message.id" :message="message" />
          <Message v-for="(text, index) in messages" :key="index" from="user">
            <MessageContent>{{ text }}</MessageContent>
          </Message>
        </ConversationContent>
        <ConversationScrollBtn class="theme-preview__scroll" />
      </div>
      <div class="theme-preview__composer">
        <PromptInput v-model="draft" @send="send">
          <PromptInputTextarea label="预览消息" placeholder="输入消息以预览发送按钮" />
          <PromptInputFooter>
            <Button variant="secondary" @click="draft = ''">清空</Button>
            <PromptInputSubmit><PlaygroundIcon name="send" /></PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  </Conversation>
</template>

<style scoped>
.theme-preview.ai-chat-conversation {
  display: grid;
  grid-template-columns: 144px minmax(0, 1fr);
  height: 100%;
  margin-inline: auto;
  overflow: hidden;
  border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  border-radius: var(--ai-chat-radius, var(--_ai-chat-radius));
  color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
  background: var(--ai-chat-bg, var(--_ai-chat-bg));
}
.theme-preview__rail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 16px 10px;
  border-right: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  background: var(--ai-chat-color-bg-sidebar, var(--_ai-chat-color-bg-sidebar));
}
.theme-preview__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-inline: 4px;
  font-size: 14px;
  font-weight: 700;
}
.theme-preview__mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--ai-chat-button-radius, var(--_ai-chat-button-radius));
  color: var(--ai-chat-button-text-color, var(--_ai-chat-button-text-color));
  background: var(--ai-chat-primary, var(--_ai-chat-primary));
}
.theme-preview__mark :deep(svg) {
  width: 15px;
  height: 15px;
}
.theme-preview__rail-label {
  margin: 22px 6px 4px;
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  font-size: 12px;
}
.theme-preview__session {
  padding: 6px 8px;
  overflow: hidden;
  border-radius: var(--ai-chat-button-radius, var(--_ai-chat-button-radius));
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.theme-preview__session[aria-current='true'] {
  color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
  background: var(--ai-chat-active-bg, var(--_ai-chat-active-bg));
}
.theme-preview__main {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  min-width: 0;
  min-height: 0;
}
.theme-preview__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 58px;
  padding-inline: clamp(12px, 3vw, 24px);
  border-bottom: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  font-size: 14px;
}
.theme-preview__header span {
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  font-size: 12px;
}
.theme-preview__examples,
.theme-preview__statuses,
.theme-preview__motion {
  display: flex;
  align-items: center;
  gap: 6px;
}
.theme-preview__examples {
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 4px 12px;
  border-bottom: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
}
.theme-preview__motion {
  min-height: 32px;
  white-space: nowrap;
  font-size: 12px;
  color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
}
.theme-preview__motion span {
  width: 30px;
  height: 17px;
  padding: 2px;
  border-radius: 12px;
  background: var(--ai-chat-active-bg, var(--_ai-chat-active-bg));
}
.theme-preview__motion i {
  display: block;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--ai-chat-primary, var(--_ai-chat-primary));
  transition: transform var(--ai-chat-duration-normal, 0.2s) var(--ai-chat-easing, ease);
}
.theme-preview__motion.is-active i {
  transform: translateX(13px);
}
.theme-preview__thread {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
}
.theme-preview__thread :deep(.ai-chat-conversation__log) {
  gap: var(--ai-chat-gap, var(--_ai-chat-gap));
  padding-block: 20px 26px;
}
.theme-preview__composer {
  width: min(100% - 26px, var(--ai-chat-content-width, var(--_ai-chat-content-width)));
  margin: 0 auto;
  padding-block: 10px 14px;
}
.theme-preview.ai-chat-conversation:is([data-ai-chat-size='compact'], [data-ai-chat-size='sm']) {
  grid-template-columns: minmax(0, 1fr);
}
.theme-preview:is([data-ai-chat-size='compact'], [data-ai-chat-size='sm']) .theme-preview__rail {
  display: none;
}
@media (max-width: 650px) {
  .theme-preview.ai-chat-conversation:not([data-ai-chat-size]) {
    grid-template-columns: minmax(0, 1fr);
  }
  .theme-preview:not([data-ai-chat-size]) .theme-preview__rail {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .theme-preview__motion i {
    transition: none;
  }
}
</style>
