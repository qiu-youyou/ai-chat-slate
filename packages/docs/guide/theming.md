# 主题定制

聊天组件通过 `--ai-chat-*` CSS 变量读取主题。默认值随 `@aichatslate/vue/style.css` 一起加载，默认主题色为 `#6265f1`。在 `:root` 上设置全站主题，或把变量放在容器类上，让同一页面的不同对话各自使用一套配色。

<DemoContainer style="--ai-chat-primary: #0f766e; --ai-chat-button-radius: 999px">
  <Button>品牌色按钮</Button>
</DemoContainer>

```css
.brand-chat {
  --ai-chat-primary: #0f766e;
  --ai-chat-user-bubble-bg: #0f766e;
  --ai-chat-user-bubble-text-color: #ffffff;
  --ai-chat-button-radius: 999px;
  --ai-chat-button-text-color: #ffffff;
}

.dark .brand-chat {
  --ai-chat-bg: #171b24;
  --ai-chat-text-color: #e5edf8;
  --ai-chat-border-color: #384559;
  --ai-chat-bubble-bg: #232d3c;
  --ai-chat-input-bg: #232d3c;
}
```

将 `brand-chat` 加到包裹聊天组件的容器。在需要暗色显示时，将 `dark` 加到该容器的祖先元素。

## CSS 变量

| 用途                         | 变量                                                                                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 容器、文字与边框             | `--ai-chat-bg`、`--ai-chat-text-color`、`--ai-chat-muted-color`、`--ai-chat-border-color`                                                                              |
| 主题色                       | `--ai-chat-primary`                                                                                                                                                    |
| 布局                         | `--ai-chat-gap`、`--ai-chat-radius`                                                                                                                                    |
| 输入区与按钮                 | `--ai-chat-input-bg`、`--ai-chat-input-radius`、`--ai-chat-button-radius`、`--ai-chat-button-text-color`、`--ai-chat-send-text-color`                                  |
| 消息气泡                     | `--ai-chat-bubble-bg`、`--ai-chat-bubble-radius`                                                                                                                       |
| 用户消息                     | `--ai-chat-user-bubble-bg`、`--ai-chat-user-bubble-text-color`                                                                                                         |
| 系统消息与 Markdown 内联代码 | `--ai-chat-system-bubble-bg`、`--ai-chat-system-text-color`（用于系统消息）                                                                                            |
| 头像                         | `--ai-chat-avatar-bg`、`--ai-chat-avatar-text-color`                                                                                                                   |
| 代码块                       | `--ai-chat-code-bg`、`--ai-chat-code-border-color`、`--ai-chat-code-header-bg`、`--ai-chat-code-lang-color`、`--ai-chat-code-text-color`、`--ai-chat-code-font-family` |

用 `--ai-chat-prompt-input-bg` 和 `--ai-chat-prompt-input-radius` 单独定制组合输入框，用 `--ai-chat-message-user-bg` 和 `--ai-chat-message-user-text-color` 单独定制组合消息的用户气泡。省略这些变量时，组件仍会读取表中的共用变量。

`CodeBlock` 的语法颜色由 Shiki 的 `theme` prop 控制。CSS 变量控制外框、语言标签和纯文本回退样式。详见 [CodeBlock](/components/code-block)。
