/**
 * 内置语言包共享的消息结构
 */
export type MessageSchema = {
  message: {
    copy: string
    copied: string
    copyFailed: string
    thumbUp: string
    thumbDown: string
    system: string
  }
  conversation: {
    content: string
    scrollToLatest: string
  }
  messageList: {
    ariaLabel: string
  }
  attachment: {
    viewImage: string
    empty: string
    remove: string
    removeNamed: string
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
    arguments: string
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
    addImage: string
    addFile: string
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
