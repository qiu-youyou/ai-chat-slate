import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import configPrettier from 'eslint-config-prettier/flat'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores([
    '.agents/',
    '.codex/',
    '**/.pnpm-store/',
    '**/dist/',
    '**/coverage/',
    '**/.vitepress/cache/',
  ]),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,mts,cts,vue}'],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ['**/*.vue'],
    extends: [pluginVue.configs['flat/recommended']],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
      },
    },
    rules: {
      // vue-tsc checks undefined names in the TypeScript scripts and templates.
      'no-undef': 'off',
    },
  },
  {
    files: ['packages/markdown/src/{CodeBlock,MarkdownRenderer}.vue'],
    rules: {
      'vue/no-v-html': 'off',
    },
  },
  configPrettier,
)
