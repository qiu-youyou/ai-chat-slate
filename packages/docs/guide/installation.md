# 安装

组件库使用 Vue 3.5 及以上版本，并随包提供 TypeScript 类型声明。

| 包                      | 用途                                               |
| ----------------------- | -------------------------------------------------- |
| `@aichatslate/core`     | `useChat`、`ChatAdapter` 类型和内置 mock 适配器    |
| `@aichatslate/vue`      | 聊天布局、消息、输入区和按钮组件，与 core 搭配使用 |
| `@aichatslate/markdown` | Markdown 渲染和 Shiki 代码高亮，可单独使用         |

## 从 npm 安装

包发布后，在 Vue 项目中安装聊天核心和组件。

```bash
pnpm add @aichatslate/core @aichatslate/vue
```

在应用入口引入 Vue 组件的样式。

```ts
import '@aichatslate/vue/style.css'
```

### 按需安装 Markdown 组件

```bash
pnpm add @aichatslate/markdown
```

```ts
import '@aichatslate/markdown/style.css'
```

使用 npm 时，把命令里的 `pnpm add` 换成 `npm install`。只需要对话状态管理时，可单独安装 `@aichatslate/core`，它是纯逻辑包。

## 从源码安装

开发仓库使用 pnpm 9.15.9，支持 Node.js 22.22.2+（22.x）、24.15.0+（24.x）或 26 及以上版本。

在源码仓库运行 `pnpm install` 和 `pnpm dev` 即可打开文档站，试用各组件。

如果要在其他 Vue 项目中试用，在仓库根目录构建并打包。

```bash
pnpm install
pnpm build
mkdir -p dist
pnpm --dir packages/core pack --pack-destination "$PWD/dist"
pnpm --dir packages/vue pack --pack-destination "$PWD/dist"
pnpm --dir packages/markdown pack --pack-destination "$PWD/dist"
```

然后在 Vue 项目中安装生成的包，把路径和版本号换成实际值。

```bash
pnpm add /path/to/ai-chat-slate/dist/aichatslate-core-0.1.0.tgz /path/to/ai-chat-slate/dist/aichatslate-vue-0.1.0.tgz
pnpm add /path/to/ai-chat-slate/dist/aichatslate-markdown-0.1.0.tgz
```

样式入口和 npm 安装方式相同。
