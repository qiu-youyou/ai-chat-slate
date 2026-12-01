import { inject, provide } from 'vue'
import type { InjectionKey } from 'vue'
import type { ChatState } from '@aichatslate/core'

/** chat 实例在组件树内的注入键 */
export const ChatContextKey: InjectionKey<ChatState> = Symbol('ai-chat-context')

/**
 * 在当前组件树提供 chat 实例（需在 setup 中调用），
 * 子组件即可通过 useChatContext 取到同一份状态。
 */
export function provideChat(chat: ChatState): void {
  provide(ChatContextKey, chat)
}

/** 注入最近的 chat 实例；未提供时返回 null */
export function useChatContext(): ChatState | null {
  return inject(ChatContextKey, null)
}
