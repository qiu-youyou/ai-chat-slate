/* global process, console, structuredClone */
import { execFile, spawn } from 'node:child_process'
import { readFile, readdir, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const fields = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']
const versionPattern =
  /^([~^]?)(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[\da-z-]+(?:\.[\da-z-]+)*)?(?:\+[\da-z-]+(?:\.[\da-z-]+)*)?$/i
const packagePattern = /^(?:@[a-z\d._~-]+\/)?[a-z\d][a-z\d._~-]*$/i
const root = process.cwd()
const lockfile = join(root, 'pnpm-lock.yaml')

async function readOptional(path) {
  try {
    return await readFile(path)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return null
  }
}

async function readManifests() {
  const paths = ['package.json']
  const directories = await readdir(join(root, 'packages'), { withFileTypes: true }).catch(
    (error) => {
      if (error.code !== 'ENOENT') throw error
      return []
    },
  )
  for (const directory of directories
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))) {
    paths.push(join('packages', directory.name, 'package.json'))
  }

  const manifests = []
  for (const path of paths) {
    const original = await readOptional(join(root, path))
    if (!original && path !== 'package.json') continue
    if (!original) throw new Error('请在目标项目根目录运行，根目录需要有 package.json。')
    const data = JSON.parse(original.toString('utf8'))
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error(`${path} 不是有效的包清单。`)
    }
    manifests.push({ path, original, data, label: `${data.name ?? '未命名'} (${path})` })
  }
  return manifests
}

function compareVersions(a, b) {
  for (const i of [2, 3, 4]) {
    if (a[i] !== b[i]) return a[i].length - b[i].length || (a[i] > b[i] ? 1 : -1)
  }
  return Number(Boolean(b[5])) - Number(Boolean(a[5]))
}

async function getLatest(name) {
  try {
    const { stdout } = await exec('pnpm', ['view', name, 'versions', '--json'], {
      cwd: root,
      timeout: 30_000,
      maxBuffer: 4 * 1024 * 1024,
    })
    const versions = JSON.parse(stdout)
    let latest
    for (const value of Array.isArray(versions) ? versions : [versions]) {
      const version = typeof value === 'string' && value.match(versionPattern)
      if (
        version &&
        !version[1] &&
        !version[5] &&
        (!latest || compareVersions(version, latest) > 0)
      ) {
        latest = version
      }
    }
    return latest ? { latest } : { reason: 'registry 没有稳定版本' }
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('找不到 pnpm，请检查项目的 pnpm 环境。')
    return { reason: error.killed ? '查询 registry 超时' : '无法读取 registry 版本列表' }
  }
}

async function scan(manifests) {
  const groups = new Map()
  for (const manifest of manifests) {
    for (const field of fields) {
      for (const [name, current] of Object.entries(manifest.data[field] ?? {})) {
        const version = typeof current === 'string' && current.match(versionPattern)
        let reason
        if (!packagePattern.test(name)) reason = '不支持的 npm 包名'
        else if (typeof current === 'string' && current.startsWith('workspace:'))
          reason = 'workspace 引用'
        else if (field !== 'peerDependencies' && !version) reason = '非常规版本声明'
        if (!groups.has(name)) groups.set(name, [])
        groups.get(name).push({ manifest, field, current, version, reason })
      }
    }
  }

  const names = [...groups.keys()].sort()
  const pending = names.filter((name) => groups.get(name).some((entry) => !entry.reason))
  const resolved = new Map()
  await Promise.all(
    Array.from({ length: Math.min(6, pending.length) }, async () => {
      for (let name = pending.shift(); name !== undefined; name = pending.shift()) {
        resolved.set(name, await getLatest(name))
      }
    }),
  )

  const updates = new Map()
  for (const name of names) {
    const { latest, reason } = resolved.get(name) ?? {}
    for (const entry of groups.get(name)) {
      const label = `${name} · ${entry.manifest.label} · ${entry.field}`
      if (entry.reason || reason) {
        console.log(`跳过 ${label} · ${entry.current}（${entry.reason ?? reason}）`)
      } else if (entry.field === 'peerDependencies') {
        console.log(`只读 ${label} · 声明 ${entry.current} · 最新稳定版 ${latest[0]}`)
      } else if (compareVersions(latest, entry.version) > 0) {
        if (!updates.has(name)) updates.set(name, [])
        updates.get(name).push({
          ...entry,
          label,
          target: latest[0],
          next: entry.version[1] + latest[0],
          major: entry.version[2] !== latest[2],
        })
      } else {
        console.log(`跳过 ${label} · ${entry.current}（已达或高于最新稳定版 ${latest[0]}）`)
      }
    }
  }
  return updates
}

function report(updates, status) {
  for (const entries of updates.values()) {
    for (const { label, current, next, major } of entries) {
      console.log(`${status} ${label} · ${current} → ${next}${major ? '（跨主版本）' : ''}`)
    }
  }
}

function serialize(data, original) {
  const source = original.toString('utf8')
  const indent = source.match(/^([ \t]+)"/m)?.[1] ?? (source.trim().includes('\n') ? '  ' : '')
  const newline = source.includes('\r\n') ? '\r\n' : '\n'
  const result = JSON.stringify(data, null, indent).replaceAll('\n', newline)
  return result + (source.endsWith('\n') ? newline : '')
}

async function writeUpdates(updates, touched) {
  const revised = new Map()
  for (const [name, entries] of updates) {
    for (const { manifest, field, next } of entries) {
      if (!revised.has(manifest)) revised.set(manifest, structuredClone(manifest.data))
      revised.get(manifest)[field][name] = next
    }
  }
  for (const manifest of revised.keys()) {
    const current = await readOptional(join(root, manifest.path))
    if (!current?.equals(manifest.original)) {
      throw new Error(`查询期间 ${manifest.path} 已改变，请重新运行。`)
    }
  }
  for (const [manifest, data] of revised) {
    touched.add(manifest)
    await writeFile(join(root, manifest.path), serialize(data, manifest.original))
  }
}

function install(frozen = false) {
  const flags = frozen
    ? ['--frozen-lockfile']
    : ['--no-frozen-lockfile', '--strict-peer-dependencies']
  console.log(`运行 pnpm install ${flags.join(' ')}`)
  const child = spawn('pnpm', ['install', ...flags, '--reporter=ndjson'], { cwd: root })
  const result = { started: false, writing: false }
  const streams = [child.stdout, child.stderr].map((input) => {
    const reader = createInterface({ input })
    reader.on('line', (line) => {
      let entry
      try {
        entry = JSON.parse(line)
      } catch {
        return
      }
      if (!entry || typeof entry !== 'object') return
      if (entry.level === 'error') {
        result.error = entry
      }
      if (
        ['pnpm:link', 'pnpm:lifecycle', 'pnpm:root', 'pnpm:summary'].includes(entry.name) ||
        (entry.name === 'pnpm:stage' &&
          ['resolution_done', 'importing_started', 'importing_done'].includes(entry.stage))
      ) {
        result.writing = true
      }
    })
    return new Promise((resolve) => reader.once('close', resolve))
  })
  child.once('spawn', () => {
    result.started = true
  })
  child.once('error', (error) => {
    result.spawnError = error.code
  })
  const completion = new Promise((resolve) =>
    child.once('close', (code, signal) => {
      result.ok = code === 0
      result.status =
        result.error?.code ??
        result.error?.err?.code ??
        result.spawnError ??
        signal ??
        `退出码 ${code}`
      resolve()
    }),
  )
  return Promise.all([...streams, completion]).then(() => result)
}

function locateConflict(error, updates) {
  if ((error?.code ?? error?.err?.code) !== 'ERR_PNPM_PEER_DEP_ISSUES' || !error.issuesByProjects)
    return []
  const names = new Set()
  const selected = (name, version) => updates.get(name)?.some((entry) => entry.target === version)

  for (const project of Object.values(error.issuesByProjects)) {
    if (!project?.bad || !project.missing || !Array.isArray(project.conflicts)) return []
    const explained = new Set()
    for (const issues of [project.bad, project.missing]) {
      for (const [name, list] of Object.entries(issues)) {
        for (const issue of list) {
          const related = []
          if (selected(name, issue.foundVersion)) related.push(name)
          for (const parent of issue.parents ?? []) {
            if (selected(parent.name, parent.version)) related.push(parent.name)
          }
          if (!related.length) return []
          explained.add(name)
          for (const dependency of related) names.add(dependency)
        }
      }
    }
    if (project.conflicts.some((name) => !explained.has(name))) return []
  }
  return [...names].sort()
}

async function restore(touched, originalLock, restoreLock) {
  const restoreErrors = []
  let lockChanged = false
  for (const manifest of touched) {
    try {
      await writeFile(join(root, manifest.path), manifest.original)
      touched.delete(manifest)
    } catch {
      restoreErrors.push(manifest.path)
    }
  }
  if (restoreLock) {
    try {
      const currentLock = await readOptional(lockfile)
      lockChanged = originalLock ? !currentLock?.equals(originalLock) : Boolean(currentLock)
      if (lockChanged) {
        if (originalLock) await writeFile(lockfile, originalLock)
        else await unlink(lockfile)
      }
    } catch {
      restoreErrors.push('pnpm-lock.yaml')
    }
  }
  if (restoreErrors.length) throw new Error(`无法恢复 ${restoreErrors.join('、')}`)
  return lockChanged
}

async function apply(updates) {
  const originalLock = await readOptional(lockfile)
  const touched = new Set()
  let installationStarted = false
  let writesPossible = false

  async function attempt(selected) {
    await writeUpdates(selected, touched)
    const result = await install()
    installationStarted ||= result.started
    // An unrecognized failure may have written files before emitting a known stage.
    writesPossible ||=
      result.started && (result.writing || result.status !== 'ERR_PNPM_PEER_DEP_ISSUES')
    if (!result.ok) console.error(`安装失败（${result.status}）`)
    return result
  }

  async function rollback() {
    try {
      const lockChanged = await restore(touched, originalLock, installationStarted)
      console.log('本轮清单和根锁文件已回退。')
      if (!writesPossible && !lockChanged) return true
      const result = await install(true)
      if (result.ok) {
        console.log('本地依赖已按原锁文件恢复。')
        return true
      }
      console.error(`冻结安装恢复失败（${result.status}）。本地 node_modules 可能与原清单不一致。`)
    } catch (error) {
      console.error(`恢复失败（${error.message}）。本地依赖状态无法确认。`)
    }
    return false
  }

  try {
    let selected = updates
    let result = await attempt(selected)
    if (!result.ok) {
      const excluded = locateConflict(result.error, selected)
      if (excluded.length) {
        const excludedNames = new Set(excluded)
        const reverted = new Map(excluded.map((name) => [name, selected.get(name)]))
        report(reverted, '撤回（peer 冲突）')
        selected = new Map([...selected].filter(([name]) => !excludedNames.has(name)))
        if (!selected.size) {
          const restored = await rollback()
          console.log('全部候选已撤回。')
          return restored ? 0 : 1
        }
        await restore(touched, originalLock, installationStarted)
        result = await attempt(selected)
      }
    }
    if (result.ok) {
      report(selected, '已更新')
      console.log('安装成功。')
      return 0
    }
  } catch (error) {
    console.error(`更新失败（${error.message}）`)
  }
  await rollback()
  return 1
}

async function main() {
  const [mode, ...args] = process.argv.slice(2)
  if (!['check', 'update'].includes(mode) || args.length) {
    console.error('用法：在项目根目录运行 node <脚本路径> check|update')
    return 2
  }
  const updates = await scan(await readManifests())
  if (!updates.size) {
    console.log('没有可更新的常规依赖，未运行安装。')
    return 0
  }
  report(updates, '候选')
  return mode === 'update' ? apply(updates) : 0
}

try {
  process.exitCode = await main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
