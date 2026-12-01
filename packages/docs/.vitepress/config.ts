import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

// config.ts 位于 packages/docs/.vitepress/ 内，向上一级到 packages/
const packagesDir = fileURLToPath(new URL('../../', import.meta.url))

/**
 * dev / 文档构建直接引用各包源码（src），无需先构建库包。
 * 发布消费时则通过各包 package.json 的 exports 解析 dist 产物。
 */
const srcAliases = [
  { find: /^@ai-chat\/core$/, replacement: `${packagesDir}core/src/index.ts` },
  { find: /^@ai-chat\/vue$/, replacement: `${packagesDir}vue/src/index.ts` },
  { find: /^@ai-chat\/markdown$/, replacement: `${packagesDir}markdown/src/index.ts` },
]

export default defineConfig({
  title: 'ai-chat-ui',
  description: '后端无关的 AI 聊天界面组件库（Vue 3 + TypeScript）',
  lang: 'zh-CN',
  vite: {
    resolve: {
      alias: srcAliases,
    },
  },
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: 'Playground', link: '/demo/playground' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '介绍', link: '/guide/introduction' },
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '组件一览', link: '/guide/components' },
            { text: '对接后端（ChatAdapter）', link: '/guide/adapter' },
          ],
        },
      ],
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/ai-chat-ui/ai-chat-ui' }],
  },
})
