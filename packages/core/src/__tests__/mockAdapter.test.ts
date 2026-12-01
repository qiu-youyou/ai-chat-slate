import { describe, expect, it } from 'vitest'
import { createMockAdapter } from '../adapter/mockAdapter'
import type { StreamChunk } from '../types'

async function collect(gen: AsyncGenerator<StreamChunk>): Promise<StreamChunk[]> {
  const chunks: StreamChunk[] = []
  for await (const chunk of gen) chunks.push(chunk)
  return chunks
}

describe('createMockAdapter', () => {
  it('按 chunkSize 切分回复并以 done 结束', async () => {
    const adapter = createMockAdapter({ reply: 'abcdef', chunkSize: 2, delay: 1 })
    const chunks = await collect(adapter.sendMessage({ messages: [] }))

    expect(chunks.map((c) => c.content)).toEqual(['ab', 'cd', 'ef', ''])
    expect(chunks.at(-1)!.type).toBe('done')
  })

  it('signal 中止后抛出 AbortError', async () => {
    const adapter = createMockAdapter({ reply: 'abcdef', chunkSize: 2, delay: 10 })
    const controller = new AbortController()

    const gen = adapter.sendMessage({ messages: [], signal: controller.signal })
    const first = await gen.next()
    expect(first.value).toEqual({ type: 'text', content: 'ab' })

    controller.abort()
    await expect(gen.next()).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('failAfterChunks 触发 error chunk', async () => {
    const adapter = createMockAdapter({
      reply: 'abcdef',
      chunkSize: 2,
      delay: 1,
      failAfterChunks: 1,
    })
    const chunks = await collect(adapter.sendMessage({ messages: [] }))

    expect(chunks).toHaveLength(2)
    expect(chunks.at(-1)!.type).toBe('error')
  })
})
