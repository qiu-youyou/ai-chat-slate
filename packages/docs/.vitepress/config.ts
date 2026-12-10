import { copyFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

// config.ts 位于 packages/docs/.vitepress/ 内，向上两级到 packages/
const packagesDir = fileURLToPath(new URL('../../', import.meta.url))
const previewFile = 'mermaid-preview.html'
const previewPath = `${packagesDir}markdown/dist/${previewFile}`
const mathCss = `${packagesDir}markdown/dist/math.css`
const repository = 'https://github.com/qiu-youyou/ai-chat-slate'

/**
 * dev / 文档构建直接引用各包源码（src），KaTeX 样式与 Mermaid 预览单独构建。
 * 发布消费时则通过各包 package.json 的 exports 解析 dist 产物。
 */
const srcAliases = [
  { find: /^@ai-chat\/markdown\/math\.css$/, replacement: mathCss },
  {
    find: /^@ai-chat\/vue\/style\.css$/,
    replacement: `${packagesDir}vue/src/styles/tokens.css`,
  },
  { find: /^@ai-chat\/core$/, replacement: `${packagesDir}core/src/index.ts` },
  { find: /^@ai-chat\/vue$/, replacement: `${packagesDir}vue/src/index.ts` },
  { find: /^@ai-chat\/markdown$/, replacement: `${packagesDir}markdown/src/index.ts` },
]

export default defineConfig({
  title: 'AI Chatslate',
  description: '后端无关的 AI 聊天界面组件库（Vue 3 + TypeScript）',
  lang: 'zh-CN',
  head: [['link', { rel: 'icon', href: '/favicon.ico' }]],
  async buildEnd(siteConfig) {
    await copyFile(previewPath, join(siteConfig.outDir, previewFile))
  },
  vite: {
    plugins: [
      {
        name: 'layer-vitepress-reset',
        enforce: 'pre',
        transform(css, id) {
          if (
            id.endsWith('/vitepress/dist/client/theme-default/styles/base.css') ||
            id.endsWith('/vitepress/dist/client/theme-default/styles/components/vp-doc.css')
          ) {
            return `@layer vitepress-reset, ai-chat-base, ai-chat-tokens, ai-chat-components, ai-chat-animations;\n@layer vitepress-reset {\n${css}\n}`
          }
        },
      },
      {
        name: 'docs-mermaid-preview',
        configureServer(server) {
          const route = server.config.base + previewFile
          server.middlewares.use((req, res, next) => {
            if (req.url?.split('?')[0] !== route) return next()
            // Serve the CSP-hashed page without Vite HTML injection.
            void readFile(previewPath).then((html) => {
              res.setHeader('Content-Type', 'text/html; charset=utf-8')
              res.end(html)
            }, next)
          })
        },
      },
    ],
    resolve: {
      alias: srcAliases,
    },
  },
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started', activeMatch: '^/guide/' },
      { text: '组件', link: '/components/conversation', activeMatch: '^/components/' },
      { text: 'Composables', link: '/composables/use-chat', activeMatch: '^/composables/' },
      { text: '主题配置', link: '/theme-builder' },
      { text: 'Playground', link: '/playground', activeMatch: '^/(demo/)?playground' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '介绍', link: '/guide/introduction' },
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '安装', link: '/guide/installation' },
            { text: '使用指南', link: '/guide/usage' },
            { text: '组件一览', link: '/guide/components' },
            { text: 'ChatAdapter', link: '/guide/adapter' },
            { text: '主题定制', link: '/guide/theming' },
            { text: '国际化', link: '/guide/i18n' },
          ],
        },
      ],
      '/components/': [
        {
          text: '对话容器',
          items: [
            { text: 'Conversation', link: '/components/conversation' },
            { text: 'ConversationScrollBtn', link: '/components/conversation-scroll-btn' },
          ],
        },
        {
          text: '消息展示',
          items: [
            { text: 'Message', link: '/components/message' },
            { text: 'MessageActions', link: '/components/message-actions' },
            { text: 'MessageAttachments', link: '/components/message-attachments' },
          ],
        },
        {
          text: 'AI 过程展示',
          items: [
            { text: 'ToolCall', link: '/components/tool-call' },
            { text: 'ToolCallPanel', link: '/components/tool-call-panel' },
            { text: 'ThinkingBlock', link: '/components/thinking-block' },
            { text: 'ThinkingChain', link: '/components/thinking-chain' },
            { text: 'ComparisonMessage', link: '/components/comparison-message' },
          ],
        },
        {
          text: '输入与附件',
          items: [
            { text: 'PromptInput', link: '/components/prompt-input' },
            { text: 'Attachments', link: '/components/attachments' },
          ],
        },
        {
          text: '基础元素',
          items: [
            { text: 'Button', link: '/components/button' },
            { text: 'Shimmer', link: '/components/shimmer' },
            { text: 'StreamText', link: '/components/stream-text' },
          ],
        },
        {
          text: 'Markdown 渲染',
          items: [
            { text: 'MarkdownRenderer', link: '/components/markdown-renderer' },
            { text: 'CodeBlock', link: '/components/code-block' },
          ],
        },
      ],
      '/composables/': [
        {
          text: 'Composables',
          items: [
            { text: 'useChat', link: '/composables/use-chat' },
            { text: 'useTheme', link: '/composables/use-theme' },
            { text: '对话上下文', link: '/composables/chat-context' },
          ],
        },
      ],
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清空搜索',
            backButtonTitle: '关闭搜索',
            noResultsText: '找不到结果',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    socialLinks: [{ icon: 'github', link: repository }],
    editLink: {
      pattern: `${repository}/edit/main/packages/docs/:path`,
      text: '在 GitHub 上编辑此页',
    },
    footer: {
      message: '基于 MIT 许可证开源',
      copyright: 'AI Chatslate',
    },
    skipToContentLabel: '跳转到正文',
    outline: { label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '文档菜单',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到亮色模式',
    darkModeSwitchTitle: '切换到暗色模式',
  },
})
