<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { useAiChatI18n } from '../i18n/index'
import { scrollAnchorKey } from './useScrollAnchor'

const props = withDefaults(defineProps<{ label?: string; unbounded?: boolean; log?: boolean }>(), {
  label: undefined,
  log: true,
})
const { t } = useAiChatI18n()
const logLabel = computed(() => props.label ?? t('conversation.content'))
const anchor = inject(scrollAnchorKey, null)
const viewport = anchor?.viewport ?? ref(null)

function setContent(node: unknown) {
  if (anchor) anchor.content.value = node as HTMLElement | null
}

function focus() {
  viewport.value?.focus()
}
defineExpose({ focus })
</script>

<template>
  <div
    ref="viewport"
    class="ai-chat-conversation__viewport"
    :tabindex="log ? 0 : undefined"
    :role="log ? 'region' : undefined"
    :aria-label="log ? logLabel : undefined"
  >
    <div
      :ref="setContent"
      class="ai-chat-conversation__content"
      :class="{ 'ai-chat-conversation__content--unbounded': unbounded }"
    >
      <slot name="header" />
      <div v-if="log" class="ai-chat-conversation__log" role="log" :aria-label="logLabel">
        <slot />
      </div>
      <slot v-else />
    </div>
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-conversation__viewport {
    flex: 1;
    min-width: 0;
    min-height: 0;
    overflow: auto;
    overscroll-behavior-y: contain;
    scrollbar-gutter: var(--ai-chat-conversation-gutter, var(--_ai-chat-conversation-gutter));
    scrollbar-width: thin;
  }
  .ai-chat-conversation__viewport:focus-visible {
    outline: 2px solid var(--ai-chat-primary, var(--_ai-chat-primary));
    outline-offset: -2px;
  }
  .ai-chat-conversation__content {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    width: min(
      calc(
        100% -
          var(
            --ai-chat-conversation-inset,
            var(--_ai-chat-responsive-inset, var(--_ai-chat-conversation-inset))
          )
      ),
      var(
        --ai-chat-content-width,
        var(--_ai-chat-responsive-content-width, var(--_ai-chat-content-width))
      )
    );
    margin: 0 auto;
    padding-block: var(
      --ai-chat-conversation-padding-block,
      var(--_ai-chat-conversation-padding-block)
    );
  }
  .ai-chat-conversation__content--unbounded {
    width: 100%;
  }
  .ai-chat-conversation__log {
    display: grid;
    flex: 1;
    align-content: start;
    min-width: 0;
  }
  .ai-chat-conversation__log:has(> .ai-chat-conversation__empty) {
    align-content: stretch;
  }
  /* --ai-chat-breakpoint-xl */
  @container ai-chat (min-width: 1280px) {
    .ai-chat-conversation__content {
      --_ai-chat-responsive-content-width: 1024px;
    }
  }
  @supports not (container-type: inline-size) {
    @media (min-width: 1280px) {
      .ai-chat-conversation__content {
        --_ai-chat-responsive-content-width: 1024px;
      }
    }
  }
}
</style>
