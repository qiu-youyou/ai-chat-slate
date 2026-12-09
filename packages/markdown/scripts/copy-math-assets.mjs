import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL, URL } from 'node:url'

const require = createRequire(import.meta.url)
const stylesheet = pathToFileURL(require.resolve('katex/dist/katex.min.css'))
const output = new URL('../dist/', import.meta.url)

const css = (await readFile(stylesheet, 'utf8')).replace(/\bfont(?:-family)?:[^;{}]+/g, (value) =>
  value.replace(/\bKaTeX_/g, 'AIChat-KaTeX_'),
)
const fonts = []
// Keep the vendor font URLs and scope the rendered selectors to our math output.
const formulaCss = css
  .replace(/@font-face\s*\{[^{}]*\}/g, (font) => {
    fonts.push(font)
    return ''
  })
  .replace(/(^|\})\s*body\s*\{[^{}]*\}/g, '$1')
  .replace(/-ms-high-contrast-adjust\s*:\s*none\s*!important\s*;/g, '')
const scopedCss = `@layer ai-chat-components {\n${fonts.join('\n')}\n:where(.ai-chat-math) {\n${formulaCss.trim()}\n}\n}\n`

await mkdir(output, { recursive: true })
await Promise.all([
  writeFile(new URL('math.css', output), scopedCss),
  cp(new URL('fonts/', stylesheet), new URL('fonts/', output), { recursive: true }),
  copyFile(new URL('../LICENSE', stylesheet), new URL('katex-LICENSE.txt', output)),
])
