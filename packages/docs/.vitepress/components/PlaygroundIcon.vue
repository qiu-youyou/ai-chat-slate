<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <svg class="icon" aria-hidden="true"><use :href="'#playground-i-' + name" /></svg>
</template>

<style scoped>
.icon {
  width: 18px;
  height: 18px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.65;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
