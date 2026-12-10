<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowReactive, watch } from 'vue'
import type { Attachment as AttachmentData } from '@ai-chat/core'
import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from '../attachment'
import { promptInputFilesKey } from './promptInputFiles'
import { useAiChatI18n } from '../i18n/index'

const { files, disabled, removeFile } = inject(promptInputFilesKey)!
const { t } = useAiChatI18n()
const images = shallowReactive(new Map<string, { file: File; url: string }>())
const failedImages = shallowReactive(new Set<string>())
const selected = ref<string>()
const dialog = ref<HTMLDialogElement | null>(null)
const previewIds = computed(() =>
  files.value
    .map(({ id }) => id)
    .filter((id) => images.has(id) && (!failedImages.has(id) || id === selected.value)),
)
const currentImage = computed(() => (selected.value ? images.get(selected.value) : undefined))
const currentIndex = computed(() => previewIds.value.findIndex((id) => id === selected.value))
let trigger: HTMLElement | undefined

function closeImage() {
  dialog.value?.close()
}

function releaseImage(id: string, url: string) {
  if (selected.value === id) closeImage()
  URL.revokeObjectURL(url)
  images.delete(id)
  failedImages.delete(id)
}

function updateImages() {
  if (typeof URL.createObjectURL !== 'function') return
  const currentFiles = new Map(files.value.map(({ id, file }) => [id, file]))
  for (const [id, image] of images) {
    if (currentFiles.get(id) !== image.file) releaseImage(id, image.url)
  }
  for (const { id, file } of files.value) {
    if (file.type.startsWith('image/') && !images.has(id)) {
      images.set(id, { file, url: URL.createObjectURL(file) })
    }
  }
}

onMounted(updateImages)
watch(() => files.value.map(({ id, file }) => [id, file]), updateImages, { flush: 'post' })
onBeforeUnmount(() => {
  for (const [id, image] of images) releaseImage(id, image.url)
})

function preview(id: string, event: MouseEvent) {
  if (!dialog.value || dialog.value.open) return
  selected.value = id
  trigger = event.currentTarget as HTMLElement
  dialog.value.showModal()
}

function onClose() {
  selected.value = undefined
  if (trigger?.isConnected) trigger.focus()
  trigger = undefined
}

function moveImage(offset: number) {
  const ids = previewIds.value
  if (ids.length < 2 || currentIndex.value < 0) return
  selected.value = ids[(currentIndex.value + offset + ids.length) % ids.length]
}

function onPreviewKey(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey || previewIds.value.length < 2) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  moveImage(event.key === 'ArrowRight' ? 1 : -1)
}

function attachmentData(id: string, file: File): AttachmentData {
  return {
    type: file.type.startsWith('image/') ? 'image' : 'file',
    url: images.get(id)?.url ?? '',
    name: file.name,
    mimeType: file.type,
    size: file.size,
  }
}
</script>

<template>
  <div v-if="files.length" class="ai-chat-prompt-attachments">
    <Attachments
      class="ai-chat-prompt-attachments__list"
      :aria-label="t('promptInput.attachmentsAriaLabel')"
      role="list"
    >
      <Attachment
        v-for="{ id, file } in files"
        :key="id"
        :data="attachmentData(id, file)"
        class="ai-chat-prompt-attachments__item"
        :class="{
          'ai-chat-prompt-attachments__item--image': images.has(id) && !failedImages.has(id),
        }"
        role="listitem"
      >
        <button
          v-if="images.has(id) && !failedImages.has(id)"
          type="button"
          class="ai-chat-prompt-attachments__thumbnail"
          :aria-label="t('attachment.viewImage', { name: file.name })"
          @click="preview(id, $event)"
        >
          <img :src="images.get(id)?.url" :alt="file.name" @error="failedImages.add(id)" />
        </button>
        <template v-else><AttachmentPreview /><AttachmentInfo /></template>
        <AttachmentRemove
          :label="t('attachment.removeNamed', { name: file.name })"
          class="ai-chat-prompt-attachments__remove"
          :disabled="disabled"
          @remove="removeFile(id)"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="m5 5 6 6m0-6-6 6" />
          </svg>
        </AttachmentRemove>
      </Attachment>
    </Attachments>
    <dialog
      ref="dialog"
      class="ai-chat-prompt-attachments__dialog"
      :aria-label="t('preview.imageAriaLabel')"
      @close="onClose"
      @keydown="onPreviewKey"
    >
      <header class="ai-chat-prompt-attachments__preview-header">
        <div class="ai-chat-prompt-attachments__preview-meta" aria-live="polite">
          <span class="ai-chat-prompt-attachments__preview-name" :title="currentImage?.file.name">{{
            currentImage?.file.name
          }}</span>
          <span v-if="previewIds.length > 1" class="ai-chat-prompt-attachments__counter"
            >{{ currentIndex + 1 }} / {{ previewIds.length }}</span
          >
        </div>
        <button
          type="button"
          class="ai-chat-prompt-attachments__preview-control"
          :aria-label="t('preview.closeAriaLabel')"
          autofocus
          @click="closeImage"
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
      </header>
      <div
        class="ai-chat-prompt-attachments__stage"
        :class="{ 'ai-chat-prompt-attachments__stage--multiple': previewIds.length > 1 }"
      >
        <button
          v-if="previewIds.length > 1"
          type="button"
          class="ai-chat-prompt-attachments__preview-control"
          :aria-label="t('preview.prevAriaLabel')"
          @click="moveImage(-1)"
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
        <img
          v-if="currentImage"
          :src="currentImage.url"
          :alt="currentImage.file.name"
          class="ai-chat-prompt-attachments__large-image"
        />
        <button
          v-if="previewIds.length > 1"
          type="button"
          class="ai-chat-prompt-attachments__preview-control"
          :aria-label="t('preview.nextAriaLabel')"
          @click="moveImage(1)"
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
    </dialog>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-attachments .ai-chat-prompt-attachments__list {
    flex-wrap: nowrap;
    align-items: center;
    gap: 6px;
    padding: 2px;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
  }
  .ai-chat-prompt-attachments .ai-chat-prompt-attachments__item {
    flex: none;
    box-sizing: border-box;
    max-width: min(100%, 240px);
    height: 32px;
    gap: 5px;
    padding: 0 3px 0 8px;
  }
  .ai-chat-prompt-attachments .ai-chat-prompt-attachments__item--image {
    position: relative;
    display: block;
    width: 52px;
    height: 52px;
    max-width: none;
    padding: 0;
  }
  .ai-chat-prompt-attachments__thumbnail {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: transparent;
    cursor: zoom-in;
  }
  .ai-chat-prompt-attachments__thumbnail > img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }
  .ai-chat-prompt-attachments .ai-chat-prompt-attachments__remove {
    width: 24px;
    height: 24px;
    padding: 0;
    border-radius: 5px;
  }
  .ai-chat-prompt-attachments__item--image > .ai-chat-prompt-attachments__remove {
    position: absolute;
    inset-block-start: 2px;
    inset-inline-end: 2px;
    background: var(--ai-chat-input-bg, var(--_ai-chat-input-bg));
    box-shadow: var(--ai-chat-input-shadow, var(--_ai-chat-input-shadow));
  }
  .ai-chat-prompt-attachments__remove > svg {
    width: 14px;
    height: 14px;
  }
  .ai-chat-prompt-attachments__dialog {
    box-sizing: border-box;
    width: min(860px, calc(100vw - 24px));
    max-width: none;
    max-height: calc(100dvh - 24px);
    padding: 8px 10px 10px;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: var(--ai-chat-input-radius, var(--_ai-chat-input-radius));
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    background: var(--ai-chat-input-bg, var(--_ai-chat-input-bg));
  }
  .ai-chat-prompt-attachments__dialog::backdrop {
    backdrop-filter: blur(3px);
  }
  .ai-chat-prompt-attachments__preview-header,
  .ai-chat-prompt-attachments__preview-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ai-chat-prompt-attachments__preview-header {
    justify-content: space-between;
    padding-bottom: 6px;
  }
  .ai-chat-prompt-attachments__preview-name {
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ai-chat-prompt-attachments__counter {
    flex: none;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .ai-chat-prompt-attachments__stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
    justify-items: center;
    gap: 6px;
    height: min(66dvh, 560px);
  }
  .ai-chat-prompt-attachments__stage--multiple {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .ai-chat-prompt-attachments__large-image {
    display: block;
    min-width: 0;
    max-width: 100%;
    max-height: min(66dvh, 560px);
    object-fit: contain;
  }
  .ai-chat-prompt-attachments__preview-control {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    padding: 0;
    border: 0;
    border-radius: 6px;
    color: inherit;
    background: transparent;
    cursor: pointer;
  }
  .ai-chat-prompt-attachments__preview-control > svg {
    width: 16px;
    height: 16px;
  }
  .ai-chat-prompt-attachments__preview-control:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
  .ai-chat-prompt-attachments__preview-control:focus-visible,
  .ai-chat-prompt-attachments__thumbnail:focus-visible,
  .ai-chat-prompt-attachments__remove:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: -2px;
  }
  .ai-chat-prompt-attachments__remove:disabled {
    cursor: default;
    opacity: 0.6;
  }
}
</style>
