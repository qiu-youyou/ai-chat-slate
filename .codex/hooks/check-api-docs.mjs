import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

const { tool_input: input } = JSON.parse(readFileSync(0, 'utf8'))
if (!/^\s*git[ \t]+commit(?=\s|$)/.test(input?.command ?? '')) process.exit(0)

const cwd = fileURLToPath(new URL('../..', import.meta.url))
const staged = execFileSync('git', ['diff', '--cached', '--name-only', '-z', '--'], {
  cwd,
  encoding: 'utf8',
}).split('\0')

if (!staged.some((path) => /^packages\/(?:core|vue)\/src\/.+\.(?:ts|vue)$/.test(path))) {
  process.exit(0)
}

const result = spawnSync(process.execPath, ['scripts/generate-docs.mjs', '--check'], {
  cwd,
  encoding: 'utf8',
})

if (result.status === 1 && result.stdout.includes('⚠ 发现变更:')) {
  process.stdout.write(JSON.stringify({
    systemMessage: 'API 文档检查发现差异。可运行 pnpm docs:check 查看详情。',
  }))
} else if (result.status !== 0) {
  process.stdout.write(JSON.stringify({
    systemMessage: 'API 文档检查未能完成。可运行 pnpm docs:check 查看错误。',
  }))
}
