export { default as Button } from './primitives/Button.vue'
export { default as StatusBadge } from './primitives/StatusBadge.vue'
export { default as Shimmer } from './primitives/Shimmer.vue'

export { default as ChatWindow } from './conversation/ChatWindow.vue'
export { provideChat, useChatContext, ChatContextKey } from './conversation/chatContext.js'
export { default as Conversation } from './conversation/Conversation.vue'
export { default as ConversationContent } from './conversation/ConversationContent.vue'
export { default as ConversationEmpty } from './conversation/ConversationEmpty.vue'
export { default as ConversationScrollBtn } from './conversation/ConversationScrollBtn.vue'

export { default as MessageList } from './message/MessageList.vue'
export { default as MessageBubble } from './message/MessageBubble.vue'
export { default as StreamText } from './message/StreamText.vue'
export { default as Message } from './message/Message.vue'
export { default as MessageContent } from './message/MessageContent.vue'
export { default as MessageActions } from './message/MessageActions.vue'
export { default as MessageAction } from './message/MessageAction.vue'
export { default as MessageAttachments } from './message/MessageAttachments.vue'

export { default as InputArea } from './prompt-input/InputArea.vue'
export { default as PromptInput } from './prompt-input/PromptInput.vue'
export { default as PromptInputHeader } from './prompt-input/PromptInputHeader.vue'
export { default as PromptInputBody } from './prompt-input/PromptInputBody.vue'
export { default as PromptInputTextarea } from './prompt-input/PromptInputTextarea.vue'
export { default as PromptInputFilePicker } from './prompt-input/PromptInputFilePicker.vue'
export { default as PromptInputAttachmentList } from './prompt-input/PromptInputAttachmentList.vue'
export type {
  PromptInputFile,
  PromptInputFileValidator,
  PromptInputUploader,
} from './prompt-input/promptInputFiles'
export { default as PromptInputFooter } from './prompt-input/PromptInputFooter.vue'
export { default as PromptInputTools } from './prompt-input/PromptInputTools.vue'
export { default as PromptInputButton } from './prompt-input/PromptInputButton.vue'
export { default as PromptInputSubmit } from './prompt-input/PromptInputSubmit.vue'

export { default as Attachments } from './attachment/Attachments.vue'
export { default as Attachment } from './attachment/Attachment.vue'
export { default as AttachmentPreview } from './attachment/AttachmentPreview.vue'
export { default as AttachmentInfo } from './attachment/AttachmentInfo.vue'
export { default as AttachmentRemove } from './attachment/AttachmentRemove.vue'
export { default as AttachmentEmpty } from './attachment/AttachmentEmpty.vue'

export { default as ToolCall } from './tool-call/ToolCall.vue'
export { default as ToolCallPanel } from './tool-call/ToolCallPanel.vue'
export { default as ToolCallHeader } from './tool-call/ToolCallHeader.vue'
export { default as ToolCallContent } from './tool-call/ToolCallContent.vue'
export { default as ToolCallInput } from './tool-call/ToolCallInput.vue'
export { default as ToolCallOutput } from './tool-call/ToolCallOutput.vue'

export { default as ComparisonMessage } from './comparison/ComparisonMessage.vue'

export { default as ThinkingBlock } from './thinking/ThinkingBlock.vue'
export { default as ThinkingChain } from './thinking/ThinkingChain.vue'

export { useTheme, themeStorageKey } from './theme/useTheme'
export type { ThemePreference, UseThemeOptions } from './theme/useTheme'
export { useThemePreset } from './theme/useThemePreset'
export { themePresets } from './theme/presets'
export type { ThemeOverrides, ThemePresetKey } from './theme/presets'
export { themeTokens, tokenGroups, tokenProperties } from './theme/tokens-meta'
export type { ThemeMode, ThemeToken, TokenLayer } from './theme/tokens-meta'
export { themeBreakpoints } from './theme/breakpoints'
export type { ThemeBreakpoint } from './theme/breakpoints'

export { default as ImageLightbox } from './preview/ImageLightbox.vue'

export { createAiChatI18n, provideAiChatI18n, useAiChatI18n, aiChatI18nKey } from './i18n/index'
export type { AiChatI18n } from './i18n/index'
export type { MessageSchema, SupportedLocale, LocaleOptions } from './i18n/types'
export { default as LanguageToggle } from './shared/LanguageToggle.vue'
export type { LanguageOption } from './shared/languageOption'
