<script setup lang="ts">
import { inject, provide, ref, toRef } from 'vue'
import type { Attachment } from '@aichatslate/core'
import { attachmentKey, attachmentLayoutKey } from './attachmentContext'
import AttachmentPreview from './AttachmentPreview.vue'
import AttachmentInfo from './AttachmentInfo.vue'

defineOptions({ name: 'ChatAttachment' })
const props = defineProps<{ data: Attachment }>()
provide(attachmentKey, toRef(props, 'data'))
const layout = inject(attachmentLayoutKey, ref('inline'))
</script>

<template>
  <div class="ai-attachment" :class="'ai-attachment--' + layout">
    <slot :data="data"><AttachmentPreview /><AttachmentInfo /></slot>
  </div>
</template>

<style scoped>
.ai-attachment {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  padding: 3px 8px;
  border: 1px solid var(--ai-chat-border-color, #e5e7eb);
  border-radius: 8px;
  color: var(--ai-chat-attachment-color, #43358f);
  background: var(--ai-chat-attachment-bg, #f5f7fb);
  font-size: 12px;
}
.ai-attachment--grid {
  flex-direction: column;
  align-items: stretch;
}
</style>
