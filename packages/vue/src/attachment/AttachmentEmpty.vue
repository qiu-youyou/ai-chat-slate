<template>
  <p class="ai-chat-attachment__empty"><slot>暂无附件</slot></p>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-attachment__empty {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
}
</style>
