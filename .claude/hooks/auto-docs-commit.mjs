#!/usr/bin/env node
/**
 * AI 文档自动生成
 *
 * 检测 API 变化后，自动启动 AI Agent 生成完整文档内容
 */

import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '../..')

/**
 * 检查是否有新增的 API
 */
function checkNewApis() {
  try {
    const result = execSync('node scripts/generate-docs.mjs --check', {
      cwd: root,
      encoding: 'utf-8',
      stdio: 'pipe',
    })
    return { hasNew: false, output: result }
  } catch (error) {
    // exit code 1 表示发现变更
    return {
      hasNew: error.status === 1,
      output: error.stdout || error.message,
    }
  }
}

/**
 * 获取待生成的 API 列表
 */
function parseNewApis(output) {
  const apis = {
    composables: [],
    components: [],
    types: [],
  }

  const lines = output.split('\n')
  let currentSection = null

  for (const line of lines) {
    if (line.includes('=== 扫描 Composables ===')) {
      currentSection = 'composables'
    } else if (line.includes('=== 扫描 Vue 组件 ===')) {
      currentSection = 'components'
    } else if (line.includes('=== 扫描类型定义 ===')) {
      currentSection = 'types'
    } else if (line.includes('! 缺少文档') && currentSection) {
      const match = line.match(/^\s+(.+)\s+\(/)
      if (match) {
        apis[currentSection].push(match[1])
      }
    }
  }

  return apis
}

/**
 * PreCommit hook - 在 commit 前检查
 */
function preCommit() {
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

  const { hasNew, output } = checkNewApis()

  if (!hasNew) {
    return // 没有新增 API
  }

  const apis = parseNewApis(output)
  const totalNew =
    apis.composables.length + apis.components.length + apis.types.length

  if (totalNew === 0) {
    return
  }

  // 输出提示，让 AI 看到
  console.log('\n📝 检测到新增 API，建议生成文档：')
  console.log(output)
  console.log(
    `\n💡 运行 \`pnpm docs:ai-generate\` 让 AI 自动生成完整文档内容\n`,
  )
}

// CLI 入口
const command = process.argv[2]

if (command === 'pre-commit') {
  preCommit()
} else {
  console.log('Usage: node auto-docs-commit.mjs pre-commit')
}
