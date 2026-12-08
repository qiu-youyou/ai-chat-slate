import { describe, expect, it, vi } from 'vitest'
import { useChat } from '../composables/useChat'
import { createMockAdapter } from '../adapter/mockAdapter'
import type { ChatAdapter, Message, ResponseChunk, SendMessageOptions, StreamChunk } from '../types'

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
    const onFinish = vi.fn()
    const adapter = chunkAdapter([
      { type: 'text', content: 'partial' },
      {
        type: 'error',
        content: 'boom',
        code: 429,
        retryable: true,
        metadata: { retryAfterSeconds: 10 },
      },
    ])
    const chat = useChat(adapter, { onError, onFinish })

    await chat.send('q')

    expect(chat.error.value).toBeInstanceOf(Error)
    expect(chat.error.value).toMatchObject({
      message: 'boom',
      code: 429,
      retryable: true,
      metadata: { retryAfterSeconds: 10 },
    })
    expect(onError).toHaveBeenCalledExactlyOnceWith(chat.error.value)
    expect(onFinish).not.toHaveBeenCalled()
    // 已产出的部分内容保留
    expect(chat.messages.value[1]!.content).toBe('partial')
  })

  it('结束时单独回传结束原因、token 用量和元数据', async () => {
    const onResponse = vi.fn<(chunk: ResponseChunk) => void>()
    const onFinish = vi.fn(() => {
      expect(chat.isStreaming.value).toBe(false)
    })
    const done = {
      finishReason: 'length',
      usage: { inputTokens: 6, outputTokens: 2, totalTokens: 8 },
      metadata: { provider: 'demo' },
    }
    const chat = useChat(
      chunkAdapter([
        { type: 'text', content: 'partial' },
        { type: 'done', ...done },
        { type: 'text', content: 'ignored' },
      ]),
      { onResponse, onFinish },
    )

    await chat.send('q')

    expect(onResponse).toHaveBeenCalledExactlyOnceWith({ type: 'text', content: 'partial' })
    expect(onFinish).toHaveBeenCalledExactlyOnceWith(done)
  })

  it('保留旧适配器 error chunk 中的自定义元数据', async () => {
    const chat = useChat(
      chunkAdapter([{ type: 'error', content: 'busy', metadata: { code: 'RATE_LIMIT' } }]),
    )

    await chat.send('q')

    expect(chat.error.value).toMatchObject({ message: 'busy', metadata: { code: 'RATE_LIMIT' } })
  })

  it('generator 自然结束时也通知完成', async () => {
    const onFinish = vi.fn()
    const chat = useChat(chunkAdapter([{ type: 'text', content: 'answer' }]), { onFinish })

    await chat.send('q')

    expect(onFinish).toHaveBeenCalledExactlyOnceWith({})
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

  it('将模型参数和会话标识传给 adapter，包括 temperature 为 0', async () => {
    const seen: SendMessageOptions[] = []
    const adapter = chunkAdapter([], seen)
    const chat = useChat(adapter, {
      conversationId: 'thread-1',
      model: 'demo',
      temperature: 0,
      maxTokens: 200,
    })

    await chat.send('q')

    expect(seen[0]).toMatchObject({
      conversationId: 'thread-1',
      model: 'demo',
      temperature: 0,
      maxTokens: 200,
    })
    expect(chat.getHistory).toBeUndefined()

    await useChat(adapter).send('q')
    expect(seen[1]).toStrictEqual({
      messages: expect.any(Array),
      requestId: expect.any(String),
      signal: expect.any(AbortSignal),
    })
  })

  it('历史查询默认使用当前会话，可显式指定其他会话', async () => {
    const history = [makeMessage('assistant', 'history')]
    const getHistory = vi.fn<NonNullable<ChatAdapter['getHistory']>>().mockResolvedValue(history)
    const adapter = { ...chunkAdapter([]), getHistory }
    const chat = useChat(adapter, { conversationId: 'current' })

    await expect(chat.getHistory!({ limit: 2 })).resolves.toEqual(history)
    await expect(chat.getHistory!({ conversationId: 'other' })).resolves.toEqual(history)
    await expect(useChat(adapter).getHistory!()).resolves.toEqual(history)
    expect(getHistory.mock.calls).toStrictEqual([
      [{ conversationId: 'current', limit: 2 }],
      [{ conversationId: 'other' }],
      [{}],
    ])
    expect(chat.messages.value).toEqual([])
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

  it('按调用 ID 合并交错的工具参数片段', async () => {
    const chat = useChat(
      chunkAdapter([
        {
          type: 'tool_call',
          toolCall: { id: 'a', name: 'search', argumentsDelta: '{"q":' },
          metadata: { source: 'demo' },
        },
        { type: 'tool_call', toolCall: { id: 'b', name: 'weather' } },
        { type: 'tool_call', toolCall: { id: 'a', argumentsDelta: '"x"}' } },
        { type: 'tool_call', toolCall: { id: 'b', argumentsDelta: '{}' } },
        { type: 'done' },
      ]),
    )

    await chat.send('q')

    expect(chat.messages.value[1]?.metadata?.toolCalls).toEqual([
      { id: 'a', name: 'search', arguments: '{"q":"x"}', metadata: { source: 'demo' } },
      { id: 'b', name: 'weather', arguments: '{}' },
    ])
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
  it.each(['同步抛错', '异步拒绝'] as const)('适配器取消%s时仍能清空对话', async (failure) => {
    const abort = vi.fn(() => {
      const error = new Error('remote abort failed')
      if (failure === '同步抛错') throw error
      return Promise.reject(error)
    })
    const onError = vi.fn()
    const onFinish = vi.fn()
    const chat = useChat(
      { ...createMockAdapter({ reply: 'late reply' }), abort },
      {
        onError,
        onFinish,
      },
    )

    const pending = chat.send('q')
    chat.clear()
    await pending

    expect(abort).toHaveBeenCalledOnce()
    expect(chat.messages.value).toEqual([])
    expect(chat.error.value).toBeNull()
    expect(onError).not.toHaveBeenCalled()
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('清空后忽略仍在等待的流返回的片段', async () => {
    let release!: () => void
    const waiting = new Promise<void>((resolve) => {
      release = resolve
    })
    const onClosed = vi.fn()
    const onResponse = vi.fn()
    const onFinish = vi.fn()
    const chat = useChat(
      {
        async *sendMessage() {
          try {
            await waiting
            yield { type: 'text', content: 'late' }
          } finally {
            onClosed()
          }
        },
      },
      { onResponse, onFinish },
    )

    const pending = chat.send('q')
    chat.clear()
    expect(chat.isStreaming.value).toBe(false)
    await pending
    release()
    await vi.waitFor(() => expect(onClosed).toHaveBeenCalledOnce())

    expect(chat.messages.value).toEqual([])
    expect(onResponse).not.toHaveBeenCalled()
    expect(onFinish).not.toHaveBeenCalled()
  })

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
    expect(chat.isStreaming.value).toBe(false)
    await pending
    expect(chat.messages.value[1]!.content).toBe('a')
  })

  it.each(['迟到的片段', '迟到的异常'] as const)('停止后可立即重新发送，且忽略%s', async (late) => {
    let releaseFirst!: () => void
    const firstWaiting = new Promise<void>((resolve) => {
      releaseFirst = resolve
    })
    let releaseSecond!: () => void
    const secondWaiting = new Promise<void>((resolve) => {
      releaseSecond = resolve
    })
    const firstClosed = vi.fn()
    const onResponse = vi.fn()
    const onError = vi.fn()
    const onFinish = vi.fn()
    const chat = useChat(
      {
        async *sendMessage({ messages }) {
          if (messages.at(-1)?.content === 'first') {
            try {
              await firstWaiting
              if (late === '迟到的异常') throw new Error(late)
              yield { type: 'text', content: late }
            } finally {
              firstClosed()
            }
            return
          }
          yield { type: 'text', content: 'new' }
          await secondWaiting
          yield { type: 'text', content: ' reply' }
          yield { type: 'done', finishReason: 'stop' }
        },
      },
      { onResponse, onError, onFinish },
    )

    const first = chat.send('first')
    chat.abort()
    const second = chat.send('second')
    try {
      expect(chat.messages.value.map((message) => message.content)).toEqual(['first', 'second'])
      await first
      expect(firstClosed).not.toHaveBeenCalled()
      releaseFirst()
      await vi.waitFor(() => expect(firstClosed).toHaveBeenCalledOnce())
      expect(chat.isStreaming.value).toBe(true)
      expect(chat.messages.value.map((message) => message.content)).toEqual([
        'first',
        'second',
        'new',
      ])
      expect(chat.error.value).toBeNull()
      expect(onError).not.toHaveBeenCalled()
      expect(onFinish).not.toHaveBeenCalled()
    } finally {
      releaseFirst()
      releaseSecond()
      await second
    }

    expect(chat.messages.value.at(-1)?.content).toBe('new reply')
    expect(onResponse.mock.calls.map(([chunk]) => chunk.content)).toEqual(['new', ' reply'])
    expect(onFinish).toHaveBeenCalledExactlyOnceWith({ finishReason: 'stop' })
    expect(chat.isStreaming.value).toBe(false)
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

describe('工具执行结果', () => {
  it('按 ID 处理先到结果、交错片段、重复结果和旧事件', async () => {
    const onResponse = vi.fn()
    const onFinish = vi.fn()
    const chat = useChat(
      chunkAdapter([
        { type: 'tool_result', toolCallId: 'a', result: null, duration: 0 },
        { type: 'tool_call', toolCall: { id: 'b', name: 'lookup', argumentsDelta: '{"q":' } },
        { type: 'tool_call', content: '旧版记录' },
        { type: 'tool_call', toolCall: { id: 'a', name: 'check', argumentsDelta: '{}' } },
        { type: 'tool_result', toolCallId: 'b', error: '超时' },
        { type: 'tool_call', toolCall: { id: 'b', argumentsDelta: '1}' } },
        { type: 'tool_result', toolCallId: 'b', result: false, duration: 12 },
        { type: 'tool_result', toolCallId: 'c', result: 0 },
        { type: 'tool_result', toolCallId: 'c', error: '结果已失效' },
        { type: 'tool_call', toolCall: { id: 'd', name: 'pending' } },
      ]),
      { onResponse, onFinish },
    )

    await chat.send('运行工具')
    expect(chat.messages.value).toHaveLength(2)
    expect(chat.messages.value[1]?.metadata?.toolCalls).toEqual([
      { id: 'a', name: 'check', arguments: '{}', result: null, duration: 0 },
      { id: 'b', name: 'lookup', arguments: '{"q":1}', result: false, duration: 12 },
      { content: '旧版记录', metadata: undefined },
      { id: 'c', arguments: '', error: '结果已失效' },
      { id: 'd', name: 'pending', arguments: '' },
    ])
    expect(onResponse).toHaveBeenCalledWith({ type: 'tool_result', toolCallId: 'c', result: 0 })
    expect(onFinish).toHaveBeenCalledExactlyOnceWith({})
    expect(chat.error.value).toBeNull()
  })

  it('中止后保留已经收到的工具输出', async () => {
    const onFinish = vi.fn()
    const chat = useChat(
      chunkAdapter([
        { type: 'tool_result', toolCallId: 'a', result: 0 },
        { type: 'text', content: '中止后不显示' },
      ]),
      {
        onResponse(chunk) {
          if (chunk.type === 'tool_result') chat.abort()
        },
        onFinish,
      },
    )
    await chat.send('运行工具')
    expect(chat.messages.value[1]).toMatchObject({
      content: '',
      metadata: { toolCalls: [{ id: 'a', arguments: '', result: 0 }] },
    })
    expect(chat.error.value).toBeNull()
    expect(onFinish).not.toHaveBeenCalled()
  })
})
