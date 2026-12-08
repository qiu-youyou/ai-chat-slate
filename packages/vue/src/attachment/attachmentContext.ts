import type { InjectionKey, Ref } from 'vue'
import type { Attachment } from '@ai-chat/core'

export const attachmentKey: InjectionKey<Ref<Attachment>> = Symbol('attachment')
export const attachmentLayoutKey: InjectionKey<Ref<'inline' | 'grid' | 'list'>> =
  Symbol('attachment-layout')
