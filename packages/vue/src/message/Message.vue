<script setup lang="ts">
import { computed, inject, provide, ref, toRef } from 'vue'
import { conversationSizeKey } from '../theme/breakpoints'
import { messageRoleKey } from './messageRole'
import MessageAction from './MessageAction.vue'
import MessageActions from './MessageActions.vue'
import MessageAvatar from './MessageAvatar.vue'
import { useAiChatI18n } from '../i18n/index'
import type { MessageRole } from '@ai-chat/core'

defineOptions({ name: 'ChatMessage' })
const props = withDefaults(
  defineProps<{
    from: MessageRole
    showActions?: boolean
    copyDisabled?: boolean
    actionsMode?: 'hover' | 'always'
  }>(),
  { showActions: true, actionsMode: 'hover' },
)
const { t } = useAiChatI18n()
const ratings = [
  { value: 'like', label: t('message.thumbUp') },
  { value: 'dislike', label: t('message.thumbDown') },
] as const
const feedback = defineModel<'like' | 'dislike' | null>('feedback')
const emit = defineEmits<{ copy: [event: MouseEvent]; like: []; dislike: [] }>()
const body = ref<HTMLElement | null>(null)
const copyStatus = ref('')
const isHovered = ref(false)

async function copy(event: MouseEvent) {
  emit('copy', event)
  if (event.defaultPrevented) return
  const text = body.value?.innerText
  if (!text?.trim()) return
  try {
    await navigator.clipboard.writeText(text)
    copyStatus.value = t('message.copied')
    setTimeout(() => {
      copyStatus.value = ''
    }, 2000)
  } catch {
    copyStatus.value = t('message.copyFailed')
    setTimeout(() => {
      copyStatus.value = ''
    }, 2000)
  }
}

function rate(value: 'like' | 'dislike') {
  feedback.value = feedback.value === value ? null : value
  if (value === 'like') emit('like')
  else emit('dislike')
}
provide(messageRoleKey, toRef(props, 'from'))
const size = inject(conversationSizeKey, null)
const layout = computed(() => {
  if (!size?.value || props.from !== 'assistant') return
  return size.value === 'compact' || size.value === 'sm' ? 'stacked' : 'inline'
})
</script>

<template>
  <article
    class="ai-chat-message"
    :class="`ai-chat-message--${from}`"
    :data-layout="layout"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <div class="ai-chat-message__avatar">
      <slot name="avatar"><MessageAvatar :role="from" /></slot>
    </div>
    <div class="ai-chat-message__main">
      <div v-if="$slots.header" class="ai-chat-message__header"><slot name="header" /></div>
      <div ref="body" class="ai-chat-message__body"><slot /></div>
      <slot v-if="$slots.actions" name="actions" />
      <MessageActions
        v-else-if="from === 'assistant' && showActions"
        :class="{ 'ai-chat-message-actions--hidden': actionsMode === 'hover' && !isHovered }"
      >
        <MessageAction :label="t('message.copy')" :disabled="copyDisabled" @click="copy"
          ><svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 5a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1" /></svg
        ></MessageAction>
        <MessageAction
          v-for="{ value, label } in ratings"
          :key="value"
          :label="label"
          :pressed="feedback === value"
          @click="rate(value)"
        >
          <svg
            :class="{ 'ai-chat-message__dislike': value === 'dislike' }"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.65"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M8 10v10H4V10h4Zm0 0 4-6c2 0 2.5 2 2 4l-.5 2H19a1.5 1.5 0 0 1 1.5 2l-1.6 6a2.5 2.5 0 0 1-2.4 2H8"
            />
          </svg>
        </MessageAction>
        <span class="ai-chat-message__copy-status" role="status">{{ copyStatus }}</span>
      </MessageActions>
    </div>
  </article>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message {
    --_ai-chat-responsive-avatar-size: var(
      --ai-chat-message-avatar-size,
      var(--_ai-chat-message-avatar-size)
    );
    display: grid;
    align-items: start;
    gap: var(--_ai-chat-responsive-message-gap, var(--ai-chat-gap, var(--_ai-chat-gap)));
    grid-template-columns:
      var(--_ai-chat-responsive-avatar-size)
      minmax(0, 1fr);
  }
  .ai-chat-message--user {
    grid-template-columns: minmax(0, 1fr) var(--_ai-chat-responsive-avatar-size);
    justify-self: end;
    max-width: min(100%, var(--ai-chat-user-message-width, var(--_ai-chat-user-message-width)));
  }
  .ai-chat-message--user .ai-chat-message__avatar {
    grid-area: 1 / 2;
  }
  .ai-chat-message--user .ai-chat-message__main {
    grid-area: 1 / 1;
  }
  .ai-chat-message--user .ai-chat-message__header {
    justify-content: flex-end;
  }
  .ai-chat-message__avatar {
    display: grid;
    place-items: center;
    height: var(--_ai-chat-responsive-avatar-size);
    border-radius: 50%;
    color: var(--ai-chat-avatar-text-color, var(--_ai-chat-avatar-text-color));
    background: var(--ai-chat-avatar-bg, var(--_ai-chat-avatar-bg));
    font-size: 12px;
    font-weight: 750;
  }
  .ai-chat-message__main,
  .ai-chat-message__body {
    min-width: 0;
  }
  .ai-chat-message__header {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--_ai-chat-responsive-avatar-size);
    font-size: 14px;
    font-weight: 730;
  }
  .ai-chat-message__header :slotted(time) {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    font-size: 11px;
    font-weight: 400;
  }
  .ai-chat-message__dislike {
    transform: rotate(180deg);
  }
  .ai-chat-message__copy-status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .ai-chat-message--assistant .ai-chat-message__body :deep(.ai-chat-message-content) {
    margin-top: 4px;
  }
  .ai-chat-message--user .ai-chat-message__body :deep(.ai-chat-message-attachments) {
    justify-content: flex-end;
  }
  .ai-chat-message--assistant .ai-chat-message__main {
    display: var(--_ai-chat-assistant-main-display, block);
  }
  .ai-chat-message--assistant .ai-chat-message__body,
  .ai-chat-message--assistant .ai-chat-message__main > :deep(.ai-chat-message-actions) {
    grid-column: var(--_ai-chat-assistant-body-column, auto);
  }
  .ai-chat-message--assistant .ai-chat-message__header {
    grid-area: var(--_ai-chat-assistant-header-area, auto);
  }
  .ai-chat-message-actions--hidden {
    visibility: hidden;
  }
  .ai-chat-message--assistant[data-layout='stacked'] {
    --_ai-chat-assistant-main-display: contents;
    --_ai-chat-assistant-body-column: 1 / -1;
    --_ai-chat-assistant-header-area: 1 / 2;
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat (max-width: 640px) {
    .ai-chat-message--assistant:not([data-layout]) {
      --_ai-chat-assistant-main-display: contents;
      --_ai-chat-assistant-body-column: 1 / -1;
      --_ai-chat-assistant-header-area: 1 / 2;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 640px) {
      .ai-chat-message--assistant:not([data-layout]) {
        --_ai-chat-assistant-main-display: contents;
        --_ai-chat-assistant-body-column: 1 / -1;
        --_ai-chat-assistant-header-area: 1 / 2;
      }
    }
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat (min-width: 640px) {
    .ai-chat-message {
      --_ai-chat-responsive-message-gap: var(--ai-chat-gap, calc(var(--_ai-chat-gap) + 4px));
    }
  }
  @supports not (container-type: inline-size) {
    @media (min-width: 640px) {
      .ai-chat-message {
        --_ai-chat-responsive-message-gap: var(--ai-chat-gap, calc(var(--_ai-chat-gap) + 4px));
      }
    }
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat (max-width: 480px) {
    .ai-chat-message {
      --_ai-chat-responsive-avatar-size: min(
        28px,
        var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size))
      );
      gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-message {
        --_ai-chat-responsive-avatar-size: min(
          28px,
          var(--ai-chat-message-avatar-size, var(--_ai-chat-message-avatar-size))
        );
        gap: min(8px, var(--ai-chat-gap, var(--_ai-chat-gap)));
      }
    }
  }
}
</style>
