<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Attachment as AttachmentData } from '@ai-chat/core'
import Attachment from '../attachment/Attachment.vue'
import Attachments from '../attachment/Attachments.vue'
import ImageLightbox from '../preview/ImageLightbox.vue'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{
  attachments?: AttachmentData[]
  layout?: 'inline' | 'grid' | 'list'
  clickable?: boolean
}>()

const { t } = useAiChatI18n()
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const imageList = computed(() =>
  (props.attachments ?? [])
    .filter((a) => a.type === 'image')
    .map((a) => ({ src: a.url, alt: a.name })),
)

function openLightbox(attachment: AttachmentData) {
  const idx = imageList.value.findIndex((item) => item.src === attachment.url)
  lightboxIndex.value = idx < 0 ? 0 : idx
  lightboxOpen.value = true
}
</script>

<template>
  <Attachments v-if="attachments?.length" class="ai-chat-message-attachments" :layout="layout">
    <template v-for="(attachment, index) in attachments" :key="index">
      <slot :attachment="attachment" :index="index">
        <template v-if="clickable && attachment.type === 'image'">
          <button
            type="button"
            class="ai-chat-message-attachments__thumb-btn"
            :aria-label="t('attachment.viewImage', { name: attachment.name })"
            @click="openLightbox(attachment)"
          >
            <Attachment :data="attachment" />
          </button>
        </template>
        <Attachment v-else :data="attachment" />
      </slot>
    </template>
  </Attachments>
  <ImageLightbox
    v-if="clickable && imageList.length"
    v-model:open="lightboxOpen"
    :images="imageList"
    :initial-index="lightboxIndex"
  />
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message-attachments {
    margin: 0 0 6px;
  }
  .ai-chat-message-attachments__thumb-btn {
    display: inline-flex;
    max-width: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: zoom-in;
  }
  .ai-chat-message-attachments__thumb-btn:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: 2px;
    border-radius: 8px;
  }
}
</style>
