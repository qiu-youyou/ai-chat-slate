import { isDeepStrictEqual } from 'node:util'

const supportedEvents = new Set([
  'Interrupt',
  'PermissionRequest',
  'PostCompact',
  'PostModelRequest',
  'PostToolUse',
  'PreCompact',
  'PreModelRequest',
  'PreToolUse',
  'SessionEnd',
  'SessionStart',
  'Stop',
  'SubagentStart',
  'SubagentStop',
  'UserPromptSubmit',
])

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function buildCodexHooks(claudeHooks, mappings) {
  if (!isObject(claudeHooks)) throw new Error('.claude/settings.json 的 hooks 必须是对象')
  if (!Array.isArray(mappings)) throw new Error('.claude/hooks/codex-map.json 必须是数组')

  const sources = []
  for (const [event, groups] of Object.entries(claudeHooks)) {
    if (!Array.isArray(groups)) throw new Error(`Claude hook ${event} 的事件配置必须是数组`)
    for (const group of groups) {
      if (!Array.isArray(group?.hooks)) throw new Error(`Claude hook ${event} 缺少 hooks 数组`)
      for (const hook of group.hooks) {
        const source = { event, matcher: group.matcher ?? '', hook }
        if (sources.some((item) => isDeepStrictEqual(item, source))) {
          throw new Error(`Claude hook 重复\n${JSON.stringify(source)}`)
        }
        sources.push(source)
      }
    }
  }

  const remaining = new Set(mappings)
  const result = {}
  for (const source of sources) {
    const matches = mappings.filter((mapping) => isDeepStrictEqual(mapping?.claude, source))
    if (matches.length !== 1) {
      throw new Error(`Claude hook 需要唯一的 Codex 映射\n${JSON.stringify(source)}`)
    }

    const mapping = matches[0]
    remaining.delete(mapping)
    if (mapping.codex === null) continue

    const { event, matcher, hook } = mapping.codex ?? {}
    if (
      !supportedEvents.has(event) ||
      (matcher !== undefined && typeof matcher !== 'string') ||
      (matcher &&
        ['Interrupt', 'PostModelRequest', 'PreModelRequest', 'Stop', 'UserPromptSubmit'].includes(
          event,
        )) ||
      !isObject(hook) ||
      hook.type !== 'command' ||
      typeof hook.command !== 'string' ||
      !hook.command.trim()
    ) {
      throw new Error(
        `Codex hook 需要受支持的事件、匹配器和 command\n${JSON.stringify(mapping.codex)}`,
      )
    }

    const group = matcher ? { matcher, hooks: [hook] } : { hooks: [hook] }
    const groups = (result[event] ??= [])
    groups.push(group)
  }

  if (remaining.size) {
    const [mapping] = remaining
    throw new Error(`映射对应的 Claude hook 已不存在\n${JSON.stringify(mapping?.claude)}`)
  }
  return result
}
