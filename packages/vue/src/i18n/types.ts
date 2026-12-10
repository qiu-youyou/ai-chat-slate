import type zhCN from './locales/zh-CN'

/**
 * 语言包消息类型（从中文语言包推断）
 */
export type MessageSchema = typeof zhCN

/**
 * 支持的语言代码
 */
export type SupportedLocale = 'zh-CN' | 'en'

/**
 * 语言配置选项
 */
export interface LocaleOptions {
  locale?: SupportedLocale
  fallbackLocale?: SupportedLocale
}
