# PromptInputTextarea

`PromptInputTextarea` 放在 `PromptInput` 内，随文本内容增长到指定高度。按 `Enter` 换行，按 `Alt+Enter` 发送，Mac 上也支持 `Cmd+Enter`。输入法组合期间可照常确认候选。

配置上传函数的输入区支持粘贴剪贴板中的图片。发送事件由外层 `PromptInput` 发出。 [附件与提交用法](/components/prompt-input)

| 属性          | 类型     | 默认值   | 说明                         |
| ------------- | -------- | -------- | ---------------------------- |
| `placeholder` | `string` | `''`     | 占位文案。                   |
| `label`       | `string` | `'消息'` | 输入框的无障碍名称。         |
| `maxHeight`   | `number` | `130`    | 文本区最大高度，单位为像素。 |

通过组件 ref 调用 `focus()` 可聚焦输入框。
