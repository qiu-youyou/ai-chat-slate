import { reactive, shallowReactive } from 'vue'
import { useChat } from '@aichatslate/core'
import type { Attachment, ChatState, Message } from '@aichatslate/core'
import { createPlaygroundAdapter, richTextExample } from './mock-adapter'
import type { Model, ReplyMode } from './mock-adapter'

export type Feedback = 'like' | 'dislike'
export interface Session {
  id: string
  title: string
  group: '今天' | '最近 7 天'
  chat: ChatState
  editor: {
    draft: string
    attachments: Attachment[]
    feedback: Record<string, Feedback | undefined>
  }
}

export const sampleId = 'sample'
export const sampleReplyId = 'sample-assistant'
export const sampleIntro =
  '可以把布局拆成三层：顶部导航、独立滚动的消息区，以及固定在底部的输入框。消息变多时，只滚动中间区域。'
const sampleReply = [
  '```css chat-layout.css',
  '.chat-workspace {',
  '  display: grid;',
  '  grid-template-rows: auto minmax(0, 1fr) auto;',
  '  height: 100dvh;',
  '}',
  '```',
  '',
  '小屏幕上把侧栏收进抽屉，给消息和输入框留出完整宽度。',
].join('\n')

const examples = [
  [
    sampleId,
    '设计 Vue 聊天输入区',
    '今天',
    '帮我设计一个 AI 聊天工作台。要有会话侧栏、消息区和始终可用的输入框，手机上也要好用。',
    sampleIntro + '\n\n' + sampleReply,
  ],
  [
    'scrolling',
    '流式消息的滚动策略',
    '今天',
    '流式输出时怎么决定要不要自动滚动？',
    '用户停留在底部时可以跟随输出。向上滚动后保留阅读位置，并提供一个“回到最新消息”的入口。',
  ],
  ['rich-text', '公式和图示', '今天', '演示如何渲染消息中的公式和流程图。', richTextExample],
  [
    'release',
    '整理组件库发布清单',
    '最近 7 天',
    '帮我列一份组件库的发布清单。',
    '先核对版本和变更记录，再运行测试与构建。发布前检查导出的类型、样式和文档示例能否在消费项目中正常使用。',
  ],
  [
    'landing',
    '草拟组件库首页文案',
    '最近 7 天',
    '写一段可以放在组件库首页的简介。',
    '用 Vue 搭建自己的 AI 聊天界面。选择需要的组件，接入已有后端，按产品的交互和视觉要求组合。',
  ],
  [
    'highlight',
    '高亮代码块的主题选择',
    '最近 7 天',
    '代码块的亮色主题需要注意什么？',
    '代码背景可以比正文略深一档。让关键字和字符串有稳定的对比度，并给长代码行保留独立的横向滚动。',
  ],
  [
    'mobile',
    '移动端输入区布局',
    '最近 7 天',
    '移动端输入区怎么安排附件和发送按钮？',
    '把附件放在工具栏左侧，把发送放在最右侧。键盘弹起时保持输入框与发送按钮可见，并预留底部安全区。',
  ],
] as const

export const suggestions = [
  ['构思聊天工作台', '帮我构思一个 AI 聊天工作台。'],
  ['解释 CSS Grid', '解释 CSS Grid 如何安排聊天界面。'],
  ['起草项目说明', '给新项目写一个简短的使用说明。'],
] as const

export function createPlaygroundSessions(settings: () => { mode: ReplyMode; model: Model }) {
  const adapter = createPlaygroundAdapter(settings)
  let nextId = 0

  function createSession(
    id: string,
    title: string,
    group: Session['group'],
    initialMessages: Message[] = [],
    draft = '',
  ): Session {
    return shallowReactive({
      id,
      title,
      group,
      chat: useChat(adapter, { conversationId: id, initialMessages, maxHistory: 20 }),
      editor: reactive({ draft, attachments: [], feedback: {} }),
    })
  }

  const history = examples.map(([id, title, group, question, answer]) => {
    const createdAt = new Date('2026-12-07T10:24:00+08:00')
    return createSession(
      id,
      title,
      group,
      [
        { id: id + '-user', role: 'user', content: question, createdAt },
        { id: id + '-assistant', role: 'assistant', content: answer, createdAt },
      ],
      id === sampleId ? '帮我补一版移动端的输入区。' : '',
    )
  })

  return {
    history,
    createDraft: () => createSession('chat-' + ++nextId, '', '今天'),
  }
}
