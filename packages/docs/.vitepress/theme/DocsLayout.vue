<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import PlaygroundPreview from '../components/PlaygroundPreview.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #home-hero-image>
      <div class="home-chat-preview">
        <PlaygroundPreview />
      </div>
    </template>
  </Layout>
</template>
