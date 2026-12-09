<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted, ref, shallowReactive, watch } from 'vue'
import type { Attachment as AttachmentData } from '@ai-chat/core'
import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from '../attachment'
import { promptInputFilesKey } from './promptInputFiles'

const { files, disabled, removeFile } = inject(promptInputFilesKey)!
const images = shallowReactive(new Map<string, { file: File; url: string }>())
const failedImages = shallowReactive(new Set<string>())
const selected = ref<string>()
const dialog = ref<HTMLDialogElement | null>(null)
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
    <Attachments aria-label="待发送附件" role="list">
      <Attachment
        v-for="{ id, file } in files"
        :key="id"
        :data="attachmentData(id, file)"
        role="listitem"
      >
        <button
          v-if="images.has(id) && !failedImages.has(id)"
          type="button"
          class="ai-chat-prompt-attachments__thumbnail"
          :aria-label="'查看大图：' + file.name"
          @click="preview(id, $event)"
        >
          <img :src="images.get(id)?.url" :alt="file.name" @error="failedImages.add(id)" />
        </button>
        <template v-else><AttachmentPreview /><AttachmentInfo /></template>
        <AttachmentRemove
          :label="'移除 ' + file.name"
          :disabled="disabled"
          @remove="removeFile(id)"
        />
      </Attachment>
    </Attachments>
    <dialog
      ref="dialog"
      class="ai-chat-prompt-attachments__dialog"
      aria-label="图片预览"
      @close="onClose"
    >
      <button
        type="button"
        class="ai-chat-prompt-attachments__close"
        aria-label="关闭图片预览"
        autofocus
        @click="closeImage"
      >
        ×
      </button>
      <img
        v-if="selected"
        :src="images.get(selected)?.url"
        :alt="images.get(selected)?.file.name"
      />
    </dialog>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-attachments {
    max-height: 168px;
    overflow: auto;
    overscroll-behavior: contain;
  }
  .ai-chat-prompt-attachments__thumbnail {
    display: block;
    width: 68px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: transparent;
    cursor: zoom-in;
  }
  .ai-chat-prompt-attachments__thumbnail > img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .ai-chat-prompt-attachments__dialog {
    box-sizing: border-box;
    max-width: calc(100vw - 24px);
    max-height: calc(100dvh - 24px);
    padding: 8px;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    border-radius: var(--ai-chat-input-radius, var(--_ai-chat-input-radius));
    color: var(--ai-chat-text-color, var(--_ai-chat-text-color));
    background: var(--ai-chat-input-bg, var(--_ai-chat-input-bg));
  }
  .ai-chat-prompt-attachments__dialog > img {
    display: block;
    max-width: 100%;
    max-height: calc(100dvh - 90px);
    object-fit: contain;
  }
  .ai-chat-prompt-attachments__close {
    display: block;
    width: 44px;
    height: 44px;
    margin-inline-start: auto;
    border: 0;
    border-radius: 6px;
    color: inherit;
    background: transparent;
    cursor: pointer;
  }
  .ai-chat-prompt-attachments__close:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
}
</style>
