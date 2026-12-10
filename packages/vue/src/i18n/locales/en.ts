import type { MessageSchema } from '../types'

/**
 * English language pack
 */
export default {
  message: {
    copy: 'Copy reply',
    copied: 'Reply copied',
    copyFailed: 'Copy failed',
    thumbUp: 'Like reply',
    thumbDown: 'Dislike reply',
    system: 'System',
  },
  conversation: {
    content: 'Conversation',
    scrollToLatest: 'Jump to latest message',
  },
  messageList: {
    ariaLabel: 'Conversation messages',
  },
  attachment: {
    viewImage: 'View image: {name}',
    empty: 'No attachments',
    remove: 'Remove attachment',
    removeNamed: 'Remove {name}',
  },
  thinking: {
    active: 'Thinking…',
    completed: 'Thought for {seconds} seconds',
    defaultTitle: 'Thinking process',
  },
  toolCall: {
    defaultTitle: 'Tool call',
    statusUnknown: 'Unknown',
    statusFailed: 'Failed',
    statusCompleted: 'Completed',
    statusRunning: 'Running',
    outputFailed: 'Execution failed',
    outputSuccess: 'Execution succeeded',
    arguments: 'Arguments',
  },
  promptInput: {
    send: 'Send message',
    stop: 'Stop reply',
    placeholder: 'Type a message, Enter to send, Shift+Enter for new line',
    label: 'Message',
    uploading: 'Uploading attachments…',
    uploadError: 'Failed to upload attachment. Please try again.',
    uploadIncomplete: 'Uploaded attachment is incomplete. Please try again.',
    attachmentsAriaLabel: 'Attachments to send',
    addImage: 'Add image',
    addFile: 'Add attachment',
  },
  preview: {
    imageAriaLabel: 'Image preview',
    closeAriaLabel: 'Close image preview',
    prevAriaLabel: 'Previous image',
    nextAriaLabel: 'Next image',
    fallbackAlt: 'Image failed to load',
  },
  languageToggle: {
    ariaLabel: 'Switch language',
    zhCN: '中文',
    en: 'English',
  },
} satisfies MessageSchema
