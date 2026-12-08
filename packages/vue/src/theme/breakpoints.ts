import type { InjectionKey, Ref } from 'vue'

export const themeBreakpoints = [
  { name: 'sm', width: 480 },
  { name: 'md', width: 640 },
  { name: 'lg', width: 1024 },
  { name: 'xl', width: 1280 },
] as const

export type ThemeBreakpoint = (typeof themeBreakpoints)[number]['name']
export type ConversationSize = 'compact' | ThemeBreakpoint
export const conversationSizeKey: InjectionKey<Ref<ConversationSize | undefined>> =
  Symbol('conversation-size')

export function resolveConversationSize(width: number, thresholds: readonly number[]) {
  let size: ConversationSize = 'compact'
  let previous = 0
  for (const [index, breakpoint] of themeBreakpoints.entries()) {
    previous = Math.max(previous, thresholds[index] || breakpoint.width)
    if (width < previous) break
    size = breakpoint.name
  }
  return size
}
