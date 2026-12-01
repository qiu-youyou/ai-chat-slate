# 介绍

**AI Chatslate** 是一套面向 AI 聊天场景的 Vue 3 组件库，帮你快速搭建 ChatGPT / Claude 类对话产品。它的核心理念是**后端无关**：组件与 UI 逻辑不绑定任何 AI 服务，通过 `ChatAdapter` 接口即可对接任意后端。

## 何时使用

- 需要快速搭建 AI 对话界面（客服、助手、Agent 产品）
- 后端可能是 OpenAI、Claude 或自建服务，不希望被组件库绑定
- 需要流式输出（打字机效果）、中止控制、错误处理等开箱即用的能力

## 分包设计

| 包名                      | 职责   | 说明                                                              |
| ------------------------- | ------ | ----------------------------------------------------------------- |
| `@aichatslate/core`       | 逻辑层 | ChatAdapter 接口、`useChat` composable、流式处理                  |
| `@aichatslate/vue`        | 组件层 | ChatWindow / MessageList / MessageBubble / InputArea / StreamText |
| `@aichatslate/markdown`   | 富文本 | Markdown 渲染 + 代码块高亮（Shiki）                               |
| `@aichatslate/multimodal` | 多模态 | 文件上传、图片预览（Phase 2 规划）                                |
| `@aichatslate/agent`      | Agent  | 工具调用、思维链可视化（Phase 2 规划）                            |

只安装你需要的包即可，所有包均支持 tree-shaking。

## 路线图

- **Phase 1（当前）**：core + vue + markdown + 文档站
- **Phase 2**：多模态支持（multimodal）与 Agent 交互组件（agent）
- **Phase 3**：主题预设、高级 adapter（速率限制、用量统计）等商业化探索
