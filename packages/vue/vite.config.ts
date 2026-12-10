import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    // Keep light-dark() tied to the inherited color-scheme at runtime.
    cssTarget: 'esnext',
    lib: {
      entry: 'src/build.ts',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.mjs' : 'index.cjs'),
    },
    rollupOptions: {
      external: ['vue', '@ai-chat/core', 'vue-i18n'],
    },
  },
})
