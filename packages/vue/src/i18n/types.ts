/**
 * 语言包消息类型（从中文语言包推断结构）
 */
export interface MessageSchema {
  message: {
    copy: string
    copied: string
    copyFailed: string
    thumbUp: string
    thumbDown: string
  }
  messageList: {
    ariaLabel: string
  }
  attachment: {
    viewImage: string
    empty: string
  }
  thinking: {
    active: string
    completed: string
    defaultTitle: string
  }
  toolCall: {
    defaultTitle: string
    statusUnknown: string
    statusFailed: string
    statusCompleted: string
    statusRunning: string
    outputFailed: string
    outputSuccess: string
  }
  promptInput: {
    send: string
    stop: string
    placeholder: string
    label: string
    uploading: string
    uploadError: string
    uploadIncomplete: string
    attachmentsAriaLabel: string
  }
  preview: {
    imageAriaLabel: string
    closeAriaLabel: string
    prevAriaLabel: string
    nextAriaLabel: string
    fallbackAlt: string
  }
  languageToggle: {
    ariaLabel: string
    zhCN: string
    en: string
  }
}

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
