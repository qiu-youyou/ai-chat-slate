#!/usr/bin/env node
/**
 * Git Commit 前文档检测
 *
 * 检测 API 变化并提示
 */

import { execSync } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '../..')

/**
 * PreCommit hook - 在 commit 前检查
 */
function preCommit() {
  // 只在 git commit 命令时才执行
  const args = process.argv.slice(2)
  if (!args.includes('pre-commit')) {
    return
  }

  try {
    // 检查是否修改了核心代码
    const status = execSync('git diff --cached --name-only', {
      cwd: root,
      encoding: 'utf-8',
    })

    const affectedFiles = status.split('\n').filter((f) => {
      return (
        f.includes('packages/core/src/index.ts') ||
        f.includes('packages/vue/src/index.ts') ||
        f.match(/packages\/(core|vue)\/src\/.*\.(ts|vue)$/)
      )
    })

    if (affectedFiles.length === 0) {
      return // 没有修改核心代码
    }

    // 检查文档状态
    execSync('node scripts/generate-docs.mjs --check', {
      cwd: root,
      encoding: 'utf-8',
      stdio: 'pipe',
    })

    // 没有新增 API
  } catch (error) {
    // exit code 1 表示发现变更
    if (error.status === 1) {
      console.log('\n📝 检测到 API 变化，建议补充文档\n')
      console.log(error.stdout)
    }
  }
}

// CLI 入口
preCommit()
