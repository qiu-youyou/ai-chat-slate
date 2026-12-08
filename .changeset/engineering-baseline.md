---
'@aichatslate/core': patch
'@aichatslate/vue': minor
---

停止回复后可立即发送下一条消息。修复 NodeNext 项目导入 Core 类型时的解析问题。

统一 Vue 组件的主题默认值。按钮文字使用 `--ai-chat-button-text-color` 定制，输入区的发送按钮文字使用 `--ai-chat-send-text-color` 定制。

组合组件移除了内部的 `legacy` 属性。原有界面和交互由 `InputArea` 和 `MessageBubble` 提供。
