<script setup lang="ts">
import { inject } from 'vue'
import { attachmentKey, attachmentLayoutKey } from './attachmentContext'
const data = inject(attachmentKey)!
const layout = inject(attachmentLayoutKey)
</script>

<template>
  <div class="ai-chat-attachment__info">
    <span class="ai-chat-attachment__name" :title="data.name">{{ data.name }}</span>
    <small v-if="layout === 'list'"
      >{{ data.mimeType
      }}<template v-if="data.size !== undefined"> · {{ data.size }} B</template></small
    >
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-attachment__info {
    display: grid;
    min-width: 0;
  }
  .ai-chat-attachment__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ai-chat-attachment__info small {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    overflow-wrap: anywhere;
  }
}
</style>
