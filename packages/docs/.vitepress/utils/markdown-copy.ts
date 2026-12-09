const replyBlocks = '.sample-intro, .ai-chat-markdown-html, .ai-chat-code-block__body pre'
const mathSource = '[data-math-source]'

export function readRenderedReply(body: HTMLElement): string {
  return Array.from(body.querySelectorAll<HTMLElement>(replyBlocks), readBlock).join('\n\n')
}

function readBlock(block: HTMLElement): string {
  if (!block.querySelector(mathSource)) return block.innerText.trimEnd()

  // Keep the browser's line breaks for lists, tables and paragraphs while substituting TeX.
  const copy = block.cloneNode(true) as HTMLElement
  for (const formula of copy.querySelectorAll<HTMLElement>(mathSource)) {
    formula.textContent = formula.dataset.mathSource ?? ''
    formula.style.whiteSpace = 'pre-wrap'
  }
  for (const image of copy.querySelectorAll('img')) image.remove()
  copy.setAttribute('aria-hidden', 'true')
  Object.assign(copy.style, { position: 'fixed', left: '-100vw', pointerEvents: 'none' })
  block.after(copy)
  try {
    return copy.innerText.trimEnd()
  } finally {
    copy.remove()
  }
}
