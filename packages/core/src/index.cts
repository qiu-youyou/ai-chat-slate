export type * from './types/index.js' with { 'resolution-mode': 'import' }
export type { MockAdapterOptions } from './adapter/mockAdapter.js' with {
  'resolution-mode': 'import',
}

type Core = typeof import('./index.js', { with: { 'resolution-mode': 'import' } })

export declare const useChat: Core['useChat']
export declare const createMockAdapter: Core['createMockAdapter']
