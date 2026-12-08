const palette = (base: string, strong: string, light: string) => ({
  '--ai-chat-color-accent-500': base,
  '--ai-chat-color-accent-600': strong,
  '--ai-chat-color-accent-400': light,
})

export const themePresets = {
  default: { name: '默认靛蓝', vars: palette('#6265f1', '#2858d6', '#818cf8') },
  purple: { name: '优雅紫', vars: palette('#8b5cf6', '#7c3aed', '#a78bfa') },
  green: { name: '自然绿', vars: palette('#059669', '#047857', '#34d399') },
  warm: { name: '暖橙', vars: palette('#ea580c', '#c2410c', '#fb923c') },
} as const

export type ThemePresetKey = keyof typeof themePresets
export type ThemeOverrides = Record<string, string>
