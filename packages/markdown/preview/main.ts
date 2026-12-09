import createDOMPurify from 'dompurify'
import mermaid from 'mermaid'
import {
  canPreviewMermaid,
  isMermaidAccent,
  MERMAID_ACCENT,
  MERMAID_INIT,
  MERMAID_MAX_BYTES,
  MERMAID_MAX_EDGES,
} from '../src/mermaid-preview'
import type { MermaidPreviewResult } from '../src/mermaid-preview'

const diagram = document.querySelector('#diagram')!
const purifier = createDOMPurify(window)

const darkMode = matchMedia('(prefers-color-scheme: dark)')
let renderId = 0

function tintAccent(accent: string, paper: string, weight: number) {
  return (
    '#' +
    [1, 3, 5]
      .map((index) => {
        const front = Number.parseInt(accent.slice(index, index + 2), 16)
        const back = Number.parseInt(paper.slice(index, index + 2), 16)
        return Math.round(front * weight + back * (1 - weight))
          .toString(16)
          .padStart(2, '0')
      })
      .join('')
  )
}

async function render(
  source: unknown,
  dark: boolean,
  accentOverride?: string,
): Promise<MermaidPreviewResult> {
  if (typeof source !== 'string' || !canPreviewMermaid(source)) {
    return { type: 'error', reason: 'invalid-source' }
  }
  try {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const styles = getComputedStyle(document.documentElement)
    const background = styles.getPropertyValue('--ai-chat-preview-bg').trim()
    const text = styles.getPropertyValue('--ai-chat-preview-text').trim()
    const node = accentOverride
      ? tintAccent(accentOverride, background, dark ? 0.24 : 0.12)
      : styles.getPropertyValue('--ai-chat-preview-node').trim()
    const accent = accentOverride ?? styles.getPropertyValue('--ai-chat-preview-accent').trim()
    const muted = styles.getPropertyValue('--ai-chat-preview-muted').trim()
    const surface = styles.getPropertyValue('--ai-chat-preview-surface').trim()

    mermaid.initialize({
      theme: 'base',
      look: 'classic',
      themeVariables: {
        darkMode: dark,
        background,
        primaryColor: node,
        primaryBorderColor: accent,
        primaryTextColor: text,
        secondaryColor: node,
        secondaryBorderColor: accent,
        tertiaryColor: surface,
        textColor: text,
        lineColor: accent,
        arrowheadColor: accent,
        edgeLabelBackground: surface,
        actorLineColor: muted,
        signalColor: accent,
        noteBkgColor: surface,
        noteBorderColor: accent,
        noteTextColor: text,
      },
      startOnLoad: false,
      securityLevel: 'strict',
      htmlLabels: false,
      suppressErrorRendering: true,
      maxTextSize: MERMAID_MAX_BYTES,
      maxEdges: MERMAID_MAX_EDGES,
      flowchart: { useMaxWidth: false },
      sequence: { useMaxWidth: false },
    })
    const { svg } = await mermaid.render('mermaid-diagram-' + ++renderId, source)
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
  const source = data.source
  const initialTheme = 'theme' in data ? data.theme : undefined
  let theme = initialTheme === 'light' || initialTheme === 'dark' ? initialTheme : undefined
  const isDark = () => (theme === undefined ? darkMode.matches : theme === 'dark')
  let accent = 'accent' in data && isMermaidAccent(data.accent) ? data.accent : undefined
  let dark = isDark()
  let renderedAccent = accent
  let rendering = render(source, dark, renderedAccent)

  function updatePalette() {
    // Mermaid configuration is shared within this frame. Wait for the current SVG to finish.
    rendering = rendering.then((result) => {
      if (result.type === 'error' || (dark === isDark() && renderedAccent === accent)) return result
      dark = isDark()
      renderedAccent = accent
      return render(source, dark, renderedAccent)
    })
  }

  void rendering.then((result) => port.postMessage(result))
  port.onmessage = ({ data }: MessageEvent<unknown>) => {
    if (data === undefined || data === 'light' || data === 'dark') {
      theme = data
    } else if (
      typeof data === 'object' &&
      data !== null &&
      'type' in data &&
      data.type === MERMAID_ACCENT &&
      'accent' in data &&
      (data.accent === undefined || isMermaidAccent(data.accent))
    ) {
      accent = data.accent
    } else {
      return
    }
    updatePalette()
  }
  darkMode.addEventListener('change', updatePalette)
}

window.addEventListener('message', receive)
