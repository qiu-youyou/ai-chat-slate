import { createMockAdapter } from '@aichatslate/core'
import type { ChatAdapter, StreamChunk } from '@aichatslate/core'

export const replyModes = ['标准回复', '深入分析'] as const
export const models = ['Slate Mock', 'Slate Mock Fast'] as const
export type ReplyMode = (typeof replyModes)[number]
export type Model = (typeof models)[number]

export const richTextExample = [
  '相邻两条消息的间距为 $g = 8$ 像素。',
  '',
  '从发送消息到展示回复的流程如下。',
  '',
  '```mermaid reply-flow',
  'flowchart LR',
  '  A[发送消息] --> B[接收片段] --> C[显示回复]',
  '```',
].join('\n')

export function createPreviewAdapter(): ChatAdapter {
  const plain = createMockAdapter({
    reply: '**消息已收到。** 你正在体验由本地适配器生成的流式回复。',
    delay: 45,
    chunkSize: 2,
  })
  const rich = createMockAdapter({ reply: richTextExample, delay: 45, chunkSize: 3 })
  return {
    sendMessage(options) {
      const adapter = options.messages.at(-1)?.content.trim() === '富文本' ? rich : plain
      return adapter.sendMessage(options)
    },
  }
}

function waitForFirstChunk(signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort)
      resolve()
    }, 900)
    function abort() {
      clearTimeout(timer)
      reject(signal?.reason)
    }
    signal?.addEventListener('abort', abort, { once: true })
  })
}

export function createPlaygroundAdapter(
  settings: () => { mode: ReplyMode; model: Model },
): ChatAdapter {
  return {
    async *sendMessage(options): AsyncGenerator<StreamChunk> {
      const { mode, model } = settings()
      const { signal, messages } = options
      const user = messages.at(-1)
      const failed = user?.content === '模拟错误'
      await waitForFirstChunk(signal)

      if (failed) {
        yield {
          type: 'error',
          content: '本地适配器模拟请求失败',
          code: 'DEMO_ERROR',
          retryable: true,
        }
        return
      }

      if (mode === '深入分析') {
        yield { type: 'thinking', content: '正在检查会话和输入区的状态…' }
        yield {
          type: 'tool_call',
          toolCall: { id: 'layout', name: '检查输入区', argumentsDelta: '{"view":' },
        }
        yield {
          type: 'tool_call',
          toolCall: { id: 'files', name: '读取示例文件', argumentsDelta: '{}' },
        }
        const step = createMockAdapter({ reply: '"playground"}', delay: 480, chunkSize: 40 })
        for await (const chunk of step.sendMessage(options)) {
          if (chunk.type === 'text') {
            yield { type: 'tool_call', toolCall: { id: 'layout', argumentsDelta: chunk.content } }
          }
        }
        yield { type: 'tool_result', toolCallId: 'layout', result: { ready: true }, duration: 480 }
        yield {
          type: 'tool_result',
          toolCallId: 'files',
          result: user?.attachments?.map((file) => file.name) ?? [],
          duration: 480,
        }
      }

      const files = user?.attachments?.map((attachment) => attachment.name).join('、')
      const adapter = createMockAdapter({
        reply:
          user?.content.trim() === '富文本'
            ? richTextExample
            : [
                '收到，这是一条 **本地模拟回复**。',
                files ? ' 已附上示例附件：' + files + '。' : '',
                '\n\n消息会逐段显示。你可以继续输入草稿，或在生成过程中停止回复。',
                mode === '深入分析'
                  ? '\n\n展开上方的活动摘要，可以查看本轮的工具参数和执行结果。'
                  : '',
              ].join(''),
        delay: model === 'Slate Mock Fast' ? 18 : 65,
        chunkSize: 3,
      })
      yield* adapter.sendMessage(options)
    },
  }
}
