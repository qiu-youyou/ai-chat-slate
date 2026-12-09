<template>
  <div class="ai-chat-prompt-input__footer"><slot /></div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-prompt-input__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 5px;
  }
}
</style>
