import type { InjectionKey, Ref } from 'vue'
import type { MessageRole } from '@aichatslate/core'

export const messageRoleKey: InjectionKey<Ref<MessageRole>> = Symbol('message-role')
