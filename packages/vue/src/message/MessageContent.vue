<script setup lang="ts">
import { computed, inject } from 'vue'
import { messageRoleKey } from './messageRole'
import type { MessageRole } from '@ai-chat/core'
const props = defineProps<{ from?: MessageRole; thinking?: string }>()
const parentRole = inject(messageRoleKey)
const role = computed(() => props.from ?? parentRole?.value)
</script>

<template>
  <div class="ai-chat-message-content" :class="role && 'ai-chat-message-content--' + role">
    <details v-if="thinking" class="ai-chat-message-content__thinking">
      <summary>分析过程</summary>
      <p>{{ thinking }}</p>
    </details>
    <slot />
  </div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message-content {
    font-size: 15px;
    line-height: 1.74;
    overflow-wrap: anywhere;
  }
  .ai-chat-message-content__thinking {
    margin: 8px 0;
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
    font-size: 12px;
  }
  .ai-chat-message-content__thinking summary {
    cursor: pointer;
  }
  .ai-chat-message-content__thinking p {
    margin: 0;
    line-height: inherit;
  }
  .ai-chat-message-content--user {
    border: 1px solid
      var(--ai-chat-user-bubble-border-color, var(--_ai-chat-user-bubble-border-color));
    border-radius: var(
      --ai-chat-user-bubble-radius,
      var(--_ai-chat-responsive-user-bubble-radius, var(--_ai-chat-user-bubble-radius))
    );
    padding: 12px 16px;
    color: var(
      --ai-chat-message-user-text-color,
      var(--ai-chat-user-bubble-text-color, var(--_ai-chat-message-user-text-color))
    );
    background: var(
      --ai-chat-message-user-bg,
      var(--ai-chat-user-bubble-bg, var(--_ai-chat-message-user-bg))
    );
    white-space: pre-wrap;
  }
  .ai-chat-message-content--system {
    padding: 10px 14px;
    border-radius: var(
      --ai-chat-bubble-radius,
      var(--_ai-chat-responsive-bubble-radius, var(--_ai-chat-bubble-radius))
    );
    color: var(--ai-chat-system-text-color, var(--_ai-chat-system-text-color));
    background: var(--ai-chat-system-bubble-bg, var(--_ai-chat-system-bubble-bg));
    white-space: pre-wrap;
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat (min-width: 640px) {
    .ai-chat-message-content--user {
      --_ai-chat-responsive-user-bubble-radius: var(--ai-chat-radius-lg) var(--ai-chat-radius-lg)
        5px var(--ai-chat-radius-lg);
    }
    .ai-chat-message-content--system {
      --_ai-chat-responsive-bubble-radius: var(--ai-chat-radius-lg);
    }
  }
  @supports not (container-type: inline-size) {
    @media (min-width: 640px) {
      .ai-chat-message-content--user {
        --_ai-chat-responsive-user-bubble-radius: var(--ai-chat-radius-lg) var(--ai-chat-radius-lg)
          5px var(--ai-chat-radius-lg);
      }
      .ai-chat-message-content--system {
        --_ai-chat-responsive-bubble-radius: var(--ai-chat-radius-lg);
      }
    }
  }
}
</style>
