<script setup lang="ts">
import { inject } from 'vue'
import { attachmentKey, attachmentLayoutKey } from './attachmentContext'
const data = inject(attachmentKey)!
const layout = inject(attachmentLayoutKey)
</script>

<template>
  <div class="ai-attachment__info">
    <span class="ai-attachment__name" :title="data.name">{{ data.name }}</span>
    <small v-if="layout === 'list'"
      >{{ data.mimeType
      }}<template v-if="data.size !== undefined"> · {{ data.size }} B</template></small
    >
  </div>
</template>

<style scoped>
.ai-attachment__info {
  display: grid;
  min-width: 0;
}
.ai-attachment__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ai-attachment__info small {
  color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  overflow-wrap: anywhere;
}
</style>
