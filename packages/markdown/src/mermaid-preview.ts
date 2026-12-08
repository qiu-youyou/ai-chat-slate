import { fitsByteLimit } from './byte-limit'

export const MERMAID_MAX_BYTES = 8 * 1024
export const MERMAID_MAX_EDGES = 100
export const MERMAID_TIMEOUT_MS = 5000
export const MERMAID_INIT = 'aichatslate:mermaid:init'
export const MERMAID_ACCENT = 'aichatslate:mermaid:accent'

export function isMermaidAccent(value: unknown): value is string {
  return typeof value === 'string' && /^#[a-f\d]{6}$/i.test(value)
}

export type MermaidPreviewResult =
  { type: 'ready' } | { type: 'error'; reason: 'invalid-source' | 'invalid-diagram' }

export function resolvePreviewUrl(value?: string): string | null {
  if (!value || /^[#?]/.test(value) || /[\s\\\p{Cc}]/u.test(value) || value.startsWith('//')) {
    return null
  }
  try {
    const base = 'https://preview.invalid'
    const url = new URL(value, base)
    if (/^https:\/\/[^/]/i.test(value)) return url.username || url.password ? null : url.href
    return !/^[a-z][a-z\d+.-]*:/i.test(value) && url.origin === base ? value : null
  } catch {
    return null
  }
}

export function canPreviewMermaid(source: string): boolean {
  if (!fitsByteLimit(source, MERMAID_MAX_BYTES) || /%%\s*\{/.test(source)) return false
  const declaration = source.replace(/^(?:\s*%%[^\r\n]*(?:\r\n|\r|\n))+/, '').trimStart()
  return /^(?:flowchart|graph|sequenceDiagram)(?=\s|;|$)/.test(declaration)
}

export function isMermaidPreviewResult(value: unknown): value is MermaidPreviewResult {
  if (typeof value !== 'object' || value === null || !('type' in value)) return false
  const fields = Object.keys(value).length
  if (value.type === 'ready') return fields === 1
  return (
    value.type === 'error' &&
    fields === 2 &&
    'reason' in value &&
    (value.reason === 'invalid-source' || value.reason === 'invalid-diagram')
  )
}
