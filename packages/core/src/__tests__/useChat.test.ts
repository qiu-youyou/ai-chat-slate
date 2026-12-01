import { describe, expect, it, vi } from 'vitest'
import { useChat } from '../composables/useChat'
import { createMockAdapter } from '../adapter/mockAdapter'
import type { ChatAdapter, Message, SendMessageOptions, StreamChunk } from '../types'

/** 用一组固定 chunk 构造 adapter，并记录收到的请求选项 */
function chunkAdapter(chunks: StreamChunk[], seen: SendMessageOptions[] = []): ChatAdapter {
  return {
    async *sendMessage(options: SendMessageOptions) {
      seen.push(options)
      for (const chunk of chunks) {
        yield chunk
      }
    },
  }
}

function makeMessage(role: Message['role'], content: string): Message {
  return { id: `${role}-${content}`, role, content, createdAt: new Date() }
}

describe('useChat', () => {
  it('完成一轮对话：追加 user 与 assistant 消息并拼接流式文本', async () => {
    const adapter = chunkAdapter([
      { type: 'text', content: '你' },
      { type: 'text', content: '好' },
      { type: 'done', content: '' },
    ])
    const chat = useChat(adapter)

    await chat.send('hi')

    expect(chat.messages.value.map((m) => m.role)).toEqual(['user', 'assistant'])
    expect(chat.messages.value[1]!.content).toBe('你好')
    expect(chat.isStreaming.value).toBe(false)
    expect(chat.error.value).toBeNull()
  })

  it('流式期间 isStreaming 为 true，且 onResponse 在 chunk 应用后触发', async () => {
    const lengths: number[] = []
    const adapter = chunkAdapter([
      { type: 'text', content: 'a' },
      { type: 'text', content: 'b' },
      { type: 'done', content: '' },
    ])
    const chat = useChat(adapter, {
      onResponse() {
        lengths.push(chat.messages.value.find((m) => m.role === 'assistant')?.content.length ?? -1)
        expect(chat.isStreaming.value).toBe(true)
      },
    })

    await chat.send('q')

    expect(lengths).toEqual([1, 2])
    expect(chat.isStreaming.value).toBe(false)
  })

  it('error chunk 会写入 error 状态并触发 onError', async () => {
    const onError = vi.fn()
    const adapter = chunkAdapter([
      { type: 'text', content: 'partial' },
      { type: 'error', content: 'boom' },
    ])
    const chat = useChat(adapter, { onError })

    await chat.send('q')

    expect(chat.error.value).toBeInstanceOf(Error)
    expect(chat.error.value?.message).toBe('boom')
    expect(onError).toHaveBeenCalledOnce()
    // 已产出的部分内容保留
    expect(chat.messages.value[1]!.content).toBe('partial')
  })

  it('adapter 抛出异常时写入 error，且不残留空 assistant 消息', async () => {
    const adapter: ChatAdapter = {
      // 模拟请求直接失败，没有任何输出
      // eslint-disable-next-line require-yield
      async *sendMessage() {
        throw new Error('network down')
      },
    }
    const chat = useChat(adapter)

    await chat.send('q')

    expect(chat.error.value?.message).toBe('network down')
    expect(chat.messages.value.filter((m) => m.role === 'assistant')).toHaveLength(0)
    expect(chat.isStreaming.value).toBe(false)
  })

  it('abort 中断流式请求：不算错误，保留已生成的部分内容', async () => {
    const adapter = createMockAdapter({ reply: 'x'.repeat(50), chunkSize: 5, delay: 10 })
    const chat = useChat(adapter)

    const pending = chat.send('q')
    await vi.waitFor(() => {
      const assistant = chat.messages.value.find((m) => m.role === 'assistant')
      expect(assistant?.content.length ?? 0).toBeGreaterThan(0)
    })
    chat.abort()
    await pending

    expect(chat.isStreaming.value).toBe(false)
    expect(chat.error.value).toBeNull()
    const assistant = chat.messages.value.find((m) => m.role === 'assistant')
    expect(assistant).toBeDefined()
    expect(assistant!.content.length).toBeGreaterThan(0)
    expect(assistant!.content.length).toBeLessThan(50)
  })

  it('第一块内容到达前中止时，不残留空 assistant 消息', async () => {
    const adapter = createMockAdapter({ reply: 'late reply', delay: 5000 })
    const chat = useChat(adapter)

    const pending = chat.send('q')
    chat.abort()
    await pending

    expect(chat.messages.value.filter((m) => m.role === 'assistant')).toHaveLength(0)
    expect(chat.error.value).toBeNull()
  })

  it('maxHistory 只裁剪发送给 adapter 的上下文，本地消息完整保留', async () => {
    const seen: SendMessageOptions[] = []
    const adapter = chunkAdapter([{ type: 'done', content: '' }], seen)
    const initial = [1, 2, 3, 4, 5, 6].map((i) => makeMessage('assistant', `m${i}`))
    const chat = useChat(adapter, { initialMessages: initial, maxHistory: 3 })

    await chat.send('q')

    expect(seen[0]!.messages).toHaveLength(3)
    expect(seen[0]!.messages.at(-1)!.role).toBe('user')
    expect(chat.messages.value).toHaveLength(7)
  })

  it('流式进行中重复 send 会被忽略', async () => {
    const adapter = createMockAdapter({ reply: 'hello world', delay: 10 })
    const chat = useChat(adapter)

    const first = chat.send('first')
    await chat.send('second')
    await first

    expect(chat.messages.value.filter((m) => m.role === 'user')).toHaveLength(1)
  })

  it('thinking 与 tool_call chunk 写入 metadata', async () => {
    const adapter = chunkAdapter([
      { type: 'thinking', content: '先想一想' },
      { type: 'text', content: 'answer' },
      { type: 'tool_call', content: 'search', metadata: { args: { q: 'x' } } },
      { type: 'done', content: '' },
    ])
    const chat = useChat(adapter)

    await chat.send('q')

    const assistant = chat.messages.value[1]!
    expect(assistant.metadata?.thinking).toEqual(['先想一想'])
    expect(assistant.metadata?.toolCalls).toEqual([
      { content: 'search', metadata: { args: { q: 'x' } } },
    ])
    expect(assistant.content).toBe('answer')
  })

  it('clear 清空消息与错误', async () => {
    const chat = useChat(chunkAdapter([{ type: 'done', content: '' }]))
    await chat.send('q')
    expect(chat.messages.value.length).toBeGreaterThan(0)

    chat.clear()

    expect(chat.messages.value).toHaveLength(0)
    expect(chat.error.value).toBeNull()
  })

  it('未开始流式时调用 abort 不抛错', () => {
    const chat = useChat(chunkAdapter([]))
    expect(() => chat.abort()).not.toThrow()
  })

  it('initialMessages 被拷贝，外部数组不被修改', async () => {
    const initial = [makeMessage('user', 'hi')]
    const chat = useChat(chunkAdapter([{ type: 'done', content: '' }]), {
      initialMessages: initial,
    })

    await chat.send('x')

    expect(initial).toHaveLength(1)
    expect(chat.messages.value).toHaveLength(2)
  })
})

describe('useChat 与 AbortSignal 协作', () => {
  it('abort 中止传给 adapter 的 signal，并调用 adapter.abort(requestId)', async () => {
    const abortCalls: string[] = []
    let received: SendMessageOptions | undefined
    const adapter: ChatAdapter = {
      async *sendMessage(options) {
        received = options
        yield { type: 'text', content: 'a' }
        // 模拟一个不检查 signal 的挂起后端请求（真实 adapter 应透传 signal）
        await new Promise<void>(() => {})
      },
      abort(requestId) {
        abortCalls.push(requestId)
      },
    }
    const chat = useChat(adapter)

    const pending = chat.send('q')
    await vi.waitFor(() => {
      expect(received).toBeDefined()
      expect(chat.messages.value[1]!.content).toBe('a')
    })

    chat.abort()

    // signal 立即置位，requestId 透传给 adapter.abort
    expect(received!.signal?.aborted).toBe(true)
    expect(abortCalls).toEqual([received!.requestId])
    // 已知边界：不响应 signal 的挂起请求无法被强制终止（故意的，不做强杀）
    expect(chat.isStreaming.value).toBe(true)
    // pending 永不 resolve，不 await（避免挂死测试）
    void pending
  })

  it('响应 signal 的 adapter 中止后保留已收到的内容', async () => {
    let received: SendMessageOptions | undefined
    const adapter: ChatAdapter = {
      async *sendMessage(options) {
        received = options
        yield { type: 'text', content: 'a' }
        // 响应 signal 的等待：abort 后抛 AbortError
        await new Promise<void>((_, reject) => {
          received!.signal?.addEventListener('abort', () => {
            const err = new Error('aborted')
            err.name = 'AbortError'
            reject(err)
          })
        })
        yield { type: 'text', content: 'b' }
      },
    }
    const chat = useChat(adapter)

    const pending = chat.send('q')
    await vi.waitFor(() => {
      expect(chat.messages.value[1]!.content).toBe('a')
    })

    chat.abort()
    await pending

    expect(chat.isStreaming.value).toBe(false)
    expect(chat.error.value).toBeNull()
    expect(chat.messages.value[1]!.content).toBe('a')
  })
})
