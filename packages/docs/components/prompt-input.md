# PromptInput 系列

`PromptInput` 组合文字输入、附件预览和发送。按 `Enter` 换行，按 `Alt+Enter` 发送。Mac 上也可以按 `Cmd+Enter` 发送。

<DemoContainer>
  <PromptInput>
    <PromptInputBody>
      <PromptInputTextarea placeholder="输入消息…" />
    </PromptInputBody>
    <PromptInputFooter>
      <PromptInputSubmit />
    </PromptInputFooter>
  </PromptInput>
</DemoContainer>

## 接入附件

`PromptInputFilePicker` 提供图片和文件入口。聚焦输入框可粘贴图片，文件可拖到输入区。四种操作都会立即在 `PromptInputAttachmentList` 显示本地预览。

发送时，`uploadFiles` 收到本次选中的文件和取消信号。按输入顺序返回同等数量的 `Attachment`，随后 `send` 将附件连同正文交给聊天适配器。上传失败时会保留草稿和待发文件，可再点发送重试。 [打开 Playground](/playground)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { Attachment } from '@ai-chat/core'
import {
  PromptInput,
  PromptInputAttachmentList,
  PromptInputBody,
  PromptInputFilePicker,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@ai-chat/vue'
import type { PromptInputFile, PromptInputUploader } from '@ai-chat/vue'

const props = defineProps<{
  streaming: boolean
  send: (text: string, attachments?: Attachment[]) => Promise<void>
  abort: () => void
}>()
const draft = ref('')
const files = ref<PromptInputFile[]>([])

const uploadFiles: PromptInputUploader = async (items, { signal }) => {
  const body = new FormData()
  for (const { file } of items) body.append('files', file)
  body.set('fileIds', JSON.stringify(items.map(({ id }) => id)))

  // 应用的上传接口按请求顺序返回 Attachment[]。
  const response = await fetch('/api/attachments', { method: 'POST', body, signal })
  if (!response.ok) throw new Error('附件上传失败，请重试。')
  const attachments: Attachment[] = await response.json()
  return attachments
}
</script>

<template>
  <PromptInput
    v-model="draft"
    v-model:files="files"
    :status="streaming ? 'streaming' : 'ready'"
    :upload-files="uploadFiles"
    @send="props.send"
    @abort="props.abort"
  >
    <PromptInputHeader v-if="files.length">
      <PromptInputAttachmentList />
    </PromptInputHeader>
    <PromptInputBody inline>
      <PromptInputFilePicker kind="image" />
      <PromptInputFilePicker kind="file" />
      <PromptInputTextarea placeholder="输入消息…" />
      <PromptInputSubmit />
    </PromptInputBody>
  </PromptInput>
</template>
```

## API

用 `PromptInputBody inline` 将文件入口、文本区和发送按钮放在同一行。

| 属性或事件                 | 用法                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `v-model`                  | 连接文字草稿，类型为 `string`。                                                                             |
| `v-model:files`            | 连接待发文件，类型为 `PromptInputFile[]`。多会话应用可以把它与草稿一起存放。                                |
| `status`、`disabled`       | `status` 接收 `ready` 或 `streaming`。生成时按钮切换为停止，仍可编辑下一条消息。`disabled` 禁用输入与提交。 |
| `attachments`              | 传入已有的 `Attachment[]`，与本次上传结果一起发送。调用方维护这些附件。                                     |
| `uploadFiles`              | 提供 `PromptInputUploader` 才启用文件入口。应用负责存储和权限校验。                                         |
| `validateFile`             | 提供 `PromptInputFileValidator`，可根据文件及当前待发列表返回拒绝原因。                                     |
| `send(text, attachments?)` | 用户提交后触发。可以仅发送附件，此时正文是空字符串。                                                        |
| `abort()`                  | 用户点击停止回复时触发。                                                                                    |
| `cancelUpload()`           | 通过组件 ref 调用，取消本次上传并保留草稿。卸载输入区时也会取消上传。                                       |

按会话持有文字和待发文件，给 `PromptInput` 设置会话 ID 作为 `key`。上传函数把 `signal` 传给底层请求。文件 `id` 在草稿中保持稳定，应用可用它在服务端处理部分上传后的幂等重试。
