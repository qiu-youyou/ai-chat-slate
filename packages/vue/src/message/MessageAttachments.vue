<script setup lang="ts">
import type { Attachment as AttachmentData } from '@aichatslate/core'
import Attachment from '../attachment/Attachment.vue'
import Attachments from '../attachment/Attachments.vue'

defineProps<{ attachments?: AttachmentData[]; layout?: 'inline' | 'grid' | 'list' }>()
</script>

<template>
  <Attachments v-if="attachments?.length" class="ai-message-attachments" :layout="layout">
    <template v-for="(attachment, index) in attachments" :key="index">
      <slot :attachment="attachment" :index="index"><Attachment :data="attachment" /></slot>
    </template>
  </Attachments>
</template>

<style scoped>
.ai-message-attachments {
  margin: 0 0 6px;
}
</style>
