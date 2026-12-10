import { reactive, shallowReactive } from 'vue'
import { useChat } from '@ai-chat/core'
import type { ChatState, Message } from '@ai-chat/core'
import type { PromptInputFile } from '@ai-chat/vue'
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
    files: PromptInputFile[]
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

/** 思考过程示例：模拟已完成的思考块 */
const thinkingExample =
  '用户想要一个对比组件。先确认两侧内容是否都需要 Markdown 渲染，' +
  '再决定布局用 grid 还是 flex。窄屏需要降级为单列，最后核对可访问性要求。'

/** A/B 对比示例：两条候选回复，对标图 1 效果 */
const comparisonExample = {
  label: '回复对比',
  left: {
    label: '回复 A · 基础视角',
    content: [
      '**一律用 `ref`，心智模型最简单。**',
      '',
      '```ts',
      "import { ref, computed } from 'vue'",
      '',
      'const count = ref(0)',
      'const double = computed(() => count.value * 2)',
      '```',
      '',
      '要点：',
      '',
      '- `ref` 可包装任意类型，访问统一走 `.value`',
      '- 整体替换不丢响应性，解构安全',
      '- `computed` 派生值自动追踪依赖并缓存',
    ].join('\n'),
  },
  right: {
    label: '回复 B · 工程视角',
    content: [
      '**按场景分工，工程上更好维护。**',
      '',
      '```ts',
      "import { reactive, ref } from 'vue'",
      '',
      '// 组合式函数返回值 → ref（调用方可安全解构）',
      'function useCounter() {',
      '  const count = ref(0)',
      '  return { count }',
      '}',
      '',
      '// 组件内表单聚合 → reactive（免 .value 样板）',
      "const form = reactive({ name: '', age: 0 })",
      '```',
      '',
      '要点：',
      '',
      '- 对外暴露的 composable 一律返回 `ref`',
      '- 组件内部聚合对象可用 `reactive` 减少样板',
      '- 团队约定优先，风格统一胜于局部最优',
    ].join('\n'),
  },
}

const markdownExample = [
  '# 聊天工作台排版示例',
  '',
  '这份说明包含 **关键结论**、*编辑备注*、~~已移除的方案~~和行内代码 `scrollToBottom()`。',
  '',
  '## 布局与交互',
  '',
  '- 导航区放会话切换和搜索。',
  '- 消息区独立滚动，输入区固定在底部。',
  '  - 手机上用抽屉展示会话列表。',
  '',
  '3. 发送消息。',
  '4. 接收流式回复。',
  '',
  '> 用户向上滚动时，保留当前阅读位置。',
  '>',
  '> ```ts',
  '> const shouldFollow = distanceFromBottom < 50',
  '> ```',
  '',
  '- 列表项也可以包含代码块。',
  '',
  '  ~~~css',
  '  .messages { overflow-y: auto; }',
  '  ~~~',
  '',
  '| 区域 | 对齐方式 | 建议高度 |',
  '| :--- | :---: | ---: |',
  '| 顶部导航 | 居中 | 56 px |',
  '| 输入区 | 居中 | 72 px |',
  '',
  '## 代码与公式',
  '',
  '```ts chat-layout.ts',
  'const header = 56',
  'const composer = 72',
  'const messageHeight = (viewport: number) => viewport - header - composer',
  '```',
  '',
  '缩进代码块可用于一行命令。',
  '',
  '    pnpm dev',
  '',
  '相邻消息的间距为 $g = 8$ 像素。消息区高度可单独排版。',
  '',
  '$$',
  'H_{messages} = H_{viewport} - H_{header} - H_{composer}',
  '$$',
  '',
  '---',
  '',
  '## 流程与时序',
  '',
  '```mermaid reply-flow',
  'flowchart LR',
  '  A[发送消息] --> B[接收片段] --> C[渲染回复]',
  '```',
  '',
  '```mermaid reply-sequence',
  'sequenceDiagram',
  '  participant U as 用户',
  '  participant C as 聊天界面',
  '  U->>C: 发送消息',
  '  C-->>U: 逐段显示回复',
  '```',
  '',
  '## 链接与回退',
  '',
  '参考 [项目仓库][repo]。自动链接 <https://github.com/qiu-youyou/ai-chat-slate>。',
  '',
  '未获准的地址只保留[链接文案](http://example.com)，图片则保留替代文字。',
  '',
  '![聊天工作台布局草图](/playground/layout-sketch.png)',
  '',
  '原始标签 <mark>按文本显示</mark>。美元符号 \\$20 和代码 `$x$` 保持原样。',
  '',
  '[repo]: https://github.com/qiu-youyou/ai-chat-slate',
  '',
  '### 生成中的代码',
  '',
  '未闭合的围栏会保留当前收到的源码。',
  '',
  '```ts draft.ts',
  'const nextMessage =',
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
    'tool-call-demo',
    '工具调用示例',
    '今天',
    '查询一下北京的天气，然后根据天气推荐一些活动',
    '我来帮你查询北京的天气信息。',
  ],
  [
    'scrolling',
    '流式消息的滚动策略',
    '今天',
    '流式输出时怎么决定要不要自动滚动？',
    '用户停留在底部时可以跟随输出。向上滚动后保留阅读位置，并提供一个”回到最新消息”的入口。',
  ],
  [
    'markdown-example',
    'Markdown 格式示例',
    '今天',
    '用一条回复展示聊天里的标题、列表、表格、代码、公式和图示。',
    markdownExample,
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
  [
    'thinking-demo',
    '思考过程展示',
    '最近 7 天',
    '怎么在消息中展示模型的思考过程？',
    '在消息顶部加一个可折叠的思考块。流式期间自动展开实时显示，结束后折叠为"已思考 X 秒"。',
  ],
  [
    'comparison-demo',
    'A/B 回复对比',
    '最近 7 天',
    'Vue 3 里响应式状态选 ref 还是 reactive？给我两个不同角度的回答',
    '下面是两种常见立场的对比，各有侧重，可以根据团队实际情况选择。',
  ],
] as const

export const suggestions = [
  { label: '构思聊天工作台', prompt: '帮我构思一个 AI 聊天工作台。' },
  { label: '解释 CSS Grid', prompt: '解释 CSS Grid 如何安排聊天界面。' },
  { label: '起草项目说明', prompt: '给新项目写一个简短的使用说明。' },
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
      editor: reactive({ draft, files: [], feedback: {} }),
    })
  }

  const history = examples.map(([id, title, group, question, answer]) => {
    const createdAt = new Date('2026-12-07T10:24:00+08:00')
    const assistantMsg: Message = {
      id: id + '-assistant',
      role: 'assistant',
      content: answer,
      createdAt,
    }
    // 思考过程示例：给 assistant 消息附加已完成的 thinking
    if (id === 'thinking-demo') {
      assistantMsg.thinking = { content: thinkingExample, active: false, duration: 3200 }
    }
    // A/B 对比示例：给 assistant 消息附加 comparison
    if (id === 'comparison-demo') {
      assistantMsg.comparison = comparisonExample
    }
    // 工具调用示例：给 assistant 消息附加 toolCalls
    if (id === 'tool-call-demo') {
      assistantMsg.metadata = {
        toolCalls: [
          {
            id: 'call_weather_1',
            name: 'getWeather',
            arguments: JSON.stringify({ city: '北京', date: 'today' }),
            result: { temperature: 15, condition: '晴', humidity: 45, wind: '北风 3 级' },
            duration: 1200,
          },
          {
            id: 'call_recommend_1',
            name: 'recommendActivities',
            arguments: JSON.stringify({ weather: '晴', temperature: 15 }),
            result: {
              activities: ['公园散步', '户外运动', '登山', '骑行'],
              reason: '天气晴朗，温度适宜，非常适合户外活动',
            },
            duration: 800,
          },
        ],
      }
      assistantMsg.content = [
        '根据查询结果，北京今天的天气情况如下：',
        '',
        '- 🌡️ **温度**：15°C',
        '- ☀️ **天气**：晴',
        '- 💧 **湿度**：45%',
        '- 🌬️ **风力**：北风 3 级',
        '',
        '基于这样的好天气，推荐以下活动：公园散步、户外运动、登山、骑行。',
        '天气晴朗，温度适宜，非常适合户外活动！',
      ].join('\n')
    }
    return createSession(
      id,
      title,
      group,
      [{ id: id + '-user', role: 'user', content: question, createdAt }, assistantMsg],
      id === sampleId ? '帮我补一版移动端的输入区。' : '',
    )
  })

  return {
    history,
    createDraft: () => createSession('chat-' + ++nextId, '', '今天'),
  }
}
