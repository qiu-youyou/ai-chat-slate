<script setup lang="ts">
import { computed, inject } from 'vue'
import { useAiChatI18n } from '../i18n/index'
import { scrollAnchorKey } from './useScrollAnchor'
const props = defineProps<{ label?: string }>()
const { t } = useAiChatI18n()
const buttonLabel = computed(() => props.label ?? t('conversation.scrollToLatest'))
const anchor = inject(scrollAnchorKey, null)

function returnToBottom() {
  anchor?.scrollToBottom()
  anchor?.viewport.value?.focus()
}
</script>

<template>
  <button
    v-if="anchor && !anchor.atBottom.value"
    type="button"
    class="ai-chat-conversation__scroll"
    :aria-label="buttonLabel"
    :title="buttonLabel"
    @click="returnToBottom"
  >
    <slot>↓</slot>
  </button>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-conversation__scroll {
    position: absolute;
    bottom: 8px;
    left: 50%;
    translate: -50% 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--ai-chat-border-color, var(--_ai-chat-border-color));
    color: var(--ai-chat-primary, var(--_ai-chat-primary));
    background: var(
      --ai-chat-conversation-scroll-bg,
      var(--ai-chat-input-bg, var(--_ai-chat-conversation-scroll-bg))
    );
    cursor: pointer;
  }
}
</style>
