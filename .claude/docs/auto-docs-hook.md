# 自动文档生成系统

## 概述

本项目实现了完整的 API 文档自动化生成系统，支持：
- **Composables** - Vue 组合式函数（useChat、useTheme 等）
- **Vue 组件** - 所有导出的 .vue 组件
- **TypeScript 类型** - 核心类型定义和接口

当检测到新增 API 时，系统会自动提示生成对应的文档骨架。

## 已生成内容

✅ **Composables**: 5 个
- useChat, useTheme, useThemePreset, provideChat, useChatContext

✅ **组件**: 33 个
- 对话容器、消息展示、输入框、附件、工具调用等所有组件

✅ **类型定义**: 21 个  
- Message, ChatAdapter, StreamChunk, Attachment 等核心类型

**总计**: 59 个文档文件（部分已手动补充内容）

## 架构设计

```
源码变化
    ↓
Claude Code Hook (SessionStart)
    ↓
扫描 API 变化（composables/组件/类型）
    ↓
提示生成文档
    ↓
运行 pnpm docs:generate
    ↓
生成文档骨架 + 更新 VitePress 配置
```

## 核心组件

### 1. 文档生成脚本

**文件**: `scripts/generate-docs.mjs`

**功能**:
- 扫描 composables：从 `packages/{core,vue}/src/index.ts` 提取
- 扫描 Vue 组件：递归遍历 `packages/vue/src/**/*.vue`
- 扫描类型定义：从 `packages/core/src/types/index.ts` 提取
- 为新增 API 生成文档骨架
- 自动更新 VitePress 侧边栏配置（仅 composables）

**使用方式**:
```bash
# 检查文档状态（不生成）
pnpm docs:check

# 生成文档和更新配置
pnpm docs:generate
```

**识别规则**:

| API 类型 | 识别规则 | 示例 |
|---------|---------|------|
| Composable | 函数名以 `use` 开头 + 驼峰命名 | `useChat`, `useTheme` |
| 特殊函数 | `provideChat` 等上下文注入函数 | `provideChat` |
| Vue 组件 | `.vue` 文件（排除 `_` 开头） | `Message.vue` |
| 类型定义 | `export type/interface` 大写开头 | `Message`, `ChatAdapter` |

**文件命名转换**:
- `useChat` → `use-chat.md`
- `MessageBubble` → `message-bubble.md`  
- `provideChat` / `useChatContext` → `chat-context.md`（共享）
- `Message` (type) → `message.md`

### 2. Claude Code Hook

**文件**: `.claude/hooks/auto-docs.mjs`

**触发时机**:
- **SessionStart**: 会话启动时检查文档状态

**行为**:
- 检测到新 API 时，输出提示信息
- 不阻止工作流程，只给出友好提醒
- 提示运行 `pnpm docs:generate` 生成文档

**配置位置**: `.claude/settings.json`

### 3. Git Hooks（可选）

通过 `simple-git-hooks` 在 git commit 前检查文档状态：

```json
{
  "simple-git-hooks": {
    "pre-commit": "pnpm docs:check || true"
  }
}
```

注：当前未启用，避免过度打扰开发流程。如需启用，修改 `package.json` 中的配置。

### 4. CI 检查（推荐）

在 CI 流程中添加文档检查步骤：

```yaml
# .github/workflows/ci.yml
- name: Check API docs
  run: pnpm docs:check
```

## 工作流程

### 新增 Composable

1. 在 `packages/core/src` 或 `packages/vue/src` 中实现新的 composable
2. 在对应的 `index.ts` 中导出
3. 下次启动 Claude Code 会话时，hook 会检测到新增的 API
4. 运行 `pnpm docs:generate` 生成文档骨架
5. 手动补充文档内容（示例、参数说明、使用场景等）
6. 提交代码和文档

### 新增 Vue 组件

1. 在 `packages/vue/src` 中创建新组件（如 `MyComponent.vue`）
2. 在父目录的 `index.ts` 中导出（如果需要对外暴露）
3. 运行 `pnpm docs:generate`，自动生成组件文档
4. 手动补充 Props、Events、Slots 说明和示例
5. 提交代码和文档

### 新增类型定义

1. 在 `packages/core/src/types/` 中定义新类型
2. 在 `types/index.ts` 中导出
3. 运行 `pnpm docs:generate`，自动生成类型文档
4. 手动补充类型定义、属性说明和使用示例
5. 提交代码和文档

### 删除 API

1. 从源码中删除 API
2. 运行 `pnpm docs:check` 会提示有多余的文档
3. 手动删除对应的文档文件
4. 运行 `pnpm docs:generate` 更新配置（如果是 composable）

## 文档骨架内容

### Composable 文档

```markdown
# useExample

`useExample` 的说明待补充。

## 基础用法

\`\`\`ts
import { useExample } from '@ai-chat/vue'

// 使用示例待补充
\`\`\`

## API

### 参数

参数说明待补充

### 返回值

返回值说明待补充

## 示例

示例代码待补充
```

### 组件文档

```markdown
# ComponentName

`ComponentName` 组件的说明待补充。

## 基础用法

\`\`\`vue
<script setup>
import { ComponentName } from '@ai-chat/vue'
</script>

<template>
  <ComponentName />
</template>
\`\`\`

## Props

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `prop1` | `string` | 是 | 待补充 |

## Events

Events 说明待补充

## Slots

Slots 说明待补充

## 示例

示例代码待补充
```

### 类型文档

```markdown
# TypeName

`TypeName` 类型的说明待补充。

## 定义

\`\`\`typescript
// 类型定义待补充
\`\`\`

## 属性

属性说明待补充

## 使用示例

\`\`\`typescript
import type { TypeName } from '@ai-chat/core'

// 使用示例待补充
\`\`\`
```

## 配置说明

### Claude Code Hook 配置

**文件**: `.claude/settings.json`

```json
{
  "hooks": {
    "SessionStart": [
      {
        "type": "command",
        "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/auto-docs.mjs\""
      }
    ]
  }
}
```

### Codex 兼容配置

**文件**: `.claude/hooks/codex-map.json`

提供了 Claude Code 和 Codex 的 hook 映射，确保两端都能使用这个功能。

## 扩展性

### 支持新的包

修改 `scripts/generate-docs.mjs` 中的配置：

```javascript
const config = {
  packages: [
    { name: 'core', path: 'packages/core/src', category: 'composables' },
    { name: 'vue', path: 'packages/vue/src', category: 'composables' },
    // 添加新包
    { name: 'utils', path: 'packages/utils/src', category: 'utilities' },
  ],
  // ...
}
```

### 排除特定目录

修改组件扫描配置：

```javascript
const config = {
  components: {
    path: 'packages/vue/src',
    category: 'components',
    exclude: ['primitives', 'internal'], // 添加要排除的目录
  },
  // ...
}
```

### 自定义文档模板

修改 `generate-docs.mjs` 中的模板生成函数：
- `generateComposableDoc()` - Composable 文档模板
- `generateComponentDoc()` - 组件文档模板
- `generateTypeDoc()` - 类型文档模板

## 注意事项

1. **不要修改已存在的文档**: 脚本只会为新增的 API 生成文档骨架，已有文档不会被覆盖
2. **手动补充内容**: 生成的骨架需要手动补充详细内容、示例和使用说明
3. **特殊命名**: `provideChat` 和 `useChatContext` 共享 `chat-context.md` 文档
4. **VitePress 配置**: 只有 composables 的侧边栏配置会自动更新
5. **组件和类型**: 组件和类型的文档需要手动添加到 VitePress 配置中（或未来扩展自动化）
6. **Props 提取**: 组件 props 提取为简单实现，复杂 props 定义可能无法完全提取

## 故障排查

### Hook 没有触发

检查 `.claude/settings.json` 配置是否正确：

```bash
cat .claude/settings.json
```

### 文档生成失败

手动运行脚本查看详细错误：

```bash
node scripts/generate-docs.mjs
```

### 检查报告误报

可能的原因：
- 文件命名不匹配（检查 kebab-case 转换）
- 导出语句格式不标准
- `index.ts` 中使用了 `export *` 而非显式导出

## 维护清单

- [ ] 新增 composable 时运行 `pnpm docs:generate`
- [ ] 补充生成的文档骨架内容
- [ ] 删除 composable 时手动删除对应文档
- [ ] 定期运行 `pnpm docs:check` 检查状态
- [ ] CI 中加入文档检查步骤
