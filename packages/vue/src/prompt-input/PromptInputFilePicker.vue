<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { useAiChatI18n } from '../i18n/index'
import PromptInputButton from './PromptInputButton.vue'
import { promptInputFilesKey } from './promptInputFiles'

const props = defineProps<{ kind: 'image' | 'file'; label?: string }>()
const { t } = useAiChatI18n()
const { enabled, disabled, addFiles } = inject(promptInputFilesKey)!
const input = ref<HTMLInputElement | null>(null)
const buttonLabel = computed(
  () => props.label ?? t(props.kind === 'image' ? 'promptInput.addImage' : 'promptInput.addFile'),
)

function onChange(event: Event) {
  const element = event.currentTarget as HTMLInputElement
  const selected = Array.from(element.files ?? [])
  element.value = ''
  addFiles(
    props.kind === 'image' ? selected.filter((file) => file.type.startsWith('image/')) : selected,
  )
}
</script>

<template>
  <PromptInputButton :label="buttonLabel" :disabled="!enabled || disabled" @click="input?.click()">
    <slot>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <template v-if="kind === 'image'">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 16-5-5L6 21" />
        </template>
        <path
          v-else
          d="m8 13 6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l9-9a1 1 0 0 1 1 1l-9 9a3.5 3.5 0 0 0 5 5l8-8a1.5 1.5 0 0 0-2-2l-6 6"
        />
      </svg>
    </slot>
  </PromptInputButton>
  <input
    ref="input"
    type="file"
    :accept="kind === 'image' ? 'image/*' : undefined"
    :disabled="!enabled || disabled"
    multiple
    hidden
    @change="onChange"
  />
</template>
