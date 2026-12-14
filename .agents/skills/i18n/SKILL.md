---
name: i18n
description: 为 ai-chat-slate Vue 组件、Markdown 渲染包和 Playground 新增、修改或审查中英文界面文案，处理硬编码文案、语言切换和文本 props 的默认值。
---

# i18n

## 文案归属

- **Vue 组件库** · 内置文案进 `packages/vue/src/i18n/locales/`。`zh-CN.ts` 和 `en.ts` 随同一改动更新，两份都保留 `satisfies MessageSchema`。新增、改名或移除键时，同步更新 `packages/vue/src/i18n/types.ts` 的 `MessageSchema` 和受影响的调用点。
- **Markdown 渲染包** · 在 [locale.ts](../../../packages/markdown/src/locale.ts) 的 `markdownMessages` 中同步维护中英文扁平键。由宿主传入 `locale`，未传时沿用 `zh-CN`。`MarkdownRenderer` 将语言传给 `CodeBlock` 和 `MermaidPreview`，子组件通过 `computed` 读取当前语言的文案。保持包独立，不引入 `@ai-chat/vue` 或 `vue-i18n`。
- **Playground** · 专用文案放在 `packages/docs/.vitepress/utils/playground-messages.ts`，同步维护 `zh-CN` 和 `en`，保留 `en: typeof zhCN` 的结构检查。`PlaygroundApp.vue` 将它们合并到当前实例的 `playground.*`。组件库已有的通用文案可直接复用。
- **普通 VitePress 页面** · 页面正文、导航和侧栏沿用文档站现有语言配置。

## Vue 组件库与 Playground 的修改方式

1. **找齐本次涉及的内置文案。** 检查模板、文本 props 默认值、计算属性和事件回调，覆盖按钮、空态、加载和错误提示，以及 `placeholder`、`title`、`aria-label`、`alt` 和屏幕阅读器播报。组件自行展示的文案必须进字典。消息正文、文件名、服务端原始内容和调用方传入的 props 或 slot 由来源方负责，本组件照常渲染。
2. **先查同用途的键。** 沿用 `<module>.<camelCaseKey>`，按语义复用。状态不同或含义不同的文案分别建键。动态数据用命名插值，两种语言保留相同的参数名，由各自的翻译决定语序。动作类无障碍标签用简短、明确的动词短语。
3. **从当前语言实例取词。** 在组件 `setup` 中用 `const { t } = useAiChatI18n()`。库内从相对路径 `i18n/index` 导入，Playground 子组件从 `@ai-chat/vue` 导入。创建实例的组件直接使用该实例的 `i18n.global`。需要随语言切换更新的文案在模板或 `computed` 中取词。事件提示在回调执行时取词。
4. **props 优先，翻译兜底。** 可选文案用 `props.label ?? t(...)`，保留调用方显式传入的空字符串。`withDefaults` 和解构默认值中禁止硬编码内置文案。

取词和 props 兜底可参考 `ConversationContent.vue` 中的写法。

```ts
import { computed } from 'vue'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{ label?: string }>()
const { t } = useAiChatI18n()
const logLabel = computed(() => props.label ?? t('conversation.content'))
```

模板里可直接绑定带参数的文案，例如 `:aria-label="t('attachment.viewImage', { name: file.name })"`。两份字典中的占位符都是 `{name}`。

## 验证

- **改了 Vue 组件库字典结构或类型** · 运行 `pnpm type-check`，确认两份字典仍符合 `MessageSchema`。
- **改了 Vue 组件取词或默认值** · 运行 `pnpm test packages/vue/src/i18n/i18n.test.ts` 及受影响的组件测试。核对已挂载组件切换 `zh-CN` / `en` 后能更新，显式 props（包括空字符串）继续优先。涉及插值时检查实际渲染值。
- **改了 Markdown 文案** · 运行 `pnpm test packages/markdown/src`，核对默认语言和挂载后切换 `locale` 的表现。按改动检查复制反馈、图示预览状态和 iframe 标题。
- **改了 Playground** · 在 `pnpm dev` 启动的 Playground 切换语言，触发改动涉及的状态，检查可见文案、无障碍标签及英文较长时的布局。涉及字典接入或文档站配置时，运行 `pnpm --filter ./packages/docs build`。

涉及实例注入、宿主语言同步或覆盖内置翻译时，查阅[项目国际化指南](../../../packages/docs/guide/i18n.md)。
