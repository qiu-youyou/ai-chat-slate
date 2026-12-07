import type { InjectionKey, Ref } from 'vue'
import type { ToolCall, LegacyToolCall } from '@aichatslate/core'

export const toolCallKey: InjectionKey<Ref<ToolCall | LegacyToolCall | undefined>> =
  Symbol('tool-call')

export function formatToolValue(value: unknown): string {
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value, null, 2) ?? String(value)
  } catch {
    return String(value)
  }
}
