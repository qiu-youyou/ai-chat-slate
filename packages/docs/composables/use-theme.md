<script setup lang="ts">
import { useTheme } from '@ai-chat/vue'

const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme()
</script>

# useTheme

`useTheme(options?)` 提供主题管理能力，包括亮暗模式切换、系统主题跟随和浏览器持久化。

## 基础用法

<DemoContainer>
  <div class="demo-stack">
    <div class="demo-actions">
      <Button @click="setTheme('light')">亮色</Button>
      <Button @click="setTheme('dark')">暗色</Button>
      <Button @click="setTheme('system')">跟随系统</Button>
      <Button variant="secondary" @click="toggleTheme">切换</Button>
    </div>
    <p role="status">
      当前偏好：<code>{{ theme }}</code> / 实际模式：<code>{{ resolvedTheme }}</code>
    </p>
  </div>
</DemoContainer>

```ts
import { useTheme } from '@ai-chat/vue'

const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme()
```

## 嵌入模式

默认情况下 `useTheme()` 会在 `<html>` 元素上设置 `data-theme` 属性并持久化用户偏好。

当组件嵌入到已有应用中时，可以使用 `target: 'component'` 模式：

```ts
const { resolvedTheme } = useTheme({ target: 'component' })
```

```vue
<template>
  <div :data-theme="resolvedTheme">
    <Conversation :chat="chat" />
  </div>
</template>
```

这样主题属性只会应用在你指定的容器上，不会影响宿主页面。

## 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options.target` | `'html' \| 'component'` | `'html'` | `html` 模式在文档根元素设置主题，`component` 模式需要手动绑定 |
| `options.persist` | `boolean` | `true` | 是否将用户偏好保存到 localStorage |
| `options.storageKey` | `string` | `'ai-chatslate-theme'` | localStorage 存储键名 |

## 返回值

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `theme` | `Ref<ThemePreference>` | 用户偏好：`'light'` / `'dark'` / `'system'` |
| `resolvedTheme` | `Ref<ThemeMode>` | 实际生效的主题：`'light'` / `'dark'` |
| `setTheme` | `(preference: ThemePreference) => void` | 设置主题偏好 |
| `toggleTheme` | `() => void` | 在 light 和 dark 之间切换 |

当偏好为 `'system'` 时，`resolvedTheme` 会跟随操作系统的亮暗模式设置。

## SSR 闪烁处理

为避免服务端渲染时的主题闪烁，可以在 HTML `<head>` 中提前设置 `data-theme`：

```html
<script>
  (function() {
    try {
      const stored = localStorage.getItem('ai-chatslate-theme')
      const preference = stored === 'light' || stored === 'dark' || stored === 'system' 
        ? stored 
        : 'system'
      
      const theme = preference === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : preference
      
      document.documentElement.dataset.theme = theme
    } catch (e) {}
  })()
</script>
```

这段脚本需要与 `useTheme()` 使用相同的 `storageKey`（上面使用的是默认值）。
