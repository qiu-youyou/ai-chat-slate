import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    // d.ts 由 vue-tsc 预先输出到 dist，禁止 vite 清空目录
    emptyOutDir: false,
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.mjs' : 'index.cjs'),
    },
    rollupOptions: {
      // shiki 的细粒度导入（langs/*、themes/*、engine/*）全部保持 external，
      // 运行时从用户安装的 shiki 解析，避免语言数据被重复打包
      external: [/^vue$/, /^markdown-it$/, /^shiki(\/.*)?$/, /^katex$/, /^dompurify$/],
    },
  },
})
