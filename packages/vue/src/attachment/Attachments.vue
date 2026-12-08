<script setup lang="ts">
import { provide, toRef } from 'vue'
import { attachmentLayoutKey } from './attachmentContext'
defineOptions({ name: 'ChatAttachments' })
const props = withDefaults(defineProps<{ layout?: 'inline' | 'grid' | 'list' }>(), {
  layout: 'inline',
})
provide(attachmentLayoutKey, toRef(props, 'layout'))
</script>

<template>
  <div class="ai-attachments" :class="'ai-attachments--' + layout"><slot /></div>
</template>

<style scoped>
.ai-attachments {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}
.ai-attachments--inline {
  flex-wrap: wrap;
}
.ai-attachments--grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 110px), 1fr));
}
.ai-attachments--list {
  flex-direction: column;
  align-items: stretch;
}
</style>
