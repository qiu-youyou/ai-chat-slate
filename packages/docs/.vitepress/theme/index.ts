import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import {
  // Old components (deprecated)
  Button,
  ChatWindow,
  InputArea,
  MessageBubble,
  MessageList,
  StreamText,
  // Conversation series
  Conversation,
  ConversationContent,
  ConversationEmpty,
  ConversationScrollBtn,
  // Message series
  Message,
  MessageContent,
  MessageActions,
  MessageAction,
  MessageAttachments,
  // PromptInput series
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputHeader,
  // Attachment series
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentInfo,
  AttachmentRemove,
  AttachmentEmpty,
  // ToolCall series
  ToolCall,
  ToolCallHeader,
  ToolCallContent,
  ToolCallInput,
  ToolCallOutput,
  // Shared
  Shimmer,
} from '@ai-chat/vue'
import { CodeBlock, MarkdownRenderer } from '@ai-chat/markdown'
import DemoContainer from '../components/DemoContainer.vue'
import DocsLayout from './DocsLayout.vue'
import '@ai-chat/vue/style.css'
import './style.css'

const components = {
  // Old components
  Button,
  ChatWindow,
  InputArea,
  MessageBubble,
  MessageList,
  StreamText,
  // Conversation
  Conversation,
  ConversationContent,
  ConversationEmpty,
  ConversationScrollBtn,
  // Message
  Message,
  MessageContent,
  MessageActions,
  MessageAction,
  MessageAttachments,
  // PromptInput
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputHeader,
  // Attachment
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentInfo,
  AttachmentRemove,
  AttachmentEmpty,
  // ToolCall
  ToolCall,
  ToolCallHeader,
  ToolCallContent,
  ToolCallInput,
  ToolCallOutput,
  // Shared
  Shimmer,
  // Markdown
  CodeBlock,
  MarkdownRenderer,
  // Docs
  DemoContainer,
}

declare module 'vue' {
  interface GlobalComponents {
    // Old components
    Button: typeof Button
    ChatWindow: typeof ChatWindow
    InputArea: typeof InputArea
    MessageBubble: typeof MessageBubble
    MessageList: typeof MessageList
    StreamText: typeof StreamText
    // Conversation
    Conversation: typeof Conversation
    ConversationContent: typeof ConversationContent
    ConversationEmpty: typeof ConversationEmpty
    ConversationScrollBtn: typeof ConversationScrollBtn
    // Message
    Message: typeof Message
    MessageContent: typeof MessageContent
    MessageActions: typeof MessageActions
    MessageAction: typeof MessageAction
    MessageAttachments: typeof MessageAttachments
    // PromptInput
    PromptInput: typeof PromptInput
    PromptInputBody: typeof PromptInputBody
    PromptInputTextarea: typeof PromptInputTextarea
    PromptInputFooter: typeof PromptInputFooter
    PromptInputTools: typeof PromptInputTools
    PromptInputButton: typeof PromptInputButton
    PromptInputSubmit: typeof PromptInputSubmit
    PromptInputHeader: typeof PromptInputHeader
    // Attachment
    Attachments: typeof Attachments
    Attachment: typeof Attachment
    AttachmentPreview: typeof AttachmentPreview
    AttachmentInfo: typeof AttachmentInfo
    AttachmentRemove: typeof AttachmentRemove
    AttachmentEmpty: typeof AttachmentEmpty
    // ToolCall
    ToolCall: typeof ToolCall
    ToolCallHeader: typeof ToolCallHeader
    ToolCallContent: typeof ToolCallContent
    ToolCallInput: typeof ToolCallInput
    ToolCallOutput: typeof ToolCallOutput
    // Shared
    Shimmer: typeof Shimmer
    // Markdown
    CodeBlock: typeof CodeBlock
    MarkdownRenderer: typeof MarkdownRenderer
    // Docs
    DemoContainer: typeof DemoContainer
  }
}

export default {
  extends: DefaultTheme,
  Layout: DocsLayout,
  enhanceApp({ app }) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }
  },
} satisfies Theme
