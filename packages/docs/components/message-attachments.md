# MessageAttachments

在消息气泡内渲染附件列表，支持图片缩略图、文件图标和点击大图预览。

## Props

| 属性          | 类型                           | 默认值     | 说明                                                |
| ------------- | ------------------------------ | ---------- | --------------------------------------------------- |
| `attachments` | `Attachment[]`                 | —          | 附件数组                                            |
| `layout`      | `'inline' \| 'grid' \| 'list'` | `'inline'` | 排列方式                                            |
| `clickable`   | `boolean`                      | `false`    | 开启后图片附件可点击，弹出 `ImageLightbox` 大图预览 |

## 基础用法

```vue
<script setup>
import { MessageAttachments } from '@ai-chat/vue'
const attachments = [
  { type: 'image', url: '/demo.png', name: '截图.png', mimeType: 'image/png' },
  { type: 'file', url: '/report.pdf', name: '报告.pdf', mimeType: 'application/pdf' },
]
</script>

<template>
  <!-- 图文混排，网格布局 -->
  <MessageAttachments :attachments="attachments" layout="grid" />
</template>
```

## 大图预览

传入 `clickable` 时，图片附件渲染为可点击缩略图，点击弹出 `ImageLightbox`。同一消息内多张图片可左右切换。

```vue
<template>
  <MessageAttachments
    :attachments="message.attachments"
    :clickable="true"
    :layout="hasImages ? 'grid' : 'inline'"
  />
</template>
```

## 自定义插槽

默认渲染 `Attachment` 组件；如需自定义每项，使用默认 slot：

```vue
<template>
  <MessageAttachments :attachments="attachments">
    <template v-for="(attachment, index) in attachments" :key="index" #default="{ attachment }">
      <MyCustomAttachment :data="attachment" />
    </template>
  </MessageAttachments>
</template>
```
