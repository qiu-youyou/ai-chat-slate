import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    css: { include: [/\/styles\/tokens\.css\?raw$/] },
    include: ['packages/*/src/**/*.test.ts'],
  },
})
