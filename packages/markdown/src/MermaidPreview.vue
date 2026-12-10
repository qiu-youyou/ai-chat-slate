<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { markdownMessages, type MarkdownLocale } from './locale'
import {
  canPreviewMermaid,
  isMermaidPreviewResult,
  MERMAID_ACCENT,
  MERMAID_INIT,
  MERMAID_TIMEOUT_MS,
  resolvePreviewUrl,
} from './mermaid-preview'

const props = withDefaults(
  defineProps<{ source: string; url: string; theme?: 'light' | 'dark'; locale?: MarkdownLocale }>(),
  { theme: undefined, locale: 'zh-CN' },
)
const messages = computed(() => markdownMessages[props.locale])
type PreviewStatus = 'loading' | 'timeout' | 'invalidSource' | 'previewFailed' | 'loadFailed'
const previewUrl = computed(() => resolvePreviewUrl(props.url))
const eligible = computed(() => previewUrl.value && canPreviewMermaid(props.source))

const iframeUrl = ref('')
const frame = ref<HTMLIFrameElement | null>(null)
const status = ref<PreviewStatus>()
const accentProbe = ref<HTMLElement | null>(null)
let current:
  | {
      timer: ReturnType<typeof setTimeout>
      channel?: MessageChannel
      accent?: string
    }
  | undefined

function readAccent() {
  if (!accentProbe.value) return
  const color = getComputedStyle(accentProbe.value).color
  if (!/^(?:rgba?|color|(?:ok)?(?:lab|lch))\(/i.test(color) || color === 'rgba(0, 0, 0, 0)') return

  // Resolve CSS Color 4 values to sRGB hex for Mermaid's theme variables.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d')
  if (!context) return
  context.fillStyle = 'transparent'
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const channels = context.getImageData(0, 0, 1, 1).data
  if (channels[3] === 0) return
  return (
    '#' + Array.from(channels.slice(0, 3), (value) => value.toString(16).padStart(2, '0')).join('')
  )
}

function syncAccent() {
  if (!current?.channel) return
  const accent = readAccent()
  if (current.accent === accent) return
  current.accent = accent
  current.channel.port1.postMessage({ type: MERMAID_ACCENT, accent })
}

function close(message?: PreviewStatus) {
  if (current) {
    clearTimeout(current.timer)
    if (current.channel) {
      current.channel.port1.onmessage = null
      current.channel.port1.close()
    }
    current = undefined
  }
  iframeUrl.value = ''
  status.value = message
}

function toggle() {
  if (iframeUrl.value) {
    close()
    return
  }
  if (!eligible.value || !previewUrl.value) return
  status.value = 'loading'
  // Resolve relative paths against this page even when the host uses a <base> element.
  iframeUrl.value = new URL(previewUrl.value, window.location.href).href
  current = {
    timer: setTimeout(() => close('timeout'), MERMAID_TIMEOUT_MS),
  }
}

function sendSource(event: Event) {
  const request = current
  const target = frame.value?.contentWindow
  if (!request || !target || event.currentTarget !== frame.value || request.channel) return

  try {
    const channel = new MessageChannel()
    request.channel = channel
    request.accent = readAccent()
    channel.port1.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (current !== request || !isMermaidPreviewResult(data)) return
      clearTimeout(request.timer)
      channel.port1.onmessage = null
      if (data.type === 'error') {
        close(data.reason === 'invalid-source' ? 'invalidSource' : 'previewFailed')
      } else {
        status.value = undefined
      }
    }
    // The trusted configured page runs with an opaque origin, so use its current window and port.
    target.postMessage(
      {
        type: MERMAID_INIT,
        source: props.source,
        theme: props.theme,
        ...(request.accent && { accent: request.accent }),
      },
      '*',
      [channel.port2],
    )
  } catch {
    current?.channel?.port2.close()
    close('loadFailed')
  }
}

watch([() => props.source, () => props.url], () => close(), { flush: 'sync' })
watch(
  () => props.theme,
  (theme) => current?.channel?.port1.postMessage(theme),
)
onBeforeUnmount(() => close())
</script>

<template>
  <div v-if="eligible" class="ai-chat-mermaid-preview">
    <button
      type="button"
      class="ai-chat-mermaid-preview__button"
      :aria-expanded="Boolean(iframeUrl)"
      @click="toggle"
    >
      {{ iframeUrl ? messages.collapse : messages.preview }}
    </button>
    <span v-if="status" class="ai-chat-mermaid-preview__status" role="status">{{
      messages[status]
    }}</span>
    <div
      v-if="iframeUrl"
      class="ai-chat-mermaid-preview__viewport"
      :aria-busy="Boolean(status)"
      :style="{ colorScheme: theme }"
    >
      <span
        ref="accentProbe"
        class="ai-chat-mermaid-preview__accent"
        aria-hidden="true"
        @transitionend="syncAccent"
      />
      <iframe
        ref="frame"
        class="ai-chat-mermaid-preview__frame"
        :src="iframeUrl"
        :title="messages.previewTitle"
        sandbox="allow-scripts"
        referrerpolicy="no-referrer"
        @load="sendSource"
      />
    </div>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-mermaid-preview {
    min-width: 0;
    max-width: 100%;
    margin: 8px 0;
  }

  .ai-chat-mermaid-preview__button {
    min-height: var(--ai-chat-code-header-height, var(--_ai-chat-code-header-height, 44px));
    padding: 0 12px;
    border: 1px solid
      var(--ai-chat-border-color, var(--_ai-chat-border-color, var(--_ai-chat-standalone-border)));
    border-radius: var(--ai-chat-bubble-radius, var(--_ai-chat-bubble-radius, 12px));
    background: var(
      --ai-chat-system-bubble-bg,
      var(--_ai-chat-system-bubble-bg, var(--_ai-chat-standalone-surface))
    );
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .ai-chat-mermaid-preview__button:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg, var(--_ai-chat-standalone-hover)));
  }

  .ai-chat-mermaid-preview__button:focus-visible {
    outline: 2px solid
      var(--ai-chat-primary, var(--_ai-chat-primary, var(--_ai-chat-standalone-accent)));
    outline-offset: 2px;
  }

  .ai-chat-mermaid-preview__status {
    margin-inline-start: 8px;
    color: var(
      --ai-chat-muted-color,
      var(--_ai-chat-muted-color, var(--_ai-chat-standalone-muted))
    );
  }

  .ai-chat-mermaid-preview__viewport {
    box-sizing: border-box;
    height: 320px;
    margin-top: 8px;
    overflow: hidden;
    border: 1px solid
      var(--ai-chat-border-color, var(--_ai-chat-border-color, var(--_ai-chat-standalone-border)));
    border-radius: var(--ai-chat-bubble-radius, var(--_ai-chat-bubble-radius, 12px));
    background: var(--ai-chat-diagram-bg, var(--_ai-chat-diagram-bg, Canvas));
  }

  .ai-chat-mermaid-preview__accent {
    position: absolute;
    visibility: hidden;
    color: var(
      --ai-chat-diagram-accent,
      var(--ai-chat-primary, var(--_ai-chat-diagram-accent, var(--_ai-chat-primary, transparent)))
    );
    /* Observe computed palette changes without polling or pushing host CSS into the frame. */
    transition: color 1ms step-end;
  }

  .ai-chat-mermaid-preview__frame {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
  }

  .ai-chat-mermaid-preview__viewport[aria-busy='true'] .ai-chat-mermaid-preview__frame {
    visibility: hidden;
  }
}
</style>
