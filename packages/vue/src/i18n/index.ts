import { effectScope, getCurrentInstance, inject, provide, type App, type InjectionKey } from 'vue'
import { createI18n, type DefineLocaleMessage } from 'vue-i18n'
import zhCN from './locales/zh-CN'
import en from './locales/en'
import type { LocaleOptions, MessageSchema, SupportedLocale } from './types'

export type { MessageSchema, SupportedLocale, LocaleOptions } from './types'

const defaultI18nByApp = new WeakMap<App, AiChatI18n>()

/**
 * 创建 AI Chat 组件库的 i18n 实例
 */
export function createAiChatI18n(options?: LocaleOptions) {
  const messages: Record<SupportedLocale, MessageSchema> & Record<string, DefineLocaleMessage> = {
    'zh-CN': structuredClone(zhCN),
    en: structuredClone(en),
  }
  const i18n = createI18n({
    legacy: false,
    locale: options?.locale ?? 'zh-CN',
    fallbackLocale: options?.fallbackLocale ?? 'en',
    messages,
  })
  return Object.assign(i18n, {
    setAiChatLocale(locale: string) {
      i18n.global.locale.value = locale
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
  provide(aiChatI18nKey, i18n ?? createAiChatI18n())
}

/**
 * 组件内使用 i18n
 * @returns Composer 实例，提供 t、locale 等 API
 */
export function useAiChatI18n() {
  const app = getCurrentInstance()?.appContext.app
  if (!app) throw new Error('useAiChatI18n() must be called in component setup.')

  const provided = inject(aiChatI18nKey, null)
  if (provided) return provided.global

  let fallback = defaultI18nByApp.get(app)
  if (!fallback) {
    // 默认实例的生命周期跟随 Vue 应用，可供独立挂载的兄弟组件共享。
    const scope = effectScope(true)
    fallback = scope.run(() => createAiChatI18n())!
    defaultI18nByApp.set(app, fallback)
    app.onUnmount(() => {
      scope.stop()
      defaultI18nByApp.delete(app)
    })
  }

  return fallback.global
}
