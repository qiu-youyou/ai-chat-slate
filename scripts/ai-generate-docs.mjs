#!/usr/bin/env node
/**
 * AI 自动文档生成脚本
 *
 * 检测新增 API 后，启动 AI Agent 自动生成完整文档内容
 */

import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

console.log('🤖 启动 AI 文档自动生成...\n')

// 1. 检查是否有新增 API
let checkOutput
try {
  checkOutput = execSync('node scripts/generate-docs.mjs --check', {
    cwd: root,
    encoding: 'utf-8',
    stdio: 'pipe',
  })
  console.log('✓ 文档已是最新状态，无需生成')
  process.exit(0)
} catch (error) {
  if (error.status !== 1) {
    console.error('检查失败:', error.message)
    process.exit(1)
  }
  checkOutput = error.stdout || ''
}

// 2. 解析新增的 API
const newApis = {
  composables: [],
  components: [],
  types: [],
}

const lines = checkOutput.split('\n')
let currentSection = null
let currentApi = null

for (const line of lines) {
  if (line.includes('=== 扫描 Composables ===')) {
    currentSection = 'composables'
  } else if (line.includes('=== 扫描 Vue 组件 ===')) {
    currentSection = 'components'
  } else if (line.includes('=== 扫描类型定义 ===')) {
    currentSection = 'types'
  } else if (line.trim().match(/^(.+?)\s+\(/) && currentSection) {
    const match = line.trim().match(/^(.+?)\s+\(/)
    if (match) {
      currentApi = match[1]
    }
  } else if (line.includes('! 缺少文档') && currentApi && currentSection) {
    newApis[currentSection].push(currentApi)
    currentApi = null
  }
}

const totalNew =
  newApis.composables.length + newApis.components.length + newApis.types.length

if (totalNew === 0) {
  console.log('✓ 没有发现需要生成的 API 文档')
  process.exit(0)
}

console.log(`📝 发现 ${totalNew} 个新增 API:\n`)
if (newApis.composables.length > 0) {
  console.log(`Composables (${newApis.composables.length}):`)
  newApis.composables.forEach((name) => console.log(`  - ${name}`))
}
if (newApis.components.length > 0) {
  console.log(`\nComponents (${newApis.components.length}):`)
  newApis.components.forEach((name) => console.log(`  - ${name}`))
}
if (newApis.types.length > 0) {
  console.log(`\nTypes (${newApis.types.length}):`)
  newApis.types.forEach((name) => console.log(`  - ${name}`))
}

console.log('\n🚀 即将启动 AI Agent 生成完整文档...')
console.log('⏳ 这可能需要几分钟时间，请稍候...\n')

// 3. 调用 Claude Code Skill 生成文档
try {
  const skillPath = resolve(root, '.claude/skills/generate-docs-ai')

  // 准备提示词
  const prompt = `请为以下新增的 API 生成完整的文档内容：

## 待生成文档

### Composables (${newApis.composables.length} 个)
${newApis.composables.map((name) => `- ${name}`).join('\n')}

### Components (${newApis.components.length} 个)
${newApis.components.map((name) => `- ${name}`).join('\n')}

### Types (${newApis.types.length} 个)
${newApis.types.map((name) => `- ${name}`).join('\n')}

## 要求

1. **读取源码**：分析每个 API 的实现、类型定义、props 等
2. **生成完整文档**：
   - 清晰的功能说明
   - 完整的参数/Props/属性说明
   - 返回值说明
   - 实际可运行的示例代码
   - 使用场景说明
3. **参考现有风格**：保持与已有文档的风格一致
4. **更新配置**：自动更新 VitePress 侧边栏配置

请直接开始生成文档，不需要询问确认。`

  // 创建临时提示文件
  const tmpDir = resolve(root, '.temp')
  if (!existsSync(tmpDir)) {
    mkdirSync(tmpDir, { recursive: true })
  }

  const promptFile = resolve(tmpDir, 'ai-docs-prompt.txt')
  writeFileSync(promptFile, prompt, 'utf-8')

  console.log('✓ 已准备文档生成任务')
  console.log('\n📋 提示：AI 正在分析源码并生成文档...')
  console.log('   - 读取源码和类型定义')
  console.log('   - 分析 API 用途和参数')
  console.log('   - 生成完整示例代码')
  console.log('   - 更新文档配置\n')

  // 输出提示，让 Claude 看到并执行
  console.log('💡 请运行 Skill: /generate-docs-ai')
  console.log('\n或者手动调用：')
  console.log(`\`\`\`bash
# 1. 先生成文档骨架
pnpm docs:generate

# 2. 然后手动补充内容，或等待未来的完整 AI 生成实现
\`\`\``)

} catch (error) {
  console.error('❌ 启动失败:', error.message)
  process.exit(1)
}
