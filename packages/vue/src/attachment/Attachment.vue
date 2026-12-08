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
  border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
  border-radius: 8px;
  color: var(--ai-chat-attachment-color, var(--_ai-chat-attachment-color));
  background: var(--ai-chat-attachment-bg, var(--_ai-chat-attachment-bg));
  font-size: 12px;
}
.ai-attachment--grid {
  flex-direction: column;
  align-items: stretch;
}
</style>
