<script setup lang="ts">
import { provide } from 'vue'
import { scrollAnchorKey, useScrollAnchor } from './useScrollAnchor'

defineOptions({ name: 'ChatConversation' })
const props = withDefaults(defineProps<{ autoScroll?: boolean }>(), { autoScroll: true })
const { scrollToTop, scrollToBottom, ...anchor } = useScrollAnchor(() => props.autoScroll)
provide(scrollAnchorKey, { scrollToTop, scrollToBottom, ...anchor })
defineExpose({ scrollToTop, scrollToBottom })
</script>

<template>
  <div class="ai-conversation">
    <slot />
  </div>
</template>

<style scoped>
.ai-conversation {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
</style>
