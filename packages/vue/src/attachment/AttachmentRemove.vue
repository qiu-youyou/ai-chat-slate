<script setup lang="ts">
import { computed } from 'vue'
import { useAiChatI18n } from '../i18n/index'

const props = defineProps<{ label?: string }>()
const { t } = useAiChatI18n()
const buttonLabel = computed(() => props.label ?? t('attachment.remove'))
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <button
    type="button"
    class="ai-chat-attachment__remove"
    :aria-label="buttonLabel"
    :title="buttonLabel"
    @click="emit('remove')"
  >
    <slot>×</slot>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-attachment__remove {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    flex: none;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .ai-chat-attachment__remove:hover {
    background: var(--ai-chat-hover-bg, var(--_ai-chat-hover-bg));
  }
}
</style>
