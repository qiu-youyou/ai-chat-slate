import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { log } from 'node:console'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL, URL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const packages = ['core', 'vue', 'markdown']
const fixture = mkdtempSync(join(tmpdir(), 'aichatslate-consumer-'))
const modules = join(fixture, 'node_modules')

function pack(name) {
  const source = join(root, 'packages', name)
  const output = join(fixture, 'tarballs', name)
  mkdirSync(output, { recursive: true })
  execFileSync('pnpm', ['pack', '--pack-destination', output], { cwd: source })
  const tarballs = readdirSync(output).filter((file) => file.endsWith('.tgz'))
  assert.equal(tarballs.length, 1, 'Expected one packed tarball')

  const extracted = join(modules, '@ai-chat', name)
  mkdirSync(extracted, { recursive: true })
  execFileSync('tar', ['-xzf', join(output, tarballs[0]), '-C', extracted, '--strip-components=1'])
  const manifest = JSON.parse(readFileSync(join(extracted, 'package.json'), 'utf8'))
  assert.equal(
    manifest.name,
    `@ai-chat/${name}`,
    'Expected the current package name in the tarball',
  )
  for (const dependencies of [manifest.dependencies, manifest.peerDependencies]) {
    for (const [dependency, range] of Object.entries(dependencies ?? {})) {
      assert(!range.startsWith('workspace:'), 'Published dependencies must use version ranges')
      if (dependency.startsWith('@ai-chat/')) {
        assert(
          packages.includes(dependency.split('/')[1]),
          'Expected a packed workspace dependency',
        )
        continue
      }
      // Use the lockfile-installed third-party dependencies while resolving our libraries from tarballs.
      const destination = join(modules, dependency)
      if (!existsSync(destination)) {
        mkdirSync(dirname(destination), { recursive: true })
        symlinkSync(realpathSync(join(source, 'node_modules', dependency)), destination, 'dir')
      }
    }
  }
}

try {
  for (const name of packages) pack(name)
  const vueCss = readFileSync(join(modules, '@ai-chat', 'vue', 'dist', 'vue.css'), 'utf8')
  assert(vueCss.includes('light-dark('), 'Expected native light-dark() in published theme CSS')

  writeFileSync(
    join(fixture, 'runtime.mjs'),
    `import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
for (const [name, exported] of [
  ['core', 'useChat'],
  ['vue', 'PromptInput'],
  ['markdown', 'MarkdownRenderer'],
]) {
  const id = '@ai-chat/' + name
  assert(import.meta.resolve(id).endsWith('/index.mjs'), id + ' ESM entry')
  assert(require.resolve(id).endsWith('/index.cjs'), id + ' CJS entry')
  assert((await import(id))[exported], id + ' ESM export')
  assert(require(id)[exported], id + ' CJS export')
}
`,
  )
  execFileSync(process.execPath, [join(fixture, 'runtime.mjs')], { stdio: 'inherit' })

  writeFileSync(
    join(fixture, 'core.mts'),
    `import { createMockAdapter, useChat, type ChatAdapter, type Message } from '@ai-chat/core'
const adapter: ChatAdapter = createMockAdapter()
const initialMessages: Message[] = []
await useChat(adapter, { initialMessages }).send('Hello')
`,
  )
  writeFileSync(
    join(fixture, 'core.cts'),
    `import core = require('@ai-chat/core')
const adapter: core.ChatAdapter = core.createMockAdapter()
void core.useChat(adapter).send('Hello')
`,
  )
  execFileSync(
    process.execPath,
    [
      join(root, 'node_modules/typescript/bin/tsc'),
      '--strict',
      '--noEmit',
      '--target',
      'ES2022',
      '--module',
      'NodeNext',
      'core.mts',
      'core.cts',
    ],
    { cwd: fixture, stdio: 'inherit' },
  )

  writeFileSync(
    join(fixture, 'components.mts'),
    `import { Button, PromptInput } from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'

const button: InstanceType<typeof Button>['$props'] = { variant: 'secondary' }
const prompt: InstanceType<typeof PromptInput>['$props'] = { status: 'ready' }
const markdown: InstanceType<typeof MarkdownRenderer>['$props'] = { content: '# Hello' }
// @ts-expect-error The published Button type must still reject unknown variants.
const invalid: InstanceType<typeof Button>['$props'] = { variant: 'unknown' }
console.log(button, prompt, markdown, invalid)
`,
  )
  execFileSync(
    'pnpm',
    [
      'exec',
      'vue-tsc',
      '--strict',
      '--noEmit',
      '--target',
      'ES2022',
      '--module',
      'ESNext',
      '--moduleResolution',
      'Bundler',
      join(fixture, 'components.mts'),
    ],
    { cwd: join(root, 'packages/docs'), stdio: 'inherit' },
  )

  writeFileSync(
    join(fixture, 'index.html'),
    '<div id="app"></div><script type="module" src="/main.js"></script>',
  )
  writeFileSync(
    join(fixture, 'main.js'),
    `import { createApp, h } from 'vue'
import { Button } from '@ai-chat/vue'
import { MarkdownRenderer } from '@ai-chat/markdown'
import '@ai-chat/vue/style.css'
import '@ai-chat/markdown/style.css'
import '@ai-chat/markdown/math.css'
import mermaidPreviewUrl from '@ai-chat/markdown/mermaid-preview.html?url'

createApp({
  render: () => h('main', [
    h(Button, null, () => 'Hello'),
    h(MarkdownRenderer, { content: '# Hello', math: true, mermaidPreviewUrl }),
  ]),
}).mount('#app')
`,
  )

  const fromMarkdown = createRequire(join(root, 'packages/markdown/package.json'))
  const { build } = await import(pathToFileURL(fromMarkdown.resolve('vite')).href)
  const result = await build({
    root: fixture,
    configFile: false,
    logLevel: 'warn',
    build: { write: false },
  })
  const bundles = Array.isArray(result) ? result : [result]
  const assets = bundles
    .flatMap((bundle) => bundle.output)
    .filter((entry) => entry.type === 'asset')
  const css = assets
    .filter((asset) => asset.fileName.endsWith('.css'))
    .map((asset) => asset.source)
    .join('\n')
  for (const selector of [
    '.ai-chat-button',
    '--_ai-chat-primary',
    '.ai-chat-markdown',
    '.ai-chat-math',
    '.katex',
    'AIChat-KaTeX_Main',
  ]) {
    assert(css.includes(selector), 'Expected production CSS for ' + selector)
  }
  const layers = [...css.matchAll(/@layer\s+([^;{]+)[;{]/g)]
    .flatMap(([, names]) => names.split(',').map((name) => name.trim()))
    .filter((name) => name.startsWith('ai-chat-'))
  assert.deepEqual(
    [...new Set(layers)],
    ['ai-chat-base', 'ai-chat-tokens', 'ai-chat-components', 'ai-chat-animations'],
    'Expected the documented cascade layer order',
  )
  assert.doesNotMatch(css, /!\s*important\b/i, 'Published styles must yield to the host')
  assert(
    assets.some((asset) => asset.fileName.includes('mermaid-preview')),
    'Expected the preview HTML',
  )
  assert(
    assets.some((asset) => asset.fileName.endsWith('.woff2')),
    'Expected KaTeX fonts',
  )
  log('Packed runtime exports, TypeScript declarations and production assets passed.')
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
