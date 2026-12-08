import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, URL } from 'node:url'
import { build } from 'vite'

const dist = new URL('../dist/', import.meta.url)
const entry = fileURLToPath(new URL('../preview/main.ts', import.meta.url))
const [template, palette] = await Promise.all([
  readFile(new URL('../preview/mermaid-preview.html', import.meta.url), 'utf8'),
  readFile(new URL('../preview/default-palette.css', import.meta.url), 'utf8'),
])

const result = await build({
  configFile: false,
  build: {
    write: false,
    license: { fileName: 'preview-licenses.md' },
    lib: { entry, name: 'ChatslateMermaidPreview', formats: ['iife'] },
    rolldownOptions: { output: { codeSplitting: false } },
  },
})

const output = Array.isArray(result) ? result.flatMap((bundle) => bundle.output) : result.output
const scriptChunk = output.find((item) => item.type === 'chunk')
const license = output.find(
  (item) => item.type === 'asset' && item.fileName === 'preview-licenses.md',
)
if (output.length !== 2 || !scriptChunk || typeof license?.source !== 'string') {
  throw new Error('The isolated preview must contain one script and its license notices.')
}

// Match the bytes parsed by HTML, including escaping script end tags inside bundled JS strings.
const script = scriptChunk.code.replace(/\r\n?|\n/g, '\n').replace(/<\/script/gi, '<\\/script')
const hash = createHash('sha256').update(script).digest('base64')
const notices = license.source.replaceAll('-->', '--&gt;').replaceAll('--!>', '--!&gt;')
const html = template
  .replace('__SCRIPT_HASH__', hash)
  .replace('<!-- __PREVIEW_PALETTE__ -->', () => `<style>\n${palette}</style>`)
  .replace('<!-- __PREVIEW_SCRIPT__ -->', () => `<script>${script}</script>`)

await mkdir(dist, { recursive: true })
await writeFile(
  new URL('mermaid-preview.html', dist),
  `${html}<!--
${notices}
-->
`,
)
