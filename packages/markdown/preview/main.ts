import createDOMPurify from 'dompurify'
import mermaid from 'mermaid'
import {
  canPreviewMermaid,
  MERMAID_INIT,
  MERMAID_MAX_BYTES,
  MERMAID_MAX_EDGES,
} from '../src/mermaid-preview'
import type { MermaidPreviewResult } from '../src/mermaid-preview'

const diagram = document.querySelector('#diagram')!
const purifier = createDOMPurify(window)

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'strict',
  htmlLabels: false,
  suppressErrorRendering: true,
  maxTextSize: MERMAID_MAX_BYTES,
  maxEdges: MERMAID_MAX_EDGES,
  flowchart: { useMaxWidth: false },
  sequence: { useMaxWidth: false },
})

async function render(source: unknown): Promise<MermaidPreviewResult> {
  if (typeof source !== 'string' || !canPreviewMermaid(source)) {
    return { type: 'error', reason: 'invalid-source' }
  }
  try {
    const { svg } = await mermaid.render('mermaid-diagram', source)
    const fragment = purifier.sanitize(svg, {
      USE_PROFILES: { svg: true },
      FORBID_TAGS: ['a', 'image', 'foreignobject', 'animate', 'animatemotion', 'set'],
      FORBID_ATTR: ['href', 'xlink:href', 'tabindex'],
      RETURN_DOM_FRAGMENT: true,
    })
    if (!fragment?.querySelector('svg')) return { type: 'error', reason: 'invalid-diagram' }
    diagram.replaceChildren(fragment)
    return { type: 'ready' }
  } catch {
    return { type: 'error', reason: 'invalid-diagram' }
  }
}

function receive(event: MessageEvent<unknown>) {
  const data = event.data
  if (
    window.parent === window ||
    window.origin !== 'null' ||
    event.source !== window.parent ||
    event.ports.length !== 1 ||
    typeof data !== 'object' ||
    data === null ||
    !('type' in data) ||
    data.type !== MERMAID_INIT ||
    !('source' in data)
  )
    return

  window.removeEventListener('message', receive)
  const port = event.ports[0]!
  void render(data.source).then((result) => {
    port.postMessage(result)
    port.close()
  })
}

window.addEventListener('message', receive)
