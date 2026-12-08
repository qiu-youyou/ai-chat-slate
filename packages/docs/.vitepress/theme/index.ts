import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import {
  Button,
  ChatWindow,
  InputArea,
  MessageBubble,
  MessageList,
  StreamText,
} from '@aichatslate/vue'
import { CodeBlock, MarkdownRenderer } from '@aichatslate/markdown'
import DemoContainer from '../components/DemoContainer.vue'
import DocsLayout from './DocsLayout.vue'
import '@aichatslate/vue/style.css'
import './style.css'

const components = {
  Button,
  ChatWindow,
  InputArea,
  MessageBubble,
  MessageList,
  StreamText,
  CodeBlock,
  MarkdownRenderer,
  DemoContainer,
}

declare module 'vue' {
  interface GlobalComponents {
    Button: typeof Button
    ChatWindow: typeof ChatWindow
    InputArea: typeof InputArea
    MessageBubble: typeof MessageBubble
    MessageList: typeof MessageList
    StreamText: typeof StreamText
    CodeBlock: typeof CodeBlock
    MarkdownRenderer: typeof MarkdownRenderer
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
