import { inject, provide, type InjectionKey } from 'vue'
import { createI18n } from 'vue-i18n'
import zhCN from './locales/zh-CN'
import en from './locales/en'
import type { LocaleOptions, MessageSchema, SupportedLocale } from './types'

export type { MessageSchema, SupportedLocale, LocaleOptions } from './types'

/**
 * 全局默认 i18n 实例
 */
let defaultI18n: AiChatI18n | undefined

/**
 * 创建 AI Chat 组件库的 i18n 实例
 */
export function createAiChatI18n(options?: LocaleOptions) {
  return createI18n<[MessageSchema], SupportedLocale>({
    legacy: false,
    locale: options?.locale ?? 'zh-CN',
    fallbackLocale: options?.fallbackLocale ?? 'en',
    messages: {
      'zh-CN': zhCN,
      en,
    },
  })
}

/**
 * i18n 实例类型
 */
export type AiChatI18n = ReturnType<typeof createAiChatI18n>

/**
 * i18n 实例的 provide/inject key
 */
export const aiChatI18nKey: InjectionKey<AiChatI18n> = Symbol('aiChatI18n')

/**
 * 提供 i18n 实例给子组件
 * @param i18n 可选的自定义 i18n 实例，不传则创建默认实例
 */
export function provideAiChatI18n(i18n?: AiChatI18n): void {
  const instance = i18n ?? createAiChatI18n()
  defaultI18n = instance
  provide(aiChatI18nKey, instance)
}

/**
 * 组件内使用 i18n
 * @returns Composer 实例，提供 t、locale 等 API
 */
export function useAiChatI18n() {
  const i18nInstance = inject<AiChatI18n | null>(aiChatI18nKey, null)

  // 如果外层提供了实例，直接使用
  if (i18nInstance) {
    return i18nInstance.global
  }

  // 否则使用默认实例，不存在则创建
  if (!defaultI18n) {
    defaultI18n = createAiChatI18n()
  }

  return defaultI18n.global
}
