import type { ChatAdapter, SendMessageOptions, StreamChunk } from '../types/index.js'
import { createAbortError } from '../utils/errors.js'
import { sleepInterruptible } from '../utils/sleep.js'

export interface MockAdapterOptions {
  /** 模拟回复的完整内容 */
  reply?: string
  /** 每个 chunk 之间的延迟（毫秒） */
  delay?: number
  /** 每次产出的字符数 */
  chunkSize?: number
  /** 产出指定数量的 chunk 后以 error chunk 结束，用于模拟失败 */
  failAfterChunks?: number
}

/**
 * 内置的 mock 适配器：模拟打字机式流式输出。
 * 适合文档示例、playground 演示与测试。
 */
export function createMockAdapter(options: MockAdapterOptions = {}): ChatAdapter {
  const reply = options.reply ?? defaultReply()
  const delay = options.delay ?? 30
  const chunkSize = options.chunkSize ?? 3

  return {
    async *sendMessage({ signal }: SendMessageOptions): AsyncGenerator<StreamChunk> {
      let sent = 0
      for (let i = 0; i < reply.length; i += chunkSize) {
        if (signal?.aborted) {
          throw createAbortError()
        }
        if (options.failAfterChunks !== undefined && sent >= options.failAfterChunks) {
          yield { type: 'error', content: 'mock adapter 模拟错误' }
          return
        }
        // 可被 AbortSignal 中断的等待，行为贴近可取消的 fetch
        await sleepInterruptible(delay, signal)
        yield { type: 'text', content: reply.slice(i, i + chunkSize) }
        sent += 1
      }
      yield { type: 'done', content: '' }
    },
  }
}

function defaultReply(): string {
  return [
    '你好！我是 **AI Chatslate** 内置的 mock 适配器。',
    '',
    '接入真实后端时，只需实现 `ChatAdapter` 接口：',
    '',
    '```ts',
    'const myAdapter: ChatAdapter = {',
    '  async *sendMessage(options) {',
    '    /* 对接任意后端，逐段 yield StreamChunk */',
    '  },',
    '}',
    '```',
  ].join('\n')
}
