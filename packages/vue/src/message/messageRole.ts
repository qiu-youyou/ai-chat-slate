import type { InjectionKey, Ref } from 'vue'
import type { MessageRole } from '@ai-chat/core'

export const messageRoleKey: InjectionKey<Ref<MessageRole>> = Symbol('message-role')
