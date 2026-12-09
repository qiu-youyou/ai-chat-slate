<script setup lang="ts">
import { computed, inject } from 'vue'
import { attachmentKey, attachmentLayoutKey } from './attachmentContext'

const data = inject(attachmentKey)!
const layout = inject(attachmentLayoutKey)
const thumbnail = computed(() => layout?.value === 'grid' && data.value.type === 'image')
</script>

<template>
  <slot :data="data">
    <img v-if="thumbnail" class="ai-chat-attachment__image" :src="data.url" :alt="data.name" />
    <svg
      v-else
      class="ai-chat-attachment__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.65"
      aria-hidden="true"
    >
      <path d="M6 4h8l4 4v12H6zm7 0v5h5M9 13h6m-6 3h6" />
    </svg>
  </slot>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-attachment__image {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: 4px;
  }
  .ai-chat-attachment__icon {
    width: 18px;
    height: 18px;
    flex: none;
  }
}
</style>
