#!/usr/bin/env node
/**
 * Claude Code Hook: 自动检测并生成 API 文档
 *
 * 触发时机：
 * - SessionStart: 会话启动时检查
 * - BeforeToolCall: 在提交代码前检查（针对 git 相关工具）
 *
 * 功能：
 * 检测 packages/{core,vue}/src 中新增的 composables，
 * 提示是否需要生成文档。
 */

import { execSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '../..')

/**
 * 检查文档状态
 */
function checkDocs() {
  try {
    const result = execSync('node scripts/generate-docs.mjs --check', {
      cwd: root,
      encoding: 'utf-8',
      stdio: 'pipe',
    })
    return { needsUpdate: false, output: result }
  } catch (error) {
    // exit code 1 表示发现变更
    return {
      needsUpdate: error.status === 1,
      output: error.stdout || error.message,
    }
  }
}

/**
 * SessionStart hook
 */
export function onSessionStart() {
  const { needsUpdate, output } = checkDocs()

  if (needsUpdate) {
    console.log('\n📝 检测到新的 composables，可能需要更新文档：')
    console.log(output)
    console.log('\n运行 `pnpm docs:generate` 生成文档\n')
  }
}

/**
 * BeforeToolCall hook
 * 在 git commit 或 push 前检查
 */
export function onBeforeToolCall(toolName, args) {
  // 只在 git 操作前检查
  if (toolName !== 'execute_bash') return

  const command = args.command || ''
  const isGitCommit = /git\s+commit/.test(command)
  const isGitPush = /git\s+push/.test(command)

  if (!isGitCommit && !isGitPush) return

  // 检查是否修改了核心包的导出
  try {
    const status = execSync('git diff --cached --name-only', {
      cwd: root,
      encoding: 'utf-8',
    })

    const affectedFiles = status.split('\n').filter((f) => {
      return (
        f.includes('packages/core/src/index.ts') ||
        f.includes('packages/vue/src/index.ts') ||
        f.match(/packages\/(core|vue)\/src\/.*use[A-Z].*\.ts$/)
      )
    })

    if (affectedFiles.length === 0) return

    // 检查文档是否需要更新
    const { needsUpdate, output } = checkDocs()

    if (needsUpdate) {
      console.log('\n⚠️  检测到 API 变更但文档未更新：')
      console.log(output)
      console.log('\n建议先运行 `pnpm docs:generate` 更新文档再提交\n')

      // 返回提示，但不阻止提交（让用户决定）
      // 如果需要强制阻止，可以 throw new Error()
    }
  } catch (error) {
    // 忽略检查失败的情况
  }
}

// CLI 入口：可以直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  onSessionStart()
}
