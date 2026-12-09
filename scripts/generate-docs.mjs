#!/usr/bin/env node
/* eslint-env node */
/**
 * 自动生成 API 文档
 *
 * 功能：
 * 1. 扫描 packages/{core,vue,markdown}/src 中导出的公共 API
 * 2. 检测 composables、Vue 组件、类型定义
 * 3. 生成对应的 markdown 文档骨架
 * 4. 更新 VitePress 配置中的侧边栏
 *
 * 使用方式：
 * - node scripts/generate-docs.mjs --check  # 仅检查，不生成
 * - node scripts/generate-docs.mjs          # 生成文档和更新配置
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { resolve, dirname, basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const checkOnly = process.argv.includes('--check')

// 配置
const config = {
  // 需要扫描的包
  packages: [
    { name: 'core', path: 'packages/core/src', category: 'composables' },
    { name: 'vue', path: 'packages/vue/src', category: 'composables' },
  ],
  // Vue 组件扫描配置
  components: {
    path: 'packages/vue/src',
    category: 'components',
    exclude: ['primitives'], // 排除的目录
  },
  // 类型定义扫描配置
  types: {
    path: 'packages/core/src/types',
    category: 'types',
  },
  // 文档输出目录
  docsDir: 'packages/docs',
  // VitePress 配置文件
  vitepressConfig: 'packages/docs/.vitepress/config.ts',
  // 特殊命名映射（某些 API 需要特殊的文档标题）
  specialNames: {
    useChatContext: '对话上下文',
    provideChat: '对话上下文',
  },
}

/**
 * 提取导出的 composables 和相关函数
 */
function extractComposables(packagePath) {
  const indexPath = resolve(root, packagePath, 'index.ts')
  if (!existsSync(indexPath)) return []

  const content = readFileSync(indexPath, 'utf-8')
  const composables = []
  const seen = new Set()

  // 匹配 export { useSomething, provideChat } from './path'
  const exportRegex = /export\s+\{\s*([^}]+)\s*\}\s+from\s+['"]([^'"]+)['"]/g
  let match

  while ((match = exportRegex.exec(content)) !== null) {
    const exports = match[1].split(',').map((e) => e.trim())
    const sourcePath = match[2]

    for (const exportName of exports) {
      // 处理 use 开头的函数，或者特殊的 provide 函数
      if (
        (exportName.startsWith('use') && /^use[A-Z]/.test(exportName)) ||
        exportName === 'provideChat'
      ) {
        if (!seen.has(exportName)) {
          seen.add(exportName)
          composables.push({
            name: exportName,
            sourcePath: resolve(root, packagePath, sourcePath.replace(/\.js$/, '.ts')),
          })
        }
      }
    }
  }

  // 匹配 export function useSomething
  const functionRegex = /export\s+function\s+((?:use[A-Z]|provide)[A-Z]?\w*)/g
  while ((match = functionRegex.exec(content)) !== null) {
    const name = match[1]
    if (!seen.has(name)) {
      seen.add(name)
      composables.push({
        name,
        sourcePath: indexPath,
      })
    }
  }

  return composables
}

/**
 * 提取函数的 JSDoc 和类型信息
 */
function extractFunctionInfo(filePath, functionName) {
  if (!existsSync(filePath)) {
    return { description: '', params: [], returns: '' }
  }

  const content = readFileSync(filePath, 'utf-8')

  // 简单提取（实际项目中可以用 TypeScript Compiler API）
  const functionRegex = new RegExp(
    `\\/\\*\\*([\\s\\S]*?)\\*\\/[\\s\\S]*?export\\s+function\\s+${functionName}`,
  )
  const match = content.match(functionRegex)

  if (!match) {
    return { description: '', params: [], returns: '' }
  }

  const jsdoc = match[1]
  const lines = jsdoc.split('\n').map((line) => line.trim().replace(/^\*\s?/, ''))

  let description = ''
  const params = []
  let returns = ''

  for (const line of lines) {
    if (line.startsWith('@param')) {
      params.push(line.replace('@param', '').trim())
    } else if (line.startsWith('@returns')) {
      returns = line.replace('@returns', '').trim()
    } else if (line && !line.startsWith('@')) {
      description += line + ' '
    }
  }

  return {
    description: description.trim(),
    params,
    returns,
  }
}

/**
 * 扫描 Vue 组件
 */
function scanComponents() {
  const { path: srcPath, exclude } = config.components
  const componentsPath = resolve(root, srcPath)
  const components = []

  function scanDir(dir, parentPath = '') {
    const entries = readdirSync(resolve(componentsPath, parentPath), { withFileTypes: true })

    for (const entry of entries) {
      const relativePath = parentPath ? `${parentPath}/${entry.name}` : entry.name

      if (entry.isDirectory()) {
        // 跳过排除的目录
        if (!exclude.includes(entry.name)) {
          scanDir(dir, relativePath)
        }
      } else if (entry.isFile() && entry.name.endsWith('.vue')) {
        const name = basename(entry.name, '.vue')
        // 跳过以 _ 开头的私有组件
        if (!name.startsWith('_')) {
          components.push({
            name,
            path: join(dir, relativePath),
            category: dirname(relativePath) || 'root',
          })
        }
      }
    }
  }

  try {
    scanDir(componentsPath)
  } catch (error) {
    console.warn(`扫描组件时出错: ${error.message}`)
  }

  return components
}

/**
 * 扫描类型定义
 */
function scanTypes() {
  const typesPath = resolve(root, config.types.path)
  if (!existsSync(typesPath)) return []

  const indexPath = join(typesPath, 'index.ts')
  if (!existsSync(indexPath)) return []

  const content = readFileSync(indexPath, 'utf-8')
  const types = []

  // 匹配 export type SomeName 或 export interface SomeName
  const typeRegex = /export\s+(type|interface)\s+([A-Z]\w+)/g
  let match

  while ((match = typeRegex.exec(content)) !== null) {
    types.push({
      name: match[2],
      kind: match[1],
      sourcePath: indexPath,
    })
  }

  // 匹配 export { Type } from './file'
  const exportRegex = /export\s+\{\s*([^}]+)\s*\}\s+from\s+['"]([^'"]+)['"]/g
  while ((match = exportRegex.exec(content)) !== null) {
    const exports = match[1].split(',').map((e) => e.trim().replace(/^type\s+/, ''))
    for (const exportName of exports) {
      if (/^[A-Z]/.test(exportName) && !types.find((t) => t.name === exportName)) {
        types.push({
          name: exportName,
          kind: 'type',
          sourcePath: resolve(typesPath, match[2].replace(/\.js$/, '.ts')),
        })
      }
    }
  }

  return types
}

/**
 * 提取 Vue 组件的 props
 */
function extractComponentProps(filePath) {
  if (!existsSync(filePath)) return []

  const content = readFileSync(filePath, 'utf-8')
  const props = []

  // 简单提取 defineProps（实际项目中可用 vue/compiler-sfc）
  const propsMatch = content.match(/defineProps<\{([^}]+)\}>\(\)/)
  if (propsMatch) {
    const propsContent = propsMatch[1]
    const propLines = propsContent.split('\n').filter((line) => line.trim())

    for (const line of propLines) {
      const propMatch = line.match(/(\w+)(\??):(.+)/)
      if (propMatch) {
        props.push({
          name: propMatch[1],
          required: !propMatch[2],
          type: propMatch[3].trim().replace(/\/\/.+$/, '').trim(),
        })
      }
    }
  }

  return props
}

/**
 * 生成 composable 的文档内容
 */
function generateComposableDoc(composable, info) {

  return `# ${composable.name}

${info.description || `\`${composable.name}\` 的说明待补充。`}

## 基础用法

\`\`\`ts
import { ${composable.name} } from '@ai-chat/${composable.pkg?.name || 'vue'}'

// 使用示例待补充
\`\`\`

## API

### 参数

${info.params.length > 0 ? info.params.map((p) => `- ${p}`).join('\n') : '参数说明待补充'}

### 返回值

${info.returns || '返回值说明待补充'}

## 示例

示例代码待补充
`
}

/**
 * 生成组件文档内容
 */
function generateComponentDoc(component, props) {

  return `# ${component.name}

\`${component.name}\` 组件的说明待补充。

## 基础用法

\`\`\`vue
<script setup>
import { ${component.name} } from '@ai-chat/vue'
</script>

<template>
  <${component.name} />
</template>
\`\`\`

## Props

${
  props.length > 0
    ? `| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
${props.map((p) => `| \`${p.name}\` | \`${p.type}\` | ${p.required ? '是' : '否'} | 待补充 |`).join('\n')}`
    : 'Props 说明待补充'
}

## Events

Events 说明待补充

## Slots

Slots 说明待补充

## 示例

示例代码待补充
`
}

/**
 * 生成类型文档内容
 */
function generateTypeDoc(type) {
  return `# ${type.name}

\`${type.name}\` 类型的说明待补充。

## 定义

\`\`\`typescript
// 类型定义待补充
\`\`\`

## 属性

属性说明待补充

## 使用示例

\`\`\`typescript
import type { ${type.name} } from '@ai-chat/core'

// 使用示例待补充
\`\`\`
`
}

/**
 * 获取已存在的文档文件
 */
function getExistingDocs(category) {
  const docsPath = resolve(root, config.docsDir, category)
  if (!existsSync(docsPath)) return new Set()

  return new Set(
    readdirSync(docsPath)
      .filter((f) => f.endsWith('.md'))
      .map((f) => basename(f, '.md')),
  )
}

/**
 * 将 composable 名称转换为 kebab-case 文件名
 */
function toKebabCase(name) {
  // 特殊处理 provideChat -> chat-context
  if (name === 'provideChat' || name === 'useChatContext') {
    return 'chat-context'
  }

  return name
    .replace(/^use/, '')
    .replace(/([A-Z])/g, '-$1')
    .toLowerCase()
    .replace(/^-/, '')
}

/**
 * 获取显示名称
 */
function getDisplayName(name) {
  return config.specialNames[name] || name
}

/**
 * 更新 VitePress 配置
 */
function updateVitePressConfig(composables) {
  const configPath = resolve(root, config.vitepressConfig)
  let content = readFileSync(configPath, 'utf-8')

  // 按文件名去重（provideChat 和 useChatContext 共享同一文档）
  const uniqueDocs = new Map()
  for (const c of composables) {
    const kebabName = toKebabCase(c.name)
    if (!uniqueDocs.has(kebabName)) {
      uniqueDocs.set(kebabName, c)
    }
  }

  // 生成侧边栏项（按字母顺序排序）
  const items = Array.from(uniqueDocs.values())
    .sort((a, b) => toKebabCase(a.name).localeCompare(toKebabCase(b.name)))
    .map((c) => {
      const kebabName = toKebabCase(c.name)
      const displayName = getDisplayName(c.name)
      return `            { text: '${displayName}', link: '/composables/${kebabName}' },`
    })

  // 替换 composables 侧边栏配置
  const sidebarRegex = /(\/composables\/': \[\s*\{\s*text: 'Composables',\s*items: \[)[\s\S]*?(\s*\]\s*\}\s*\])/
  const newSidebar = `$1\n${items.join('\n')}\n          $2`

  content = content.replace(sidebarRegex, newSidebar)

  writeFileSync(configPath, content, 'utf-8')
  console.log('✓ 更新了 VitePress 配置')
}

/**
 * 主函数
 */
function main() {
  console.log(checkOnly ? '检查 API 文档状态...\n' : '开始生成 API 文档...\n')

  const results = {
    composables: [],
    components: [],
    types: [],
  }
  const newDocs = []
  let hasChanges = false

  // 1. 扫描 Composables
  console.log('=== 扫描 Composables ===')
  for (const pkg of config.packages) {
    console.log(`扫描 ${pkg.name}...`)
    const composables = extractComposables(pkg.path)
    const existingDocs = getExistingDocs(pkg.category)

    for (const composable of composables) {
      const kebabName = toKebabCase(composable.name)
      const docPath = resolve(root, config.docsDir, pkg.category, `${kebabName}.md`)

      console.log(`  ${composable.name}`)

      if (!existsSync(docPath)) {
        hasChanges = true
        newDocs.push({ type: 'composable', name: composable.name })

        if (!checkOnly) {
          const docDir = dirname(docPath)
          if (!existsSync(docDir)) {
            mkdirSync(docDir, { recursive: true })
          }

          const info = extractFunctionInfo(composable.sourcePath, composable.name)
          const docContent = generateComposableDoc({ ...composable, pkg }, info)
          writeFileSync(docPath, docContent, 'utf-8')
          console.log(`    ✓ 生成文档`)
        } else {
          console.log(`    ! 缺少文档`)
        }
      } else {
        console.log(`    - 已有文档`)
      }

      results.composables.push({ ...composable, pkg })
      existingDocs.delete(kebabName)
    }

    if (existingDocs.size > 0) {
      hasChanges = true
      console.log(`  ! 发现 ${existingDocs.size} 个多余的文档:`)
      for (const docName of existingDocs) {
        console.log(`    - ${docName}.md`)
      }
    }
  }

  // 2. 扫描 Vue 组件
  console.log('\n=== 扫描 Vue 组件 ===')
  const components = scanComponents()
  const existingComponentDocs = getExistingDocs(config.components.category)

  for (const component of components) {
    const kebabName = toKebabCase(component.name)
    const docPath = resolve(root, config.docsDir, config.components.category, `${kebabName}.md`)

    console.log(`  ${component.name} (${component.category})`)

    if (!existsSync(docPath)) {
      hasChanges = true
      newDocs.push({ type: 'component', name: component.name })

      if (!checkOnly) {
        const docDir = dirname(docPath)
        if (!existsSync(docDir)) {
          mkdirSync(docDir, { recursive: true })
        }

        const props = extractComponentProps(component.path)
        const docContent = generateComponentDoc(component, props)
        writeFileSync(docPath, docContent, 'utf-8')
        console.log(`    ✓ 生成文档`)
      } else {
        console.log(`    ! 缺少文档`)
      }
    } else {
      console.log(`    - 已有文档`)
    }

    results.components.push(component)
    existingComponentDocs.delete(kebabName)
  }

  if (existingComponentDocs.size > 0) {
    hasChanges = true
    console.log(`  ! 发现 ${existingComponentDocs.size} 个多余的组件文档:`)
    for (const docName of existingComponentDocs) {
      console.log(`    - ${docName}.md`)
    }
  }

  // 3. 扫描类型定义
  console.log('\n=== 扫描类型定义 ===')
  const types = scanTypes()
  const existingTypeDocs = getExistingDocs(config.types.category)

  for (const type of types) {
    const kebabName = toKebabCase(type.name)
    const docPath = resolve(root, config.docsDir, config.types.category, `${kebabName}.md`)

    console.log(`  ${type.name} (${type.kind})`)

    if (!existsSync(docPath)) {
      hasChanges = true
      newDocs.push({ type: 'type', name: type.name })

      if (!checkOnly) {
        const docDir = dirname(docPath)
        if (!existsSync(docDir)) {
          mkdirSync(docDir, { recursive: true })
        }

        const docContent = generateTypeDoc(type)
        writeFileSync(docPath, docContent, 'utf-8')
        console.log(`    ✓ 生成文档`)
      } else {
        console.log(`    ! 缺少文档`)
      }
    } else {
      console.log(`    - 已有文档`)
    }

    results.types.push(type)
    existingTypeDocs.delete(kebabName)
  }

  if (existingTypeDocs.size > 0) {
    hasChanges = true
    console.log(`  ! 发现 ${existingTypeDocs.size} 个多余的类型文档:`)
    for (const docName of existingTypeDocs) {
      console.log(`    - ${docName}.md`)
    }
  }

  // 4. 更新 VitePress 配置
  if (!checkOnly && results.composables.length > 0) {
    console.log('\n=== 更新 VitePress 配置 ===')
    updateVitePressConfig(results.composables)
  }

  // 5. 总结
  console.log('\n=== 总结 ===')
  if (checkOnly) {
    if (hasChanges) {
      console.log(`⚠ 发现变更:`)
      console.log(`  - Composables: ${results.composables.length}`)
      console.log(`  - Components: ${results.components.length}`)
      console.log(`  - Types: ${results.types.length}`)
      console.log(`  - 新增: ${newDocs.length}`)
      console.log('\n运行 `pnpm docs:generate` 生成文档')
      process.exit(1)
    } else {
      console.log('✓ 文档已是最新状态')
    }
  } else {
    console.log(`✓ 完成！`)
    console.log(`  - Composables: ${results.composables.length}`)
    console.log(`  - Components: ${results.components.length}`)
    console.log(`  - Types: ${results.types.length}`)
    if (newDocs.length > 0) {
      console.log(`  - 新生成: ${newDocs.length} 个文档`)
      console.log(`\n新增文档需要手动补充内容：`)
      for (const doc of newDocs) {
        console.log(`  - ${doc.type}: ${doc.name}`)
      }
    }
  }
}

main()
