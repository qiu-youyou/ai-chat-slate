import type { InjectionKey, Ref } from 'vue'
import type { MessageRole } from '@aichatslate/core'

export const messageRoleKey: InjectionKey<Ref<MessageRole>> = Symbol('message-role')

export const messageRoleLabels: Record<MessageRole, string> = {
  user: '你',
  assistant: 'AI',
  system: '系统',
}
