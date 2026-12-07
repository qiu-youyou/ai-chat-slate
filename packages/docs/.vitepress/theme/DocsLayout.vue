<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import PlaygroundApp from '../components/PlaygroundApp.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #home-hero-image>
      <div class="home-chat-preview">
        <PlaygroundApp preview />
      </div>
    </template>
  </Layout>
</template>
