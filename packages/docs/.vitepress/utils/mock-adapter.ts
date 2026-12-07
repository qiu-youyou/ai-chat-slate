import { createMockAdapter } from '@aichatslate/core'
import type { ChatAdapter } from '@aichatslate/core'

const examples = [
  {
    label: '流式文本',
    prompt: '流式回复是怎么工作的？',
    reply: '助手会逐段输出这条消息。useChat 会不断拼接收到的文本，等回复完成后恢复输入。',
  },
  {
    label: 'Markdown',
    prompt: '展示一条 Markdown 回复',
    reply: [
      '**Markdown 示例**',
      '',
      '- 聊天消息支持列表',
      '- 也支持 `行内代码`',
      '',
      '> 内容会逐段渲染。',
    ].join('\n'),
  },
  {
    label: '代码高亮',
    prompt: '展示 ChatAdapter 的最小实现',
    reply: [
      '用 `async *sendMessage` 逐段返回消息。',
      '',
      '```ts',
      'const adapter: ChatAdapter = {',
      '  async *sendMessage() {',
      '    yield { type: "text", content: "你好！" }',
      '  },',
      '}',
      '```',
    ].join('\n'),
  },
]

export const playgroundPrompts = examples.map(({ label, prompt }) => ({ label, prompt }))

export function createPlaygroundAdapter(preview: boolean): ChatAdapter {
  return {
    sendMessage(options) {
      const prompt = options.messages.at(-1)?.content
      const example = examples.find((example) => example.prompt === prompt)
      const reply = preview
        ? '**消息已收到。** 你正在体验由本地适配器生成的流式回复。'
        : (example?.reply ??
          '这是一条 **模拟回复**。试试下方的示例，看看 Markdown 和代码高亮的效果。')
      return createMockAdapter({ reply, delay: 45, chunkSize: 2 }).sendMessage(options)
    },
  }
}
