<template>
  <div class="ai-chat-prompt-input__tools"><slot /></div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-input__tools {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-wrap: wrap;
  }
}
</style>
