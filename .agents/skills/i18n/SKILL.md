---
name: i18n
description: 为 ai-chat-slate 的 Vue 组件和 VitePress 页面添加中英文文案。创建组件或页面、修改用户可见文案或发现硬编码文案时使用。
---

# i18n Skill

当创建新组件或页面时，自动识别硬编码文案并添加 i18n 支持。

## 触发时机

- 创建新的 Vue 组件
- 创建新的 VitePress 页面
- 修改组件时发现硬编码的用户可见文案

## 工作流程

### 1. 识别硬编码文案

扫描组件/页面代码，查找：

- `aria-label="..."`
- `title="..."`
- `placeholder="..."`
- 模板中的中文或英文字符串文字
- 计算属性或方法中返回的文案字符串

**排除**：

- CSS 类名、id
- 变量名、函数名
- 注释
- 通过 props 传入的文案

### 2. 确定文案归属

**组件库文案** (`packages/vue/src/`)：

- 添加到 `packages/vue/src/i18n/locales/zh-CN.ts` 和 `en.ts`
- 按组件模块分组（如 `message.*`、`promptInput.*`）

**文档站文案** (`packages/docs/`):

- VitePress 页面：使用 VitePress 内置 i18n（如需要）
- Playground 组件：使用组件库的 i18n

### 3. 生成翻译键名

规则：

- 格式：`<module>.<key>`，如 `message.copy`、`promptInput.placeholder`
- 使用 camelCase
- 键名清晰描述用途
- 对于相同含义的文案复用同一个键

示例：

```
原文案：'发送消息'
键名：promptInput.send

原文案：'查看大图：{name}'
键名：attachment.viewImage
```

### 4. 更新语言包

**中文包** (`zh-CN.ts`):

```typescript
export default {
  <module>: {
    <key>: '原中文文案',
  },
} as const
```

**英文包** (`en.ts`):

```typescript
export default {
  <module>: {
    <key>: 'English translation',
  },
} as const
```

### 5. 更新组件代码

**添加 import**:

```vue
<script setup lang="ts">
import { useAiChatI18n } from '../i18n/index'

const { t } = useAiChatI18n()
```

**替换硬编码文案**:

```vue
<!-- 之前 -->
<button aria-label="发送消息">

<!-- 之后 -->
<button :aria-label="t('promptInput.send')">
```

**带插值的文案**:

```vue
<!-- 之前 -->
<button :aria-label="'查看大图：' + file.name">

<!-- 之后 -->
<button :aria-label="t('attachment.viewImage', { name: file.name })">
```

## 翻译质量要求

### 中文

- 简洁自然，符合中文表达习惯
- 避免直译英文
- 专业术语保持一致

### 英文

- 使用标准美式英语
- aria-label 使用动词短语（如 "Send message" 而非 "Sending message"）
- 保持简洁，避免过长

## 检查清单

创建/修改组件后检查：

- [ ] 所有硬编码文案已替换为 `t()` 调用
- [ ] 中英文语言包都已更新
- [ ] 翻译准确且自然
- [ ] 组件导入了 `useAiChatI18n`
- [ ] 插值参数正确传递
- [ ] 运行 `pnpm build` 验证构建

## 示例

### 创建新组件

假设创建 `NotificationToast.vue`：

```vue
<script setup lang="ts">
import { useAiChatI18n } from '../i18n/index'

const { t } = useAiChatI18n()
const props = defineProps<{ type: 'success' | 'error' }>()
</script>

<template>
  <div class="notification-toast" role="alert" :aria-label="t('notification.ariaLabel')">
    <slot>{{ t(`notification.${type}`) }}</slot>
  </div>
</template>
```

**更新语言包**:

```typescript
// zh-CN.ts
export default {
  // ...existing
  notification: {
    ariaLabel: '通知',
    success: '操作成功',
    error: '操作失败',
  },
}

// en.ts
export default {
  // ...existing
  notification: {
    ariaLabel: 'Notification',
    success: 'Operation successful',
    error: 'Operation failed',
  },
}
```

## 注意事项

1. **不要过度拆分键名**：相同或相近含义的文案可以复用
2. **保持语言包结构清晰**：按模块分组，避免嵌套过深
3. **测试不同语言**：切换语言后检查 UI 是否正常
4. **插值参数命名**：使用清晰的参数名，如 `{name}` 而非 `{0}`
5. **动态文案**：如果文案来自服务端数据，不需要 i18n
