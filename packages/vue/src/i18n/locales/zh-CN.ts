import type { MessageSchema } from '../types'

/**
 * 中文（简体）语言包
 */
export default {
  message: {
    copy: '复制回复',
    copied: '已复制回复',
    copyFailed: '复制失败',
    thumbUp: '赞同回复',
    thumbDown: '不赞同回复',
    system: '系统',
  },
  conversation: {
    content: '对话内容',
    scrollToLatest: '回到最新消息',
  },
  messageList: {
    ariaLabel: '对话消息',
  },
  attachment: {
    viewImage: '查看大图：{name}',
    empty: '暂无附件',
    remove: '移除附件',
    removeNamed: '移除 {name}',
  },
  thinking: {
    active: '正在思考…',
    completed: '已思考 {seconds} 秒',
    defaultTitle: '思考过程',
  },
  toolCall: {
    defaultTitle: '工具调用',
    statusUnknown: '未知',
    statusFailed: '失败',
    statusCompleted: '完成',
    statusRunning: '调用中',
    outputFailed: '执行失败',
    outputSuccess: '执行成功',
    arguments: '参数',
  },
  promptInput: {
    send: '发送消息',
    stop: '停止回复',
    placeholder: '输入消息，Enter 发送，Shift+Enter 换行',
    label: '消息',
    uploading: '正在上传附件…',
    uploadError: '附件上传失败，请重试。',
    uploadIncomplete: '上传返回的附件不完整，请重试。',
    attachmentsAriaLabel: '待发送附件',
    addImage: '添加图片',
    addFile: '添加附件',
  },
  preview: {
    imageAriaLabel: '图片预览',
    closeAriaLabel: '关闭图片预览',
    prevAriaLabel: '上一张',
    nextAriaLabel: '下一张',
    fallbackAlt: '图片加载失败',
  },
  languageToggle: {
    ariaLabel: '切换语言',
    zhCN: '中文',
    en: 'English',
  },
} satisfies MessageSchema
