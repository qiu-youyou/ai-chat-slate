export const markdownMessages = {
  'zh-CN': {
    copy: '复制代码',
    copied: '已复制代码',
    copyFailed: '浏览器未允许复制',
    preview: '预览图示',
    collapse: '收起图示',
    previewTitle: 'Mermaid 图示预览',
    loading: '正在加载图示',
    timeout: '图示预览超时',
    invalidSource: '图源不受支持',
    previewFailed: '无法预览该图示',
    loadFailed: '无法加载图示预览',
  },
  en: {
    copy: 'Copy code',
    copied: 'Code copied',
    copyFailed: 'The browser blocked clipboard access',
    preview: 'Preview diagram',
    collapse: 'Hide diagram',
    previewTitle: 'Mermaid diagram preview',
    loading: 'Loading diagram',
    timeout: 'The diagram preview timed out',
    invalidSource: 'This diagram source is unsupported',
    previewFailed: 'Unable to preview this diagram',
    loadFailed: 'Unable to load the diagram preview',
  },
}

export type MarkdownLocale = keyof typeof markdownMessages
