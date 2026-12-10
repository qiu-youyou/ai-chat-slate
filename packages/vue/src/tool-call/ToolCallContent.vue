<template>
  <div class="ai-chat-tool-call__content"><slot /></div>
</template>

<style scoped>
@layer ai-chat-components {
  .ai-chat-tool-call__content {
    padding: 2px 14px 10px;
    font-size: 12px;
  }
  .ai-chat-tool-call__content > :slotted(ul) {
    margin: 0;
    padding-inline-start: 19px;
    list-style: disc;
  }
}
</style>
