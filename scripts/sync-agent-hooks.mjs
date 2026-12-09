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

  const sources = Object.entries(claudeHooks).flatMap(([event, groups]) => {
    if (!Array.isArray(groups)) throw new Error(`Claude hook ${event} 的事件配置必须是数组`)
    return groups.flatMap((group) => {
      if (!Array.isArray(group?.hooks)) throw new Error(`Claude hook ${event} 缺少 hooks 数组`)
      return group.hooks.map((hook) => ({ event, matcher: group.matcher ?? '', hook }))
    })
  })

  const used = new Set()
  const result = {}
  for (const mapping of mappings) {
    const selector = mapping?.claude
    const sourceEvent = selector?.event
    const sourceMatcher = selector?.matcher
    const script = selector?.script
    if (
      typeof sourceEvent !== 'string' ||
      !sourceEvent ||
      (sourceMatcher !== undefined && typeof sourceMatcher !== 'string') ||
      typeof script !== 'string' ||
      !/^\.claude\/hooks\/(?:[\w-]+\/)*[\w.-]+$/.test(script) ||
      script.endsWith('/.') ||
      script.endsWith('/..')
    ) {
      throw new Error(
        `共享 hook 需要 Claude 的 event 和仓库内的 script 路径\n${JSON.stringify(selector)}`,
      )
    }
    const scriptWords = new Set([
      script,
      `./${script}`,
      `$CLAUDE_PROJECT_DIR/${script}`,
      '${CLAUDE_PROJECT_DIR}/' + script,
    ])
    const matches = sources.filter(
      ({ event, matcher, hook }) =>
        event === sourceEvent &&
        (sourceMatcher === undefined || matcher === sourceMatcher) &&
        hook?.type === 'command' &&
        typeof hook.command === 'string' &&
        hook.command.split(/[\s"'`;|&<>]+/).some((word) => scriptWords.has(word)),
    )
    if (matches.length !== 1 || used.has(matches[0])) {
      throw new Error(`共享 hook 必须指向唯一且未登记的 Claude 脚本\n${JSON.stringify(selector)}`)
    }
    used.add(matches[0])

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

  return result
}
