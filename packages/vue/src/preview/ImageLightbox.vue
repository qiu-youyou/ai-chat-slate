<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useAiChatI18n } from '../i18n/index'

defineOptions({ name: 'ChatImageLightbox' })

const props = defineProps<{
  images: { src: string; alt: string }[]
  initialIndex?: number
}>()

const open = defineModel<boolean>({ default: false })
const { t } = useAiChatI18n()

const dialog = ref<HTMLDialogElement | null>(null)
const currentIndex = ref(props.initialIndex ?? 0)
const failed = ref(false)
let trigger: HTMLElement | null = null

watch(
  () => props.initialIndex,
  (value) => {
    currentIndex.value = value ?? 0
  },
)

watch(
  () => props.images,
  () => {
    failed.value = false
    if (currentIndex.value >= props.images.length) currentIndex.value = 0
  },
)

watch(currentIndex, () => {
  failed.value = false
})

watch(open, async (value) => {
  if (value) {
    trigger = (document.activeElement as HTMLElement) ?? null
    failed.value = false
    await nextTick()
    dialog.value?.showModal()
  } else {
    dialog.value?.close()
  }
})

function move(offset: number) {
  if (props.images.length < 2) return
  currentIndex.value = (currentIndex.value + offset + props.images.length) % props.images.length
}

function onKeydown(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    move(1)
  }
}

function close() {
  dialog.value?.close()
}

function onClose() {
  open.value = false
  if (trigger?.isConnected) trigger.focus()
  trigger = null
}

onBeforeUnmount(() => {
  trigger = null
})
</script>

<template>
  <dialog
    v-if="images.length"
    ref="dialog"
    class="ai-chat-image-lightbox"
    :aria-label="t('preview.imageAriaLabel')"
    @close="onClose"
    @keydown="onKeydown"
  >
    <button
      type="button"
      class="ai-chat-image-lightbox__close"
      :aria-label="t('preview.closeAriaLabel')"
      autofocus
      @click="close"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="m4 4 8 8m0-8-8 8" />
      </svg>
    </button>
    <div class="ai-chat-image-lightbox__stage">
      <button
        v-if="images.length > 1"
        type="button"
        class="ai-chat-image-lightbox__nav"
        :aria-label="t('preview.prevAriaLabel')"
        @click="move(-1)"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m10 3-5 5 5 5" />
        </svg>
      </button>
      <template v-if="images[currentIndex]">
        <img
          v-if="!failed"
          class="ai-chat-image-lightbox__image"
          :src="images[currentIndex].src"
          :alt="images[currentIndex].alt"
          @error="failed = true"
        />
        <span v-else class="ai-chat-image-lightbox__fallback" role="alert">
          {{ images[currentIndex].alt || t('preview.fallbackAlt') }}
        </span>
      </template>
      <button
        v-if="images.length > 1"
        type="button"
        class="ai-chat-image-lightbox__nav"
        :aria-label="t('preview.nextAriaLabel')"
        @click="move(1)"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
    </div>
    <div v-if="images.length > 1" class="ai-chat-image-lightbox__counter" aria-live="polite">
      {{ currentIndex + 1 }} / {{ images.length }}
    </div>
  </dialog>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-image-lightbox {
    box-sizing: border-box;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: auto;
    max-width: calc(100vw - 32px);
    max-height: calc(100dvh - 32px);
    padding: 12px;
    border: 0;
    background: transparent;
    overflow: visible;
  }
  .ai-chat-image-lightbox[open] {
    display: flex;
  }
  .ai-chat-image-lightbox::backdrop {
    background: rgba(0, 0, 0, 0.75);
  }
  .ai-chat-image-lightbox__stage {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 0;
  }
  .ai-chat-image-lightbox__image {
    display: block;
    max-width: calc(100vw - 96px);
    max-height: calc(100dvh - 96px);
    object-fit: contain;
    border-radius: 4px;
  }
  .ai-chat-image-lightbox__fallback {
    max-width: min(420px, calc(100vw - 96px));
    padding: 12px 16px;
    border-radius: 8px;
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    background: var(--ai-chat-bg, var(--_ai-chat-bg));
    font-size: 14px;
    text-align: center;
    word-break: break-all;
  }
  .ai-chat-image-lightbox__close,
  .ai-chat-image-lightbox__nav {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    padding: 0;
    border: 0;
    border-radius: 6px;
    color: #fff;
    background: rgba(0, 0, 0, 0.45);
    cursor: pointer;
  }
  .ai-chat-image-lightbox__close {
    position: absolute;
    inset-block-start: max(12px, env(safe-area-inset-top));
    inset-inline-end: max(12px, env(safe-area-inset-right));
  }
  .ai-chat-image-lightbox__close > svg,
  .ai-chat-image-lightbox__nav > svg {
    width: 18px;
    height: 18px;
  }
  .ai-chat-image-lightbox__close:hover,
  .ai-chat-image-lightbox__nav:hover {
    background: rgba(0, 0, 0, 0.7);
  }
  .ai-chat-image-lightbox__close:focus-visible,
  .ai-chat-image-lightbox__nav:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: 1px;
  }
  .ai-chat-image-lightbox__counter {
    color: rgba(255, 255, 255, 0.85);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
}
</style>
