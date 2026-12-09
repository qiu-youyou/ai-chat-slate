import console from 'node:console'
import {
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { isAbsolute, posix, relative, resolve, sep } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { parse } from 'yaml'
import { buildCodexHooks } from './sync-agent-hooks.mjs'

const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)))
const { dirname, join } = posix
const skillsSource = '.claude/skills'
const rulesSource = '.claude/rules'
const skillsOutput = '.agents/skills'
const generated = '由 pnpm agents:sync 生成'
const [mode, ...options] = process.argv.slice(2)

function stat(file) {
  try {
    return lstatSync(resolve(root, file))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return undefined
  }
}

function readText(file) {
  return readFileSync(resolve(root, file), 'utf8')
}

function frontmatter(file) {
  const content = readText(file).replace(/^\uFEFF/, '')
  if (!/^---[ \t]*\r?\n/.test(content)) return {}
  const match = content.match(/^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m)
  if (!match || match.index !== 0) throw new Error(`${file} 的 YAML frontmatter 缺少结束标记`)
  try {
    const data = parse(match[1])
    if (data === null) return {}
    if (typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('frontmatter 必须是 YAML 对象')
    }
    return data
  } catch (error) {
    throw new Error(`${file} 的 YAML frontmatter 无效\n${error.message}`)
  }
}

function list(dir) {
  return readdirSync(resolve(root, dir))
    .filter((name) => !name.startsWith('.'))
    .sort()
}

function sourcePath(file) {
  const source = realpathSync(resolve(root, file))
  const location = relative(root, source)
  if (isAbsolute(location) || location === '..' || location.startsWith(`..${sep}`)) {
    throw new Error(`${file} 的目标必须位于当前 checkout 内`)
  }
  return source
}

function ruleFiles(dir, ancestors = []) {
  if (!stat(dir)) return []
  const source = sourcePath(dir)
  if (ancestors.includes(source)) throw new Error(`${dir} 存在规则目录循环链接`)
  return list(dir).flatMap((name) => {
    const file = join(dir, name)
    const entry = statSync(sourcePath(file))
    if (entry.isDirectory()) return ruleFiles(file, [...ancestors, source])
    return name.endsWith('.md') && entry.isFile() ? [file] : []
  })
}

function buildRuleIndex() {
  const global = []
  const scoped = []

  for (const file of ruleFiles(rulesSource)) {
    const { paths } = frontmatter(file)
    const patterns = typeof paths === 'string' ? [paths] : paths
    if (patterns === undefined || (Array.isArray(patterns) && patterns.length === 0)) {
      global.push(`- \`${file}\``)
      continue
    }
    if (
      !Array.isArray(patterns) ||
      patterns.some((pattern) => typeof pattern !== 'string' || !pattern.trim())
    ) {
      throw new Error(`${file} 的 paths 必须是非空字符串或字符串列表`)
    }
    scoped.push(`- \`${file}\`，匹配 ${patterns.map((pattern) => `\`${pattern}\``).join('、')}`)
  }

  return [
    '# Claude Code 项目规则索引',
    '',
    `<!-- ${generated} -->`,
    '',
    '## 开工时读取',
    '',
    ...(global.length ? global : ['无。']),
    '',
    '## 操作匹配文件前读取',
    '',
    '匹配模式相对于仓库根目录，遵循 Claude Code 的 paths 语义。打开规则原文获取要求。',
    '',
    ...(scoped.length ? scoped : ['无。']),
    '',
  ].join('\n')
}

function skillLinks() {
  const links = new Map()
  const names = new Set()
  if (!stat(skillsSource)) return links
  sourcePath(skillsSource)
  for (const name of list(skillsSource)) {
    const directory = join(skillsSource, name)
    if (statSync(sourcePath(directory)).isFile()) continue
    const skill = join(directory, 'SKILL.md')
    if (!stat(skill) || !statSync(sourcePath(skill)).isFile()) throw new Error(`缺少 ${skill}`)
    const metadata = frontmatter(skill)
    if (
      typeof metadata.name !== 'string' ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.name) ||
      metadata.name.length > 64 ||
      typeof metadata.description !== 'string' ||
      !metadata.description.trim()
    ) {
      throw new Error(`${skill} 需要有效的 name 和 description`)
    }
    if (names.has(metadata.name)) throw new Error(`${skill} 的技能名称重复`)
    names.add(metadata.name)
    links.set(join(skillsOutput, name), posix.relative(skillsOutput, directory))
  }
  return links
}

function generatedFile(file, content, changes) {
  const entry = stat(file)
  if (entry) {
    const current = entry.isFile() ? readText(file) : ''
    if (!current.includes(generated)) {
      throw new Error(`${file} 已存在且不是同步脚本生成的文件，请先确认如何迁移`)
    }
    if (current === content) return
  }
  changes.set(file, () => writeFileSync(resolve(root, file), content))
}

function run() {
  const prune = mode === 'sync' && options.length === 1 && options[0] === '--prune'
  if (!prune && (!['sync', 'check'].includes(mode) || options.length)) {
    throw new Error('用法为 sync [--prune] 或 check')
  }

  for (const dir of ['.agents', skillsOutput, '.codex']) {
    const entry = stat(dir)
    if (entry && !entry.isDirectory()) throw new Error(`${dir} 必须是实际目录`)
  }
  const changes = new Map()
  const links = skillLinks()
  for (const name of stat(skillsOutput) ? list(skillsOutput) : []) {
    const link = join(skillsOutput, name)
    if (links.has(link)) continue

    const source = join(skillsSource, name)
    const target = posix.relative(skillsOutput, source)
    const entry = stat(link)
    if (
      stat(source) ||
      !entry?.isSymbolicLink() ||
      readlinkSync(resolve(root, link)).split(sep).join('/') !== target
    ) {
      throw new Error(`${link} 没有对应的 Claude 技能，请确认并手动处理该入口`)
    }
    if (!prune) {
      throw new Error(`${link} 是失效的技能软链接。确认后运行 pnpm agents:sync --prune`)
    }
    changes.set(link, () => unlinkSync(resolve(root, link)))
  }
  for (const [link, target] of links) {
    const entry = stat(link)
    if (!entry) {
      changes.set(link, () => symlinkSync(target, resolve(root, link), 'dir'))
    } else if (
      !entry.isSymbolicLink() ||
      readlinkSync(resolve(root, link)).split(sep).join('/') !== target
    ) {
      throw new Error(`${link} 应指向 ${target}，请确认并手动移走现有入口后同步`)
    }
  }

  if (!stat('AGENTS.md')?.isFile()) throw new Error('缺少 Codex 项目入口 AGENTS.md')
  generatedFile('.agents/rules-index.md', buildRuleIndex(), changes)
  const hooks = buildCodexHooks(
    JSON.parse(readText('.claude/settings.json')).hooks ?? {},
    JSON.parse(readText('.claude/hooks/codex-map.json')),
  )
  const hooksConfig = { description: generated, hooks }
  generatedFile('.codex/hooks.json', `${JSON.stringify(hooksConfig, null, 2)}\n`, changes)

  if (!changes.size) {
    console.log(`Agent 配置已同步，共 ${links.size} 个技能入口。`)
    return
  }
  if (mode === 'check') {
    throw new Error(`运行 pnpm agents:sync 并提交生成结果\n${[...changes.keys()].join('\n')}`)
  }
  for (const [file, write] of changes) {
    mkdirSync(resolve(root, dirname(file)), { recursive: true })
    write()
    console.log(`已同步 ${file}`)
  }
}

try {
  run()
} catch (error) {
  console.error(`Agent 配置同步失败\n${error.message}`)
  process.exitCode = 1
}
