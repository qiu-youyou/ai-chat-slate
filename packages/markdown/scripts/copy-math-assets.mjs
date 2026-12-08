import { copyFile, cp, mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL, URL } from 'node:url'

const require = createRequire(import.meta.url)
const stylesheet = pathToFileURL(require.resolve('katex/dist/katex.min.css'))
const output = new URL('../dist/', import.meta.url)

await mkdir(output, { recursive: true })
await Promise.all([
  copyFile(stylesheet, new URL('math.css', output)),
  cp(new URL('fonts/', stylesheet), new URL('fonts/', output), { recursive: true }),
  copyFile(new URL('../LICENSE', stylesheet), new URL('katex-LICENSE.txt', output)),
])
