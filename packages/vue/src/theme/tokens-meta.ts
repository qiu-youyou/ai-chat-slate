import { themeBreakpoints } from './breakpoints'

export type ThemeMode = 'light' | 'dark'
export type TokenLayer = 'primitive' | 'semantic' | 'component'

export const tokenProperties = {
  color: 'color',
  size: 'width',
  radius: 'border-radius',
  font: 'font-family',
  gutter: 'scrollbar-gutter',
  shadow: 'box-shadow',
  padding: 'padding',
  lineHeight: 'line-height',
  duration: 'transition-duration',
  easing: 'transition-timing-function',
  breakpoint: 'width',
} as const

export interface ThemeToken {
  key: `--ai-chat-${string}`
  label: string
  type: keyof typeof tokenProperties
  light: string
  dark: string
}

interface TokenGroup {
  layer: TokenLayer
  label: string
  tokens: ThemeToken[]
}

function token(
  name: string,
  label: string,
  type: ThemeToken['type'],
  light: string,
  dark = light,
): ThemeToken {
  return { key: `--ai-chat-${name}`, label, type, light, dark }
}

// Keep defaults in sync with tokens.css. The parity test covers the CSS fallback graph.
export const tokenGroups: TokenGroup[] = [
  {
    layer: 'primitive',
    label: '主色色阶',
    tokens: [
      token('color-accent-500', '主色', 'color', '#6265f1'),
      token('color-accent-600', '强调深色', 'color', '#2858d6'),
      token('color-accent-400', '强调亮色', 'color', '#818cf8'),
    ],
  },
  {
    layer: 'primitive',
    label: '中性灰阶',
    tokens: [
      token('neutral-0', '白色', 'color', '#ffffff'),
      token('neutral-50', '灰阶 50', 'color', '#f9fafb'),
      token('neutral-100', '灰阶 100', 'color', '#f3f4f6'),
      token('neutral-200', '灰阶 200', 'color', '#e5e7eb'),
      token('neutral-300', '灰阶 300', 'color', '#d1d5db'),
      token('neutral-400', '灰阶 400', 'color', '#9ca3af'),
      token('neutral-500', '灰阶 500', 'color', '#6b7280'),
      token('neutral-600', '灰阶 600', 'color', '#4b5563'),
      token('neutral-700', '灰阶 700', 'color', '#374151'),
      token('neutral-800', '灰阶 800', 'color', '#232936'),
      token('neutral-900', '灰阶 900', 'color', '#181c26'),
      token('neutral-950', '灰阶 950', 'color', '#11151e'),
    ],
  },
  {
    layer: 'primitive',
    label: '圆角',
    tokens: [
      token('radius-sm', '小圆角', 'size', '8px'),
      token('radius-md', '中圆角', 'size', '12px'),
      token('radius-lg', '大圆角', 'size', '19px'),
    ],
  },
  {
    layer: 'primitive',
    label: '字体',
    tokens: [
      token('font-mono', '等宽字体', 'font', 'ui-monospace, SFMono-Regular, Consolas, monospace'),
    ],
  },
  {
    layer: 'primitive',
    label: '功能色',
    tokens: [
      token('color-red-700', '红色', 'color', '#b91c1c'),
      token('color-amber-800', '琥珀色', 'color', '#92400e'),
      token('color-green-700', '绿色', 'color', '#047857'),
    ],
  },
  {
    layer: 'primitive',
    label: '动画',
    tokens: [
      token('duration-fast', '动画 快', 'duration', '0.12s'),
      token('duration-normal', '动画 常规', 'duration', '0.2s'),
      token('easing', '缓动函数', 'easing', 'ease'),
    ],
  },
  {
    layer: 'primitive',
    label: '断点',
    tokens: themeBreakpoints.map(({ name, width }) =>
      token(`breakpoint-${name}`, `${name} 起始宽度`, 'breakpoint', `${width}px`),
    ),
  },
  {
    layer: 'semantic',
    label: '强调',
    tokens: [
      token(
        'color-accent',
        '品牌强调色',
        'color',
        'var(--ai-chat-color-accent-500)',
        'var(--ai-chat-color-accent-400)',
      ),
      token(
        'color-accent-hover',
        '强调悬停色',
        'color',
        'color-mix(in srgb, var(--ai-chat-color-accent-600) 85%, black)',
        'color-mix(in srgb, var(--ai-chat-color-accent-400) 82%, white)',
      ),
      token(
        'color-accent-strong',
        '实心操作背景',
        'color',
        'var(--ai-chat-color-accent-600)',
        'var(--ai-chat-color-accent-400)',
      ),
      token(
        'color-on-accent',
        '强调色上的文字',
        'color',
        'var(--ai-chat-neutral-0)',
        'var(--ai-chat-neutral-950)',
      ),
    ],
  },
  {
    layer: 'semantic',
    label: '背景',
    tokens: [
      token(
        'color-bg-primary',
        '对话背景',
        'color',
        'var(--ai-chat-neutral-0)',
        'var(--ai-chat-neutral-900)',
      ),
      token(
        'color-bg-secondary',
        '次级背景',
        'color',
        'var(--ai-chat-neutral-50)',
        'var(--ai-chat-neutral-800)',
      ),
      token(
        'color-bg-muted',
        '弱化背景',
        'color',
        'var(--ai-chat-neutral-100)',
        'var(--ai-chat-neutral-800)',
      ),
      token(
        'color-bg-sidebar',
        '侧栏背景',
        'color',
        'var(--ai-chat-neutral-50)',
        'var(--ai-chat-neutral-950)',
      ),
    ],
  },
  {
    layer: 'semantic',
    label: '文本',
    tokens: [
      token('color-text-primary', '主要文字', 'color', '#1f2328', 'var(--ai-chat-neutral-50)'),
      token(
        'color-text-secondary',
        '辅助文字',
        'color',
        'var(--ai-chat-neutral-500)',
        'var(--ai-chat-neutral-300)',
      ),
    ],
  },
  {
    layer: 'semantic',
    label: '边框',
    tokens: [
      token(
        'color-border',
        '通用边框',
        'color',
        'var(--ai-chat-neutral-200)',
        'var(--ai-chat-neutral-700)',
      ),
      token(
        'color-border-accent',
        '气泡边框',
        'color',
        'color-mix(in srgb, var(--ai-chat-color-accent) 20%, var(--ai-chat-neutral-0))',
        'color-mix(in srgb, var(--ai-chat-color-accent) 44%, var(--ai-chat-neutral-900))',
      ),
    ],
  },
  {
    layer: 'semantic',
    label: '输入',
    tokens: [
      token('color-border-input', '输入区边框', 'color', '#ced8e8', 'var(--ai-chat-neutral-600)'),
    ],
  },
  {
    layer: 'semantic',
    label: '消息',
    tokens: [
      token(
        'color-bubble-subtle',
        '浅色气泡',
        'color',
        'color-mix(in srgb, var(--ai-chat-color-accent) 11%, var(--ai-chat-neutral-0))',
        'color-mix(in srgb, var(--ai-chat-color-accent) 24%, var(--ai-chat-neutral-900))',
      ),
      token('color-on-subtle', '浅色气泡文字', 'color', '#203b67', 'var(--ai-chat-neutral-50)'),
    ],
  },
  {
    layer: 'semantic',
    label: '交互',
    tokens: [
      token('color-hover', '悬停背景', 'color', 'rgb(128 128 128 / 15%)'),
      token(
        'color-active',
        '选中背景',
        'color',
        'color-mix(in srgb, var(--ai-chat-color-accent) 10%, var(--ai-chat-neutral-0))',
        'color-mix(in srgb, var(--ai-chat-color-accent) 23%, var(--ai-chat-neutral-900))',
      ),
    ],
  },
  {
    layer: 'semantic',
    label: '附件与工具',
    tokens: [
      token(
        'color-attachment-surface',
        '附件背景',
        'color',
        '#f5f7fb',
        'var(--ai-chat-neutral-800)',
      ),
      token(
        'color-attachment-text',
        '附件文字',
        'color',
        '#43358f',
        'var(--ai-chat-color-accent-400)',
      ),
      token('color-tool-surface', '工具卡背景', 'color', '#f0f4fa', 'var(--ai-chat-neutral-800)'),
    ],
  },
  {
    layer: 'semantic',
    label: '状态',
    tokens: [
      token(
        'color-error',
        '错误色',
        'color',
        'var(--ai-chat-color-red-700)',
        'color-mix(in srgb, var(--ai-chat-color-red-700) 50%, white)',
      ),
      token(
        'color-warning',
        '警告色',
        'color',
        'var(--ai-chat-color-amber-800)',
        'color-mix(in srgb, var(--ai-chat-color-amber-800) 45%, white)',
      ),
      token(
        'color-success',
        '成功色',
        'color',
        'var(--ai-chat-color-green-700)',
        'color-mix(in srgb, var(--ai-chat-color-green-700) 45%, white)',
      ),
    ],
  },
  {
    layer: 'component',
    label: '对话与侧栏',
    tokens: [
      token('bg', '容器背景', 'color', 'var(--ai-chat-color-bg-primary)'),
      token('text-color', '容器文字', 'color', 'var(--ai-chat-color-text-primary)'),
      token('muted-color', '次级文字', 'color', 'var(--ai-chat-color-text-secondary)'),
      token('border-color', '组件边框', 'color', 'var(--ai-chat-color-border)'),
      token('primary', '交互主色', 'color', 'var(--ai-chat-color-accent)'),
      token('hover-bg', '交互悬停背景', 'color', 'var(--ai-chat-color-hover)'),
      token('active-bg', '交互选中背景', 'color', 'var(--ai-chat-color-active)'),
      token('radius', '组件圆角', 'size', 'var(--ai-chat-radius-md)'),
      token('gap', '组件间距', 'size', '12px'),
      token('content-width', '对话内容宽度', 'size', '744px'),
      token('conversation-inset', '对话两侧留白', 'size', '48px'),
      token('conversation-padding-block', '对话上下留白', 'size', '0px'),
      token('conversation-gutter', '滚动条占位', 'gutter', 'stable both-edges'),
      token(
        'conversation-scroll-bg',
        '回到底部按钮背景',
        'color',
        'var(--ai-chat-color-bg-secondary)',
      ),
    ],
  },
  {
    layer: 'component',
    label: '消息与头像',
    tokens: [
      token('bubble-bg', '助手气泡背景', 'color', 'var(--ai-chat-color-bg-muted)'),
      token('bubble-radius', '助手气泡圆角', 'radius', 'var(--ai-chat-radius)'),
      token('avatar-bg', '头像背景', 'color', 'var(--ai-chat-primary)'),
      token('avatar-text-color', '头像文字', 'color', 'var(--ai-chat-color-on-accent)'),
      token('message-avatar-size', '头像尺寸', 'size', '36px'),
      token('user-message-width', '用户消息宽度', 'size', '596px'),
      token('user-bubble-bg', '用户气泡通用背景', 'color', 'var(--ai-chat-primary)'),
      token(
        'user-bubble-text-color',
        '用户气泡通用文字',
        'color',
        'var(--ai-chat-color-on-accent)',
      ),
      token(
        'user-bubble-border-color',
        '用户气泡边框',
        'color',
        'var(--ai-chat-color-border-accent)',
      ),
      token('user-bubble-radius', '用户气泡圆角', 'radius', '17px 17px 5px 17px'),
      token('message-user-bg', '组合消息背景', 'color', 'var(--ai-chat-color-bubble-subtle)'),
      token('message-user-text-color', '组合消息文字', 'color', 'var(--ai-chat-color-on-subtle)'),
      token('system-bubble-bg', '系统消息背景', 'color', 'var(--ai-chat-color-bg-secondary)'),
      token('system-text-color', '系统消息文字', 'color', 'var(--ai-chat-muted-color)'),
    ],
  },
  {
    layer: 'component',
    label: '输入区与按钮',
    tokens: [
      token('button-radius', '按钮圆角', 'radius', 'var(--ai-chat-radius-sm)'),
      token('button-text-color', '按钮文字', 'color', 'var(--ai-chat-color-on-accent)'),
      token('input-bg', '输入背景', 'color', 'var(--ai-chat-color-bg-secondary)'),
      token('input-border-color', '输入区边框', 'color', 'var(--ai-chat-color-border-input)'),
      token('input-radius', '基础输入圆角', 'radius', 'var(--ai-chat-radius)'),
      token('prompt-input-bg', '组合输入背景', 'color', 'var(--ai-chat-input-bg)'),
      token('prompt-input-radius', '组合输入圆角', 'radius', 'var(--ai-chat-radius-lg)'),
      token('input-focus-bg', '输入聚焦光环', 'color', 'var(--ai-chat-color-bubble-subtle)'),
      token('input-shadow', '输入区阴影', 'shadow', '0 0 transparent'),
      token('textarea-min-height', '输入框最小高度', 'size', '46px'),
      token('textarea-font-size', '输入文字字号', 'size', '16px'),
      token('send-bg', '发送按钮背景', 'color', 'var(--ai-chat-color-accent-strong)'),
      token('send-hover-bg', '发送按钮悬停背景', 'color', 'var(--ai-chat-color-accent-hover)'),
      token('send-text-color', '发送按钮文字', 'color', 'var(--ai-chat-color-on-accent)'),
      token('send-radius', '发送按钮圆角', 'radius', 'var(--ai-chat-radius)'),
      token('send-disabled-bg', '发送按钮禁用背景', 'color', 'var(--ai-chat-border-color)'),
      token('send-disabled-color', '发送按钮禁用文字', 'color', 'var(--ai-chat-muted-color)'),
    ],
  },
  {
    layer: 'component',
    label: '附件与工具',
    tokens: [
      token('attachment-bg', '附件背景', 'color', 'var(--ai-chat-color-attachment-surface)'),
      token('attachment-color', '附件文字', 'color', 'var(--ai-chat-color-attachment-text)'),
      token('tool-bg', '工具卡背景', 'color', 'var(--ai-chat-color-tool-surface)'),
      token('tool-header-height', '工具栏高度', 'size', '44px'),
    ],
  },
  {
    layer: 'component',
    label: 'Markdown 与代码块',
    tokens: [
      token('markdown-font-size', 'Markdown 字号', 'size', '14px'),
      token('markdown-line-height', 'Markdown 行高', 'lineHeight', '1.7'),
      token('code-bg', '代码区背景', 'color', 'var(--ai-chat-color-bg-secondary)'),
      token('code-header-bg', '代码栏背景', 'color', 'var(--ai-chat-color-bg-muted)'),
      token('code-border-color', '代码块边框', 'color', 'var(--ai-chat-border-color)'),
      token('code-lang-color', '语言标签文字', 'color', 'var(--ai-chat-muted-color)'),
      token('code-text-color', '纯文本代码文字', 'color', 'var(--ai-chat-text-color)'),
      token('code-copy-size', '复制按钮尺寸', 'size', '44px'),
      token('code-header-height', '代码栏高度', 'size', '44px'),
      token('code-padding', '代码区内边距', 'padding', '12px 14px'),
      token('code-font-family', '代码字体', 'font', 'var(--ai-chat-font-mono)'),
      token('diagram-accent', '图表强调色', 'color', 'var(--ai-chat-primary)'),
      token('diagram-bg', '图表背景', 'color', 'var(--ai-chat-color-bg-primary)'),
    ],
  },
]

export const themeTokens = tokenGroups.flatMap(({ tokens }) => tokens)
