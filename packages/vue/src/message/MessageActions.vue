<template>
  <div class="ai-chat-message-actions"><slot /></div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-message-actions {
    display: flex;
    gap: 2px;
    margin-top: 4px;
  }
}
</style>
