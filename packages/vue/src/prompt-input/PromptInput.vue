<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref, useId, watch } from 'vue'
import type { Attachment } from '@ai-chat/core'
import { providePromptInput } from './promptInputContext'
import { promptInputFilesKey } from './promptInputFiles'
import type {
  PromptInputFile,
  PromptInputFileValidator,
  PromptInputUploader,
} from './promptInputFiles'
import { useAiChatI18n } from '../i18n/index'

const props = withDefaults(
  defineProps<{
    status?: 'ready' | 'streaming'
    disabled?: boolean
    attachments?: Attachment[]
    uploadFiles?: PromptInputUploader
    validateFile?: PromptInputFileValidator
  }>(),
  { status: 'ready', attachments: () => [], uploadFiles: undefined, validateFile: undefined },
)
const { t } = useAiChatI18n()
const draft = defineModel<string>({ default: '' })
const files = defineModel<PromptInputFile[]>('files', { default: () => [] })
const emit = defineEmits<{ send: [text: string, attachments?: Attachment[]]; abort: [] }>()
const filePrefix = useId()
let nextFile = 0
const uploadError = ref('')
const fileErrors = ref<string[]>([])
const uploading = ref(false)
const committing = ref(false)
const enabled = computed(() => props.uploadFiles !== undefined)
const disabled = computed(() => props.disabled || uploading.value)
let upload: AbortController | undefined
const dragDepth = ref(0)

function addFiles(incoming: readonly File[]) {
  if (!enabled.value || disabled.value || incoming.length === 0) return
  const staged = [...files.value]
  const errors: string[] = []
  for (const file of incoming) {
    const error = props.validateFile?.(file, staged)
    if (error) errors.push(`${file.name}：${error}`)
    else
      staged.push({ id: globalThis.crypto?.randomUUID?.() ?? `${filePrefix}-${++nextFile}`, file })
  }
  fileErrors.value = errors
  if (staged.length !== files.value.length) {
    uploadError.value = ''
    files.value = staged
  }
}

function removeFile(id: string) {
  if (disabled.value) return
  files.value = files.value.filter((item) => item.id !== id)
  uploadError.value = ''
  fileErrors.value = []
}

provide(promptInputFilesKey, { files, enabled, disabled, addFiles, removeFile })

function complete(text: string, attachments: Attachment[]) {
  committing.value = true
  draft.value = ''
  if (files.value.length) files.value = []
  fileErrors.value = []
  if (attachments.length) emit('send', text, attachments)
  else emit('send', text)
  void nextTick(() => {
    committing.value = false
  })
}

function cancelUpload() {
  const attempt = upload
  upload = undefined
  uploading.value = false
  attempt?.abort()
}

async function submitWithFiles(rawDraft: string) {
  const text = rawDraft.trim() ? rawDraft : ''
  const attachments = [...props.attachments]
  const staged = [...files.value]
  const uploader = props.uploadFiles
  uploadError.value = ''
  if (staged.length === 0) {
    complete(text, attachments)
    return
  }
  if (!uploader) return

  const attempt = new AbortController()
  upload = attempt
  uploading.value = true
  dragDepth.value = 0
  try {
    const uploaded = await uploader(staged, { signal: attempt.signal })
    if (upload !== attempt) return
    if (
      !Array.isArray(uploaded) ||
      uploaded.length !== staged.length ||
      Array.from(uploaded).some(
        (item) =>
          !item ||
          typeof item.url !== 'string' ||
          !item.url.trim() ||
          typeof item.name !== 'string' ||
          !item.name.trim() ||
          typeof item.mimeType !== 'string' ||
          !['image', 'file', 'audio'].includes(item.type),
      )
    ) {
      throw new Error(t('promptInput.uploadIncomplete'))
    }
    const draftChanged =
      draft.value !== rawDraft ||
      files.value.length !== staged.length ||
      staged.some(
        ({ id, file }, index) => files.value[index]?.id !== id || files.value[index]?.file !== file,
      )
    if (props.disabled || props.status === 'streaming' || draftChanged) {
      cancelUpload()
      return
    }
    complete(text, [...attachments, ...uploaded])
  } catch (error) {
    if (upload !== attempt) return
    uploadError.value =
      error instanceof Error && error.message ? error.message : t('promptInput.uploadError')
    cancelUpload()
  } finally {
    if (upload === attempt) {
      upload = undefined
      uploading.value = false
    }
  }
}

watch(
  () => props.disabled || props.status === 'streaming',
  (blocked) => {
    if (blocked) {
      dragDepth.value = 0
      cancelUpload()
    }
  },
)
onBeforeUnmount(cancelUpload)
defineExpose({ cancelUpload })

const { submit } = providePromptInput(
  {
    draft,
    streaming: computed(() => props.status === 'streaming'),
    disabled,
    submission: 'form',
    hasContent: () =>
      !committing.value &&
      (files.value.length > 0
        ? enabled.value
        : !!draft.value.trim() || props.attachments.length > 0),
  },
  (text) => void submitWithFiles(text),
  () => emit('abort'),
)

function hasDraggedFiles(event: DragEvent) {
  return enabled.value && event.dataTransfer?.types.includes('Files')
}

function onDragEnter(event: DragEvent) {
  if (!hasDraggedFiles(event)) return
  event.preventDefault()
  if (!disabled.value) dragDepth.value++
}

function onDragOver(event: DragEvent) {
  if (!hasDraggedFiles(event) || !event.dataTransfer) return
  event.preventDefault()
  event.dataTransfer.dropEffect = disabled.value ? 'none' : 'copy'
}

function onDragLeave() {
  if (dragDepth.value > 0) dragDepth.value--
}

function onDrop(event: DragEvent) {
  dragDepth.value = 0
  const transfer = event.dataTransfer
  if (!enabled.value || !transfer || (!transfer.files.length && !hasDraggedFiles(event))) return
  event.preventDefault()
  addFiles(Array.from(transfer.files))
}
</script>

<template>
  <form
    class="ai-chat-prompt-input"
    :class="{ 'ai-chat-prompt-input--dragging': dragDepth > 0 }"
    :aria-busy="uploading || undefined"
    @submit.prevent="submit"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <div class="ai-chat-prompt-input__layout"><slot /></div>
    <p v-if="uploading" class="ai-chat-prompt-input__status" role="status">
      {{ t('promptInput.uploading') }}
    </p>
    <p v-if="uploadError" class="ai-chat-prompt-input__error" role="alert">{{ uploadError }}</p>
    <ul v-if="fileErrors.length" class="ai-chat-prompt-input__error" role="alert">
      <li v-for="(error, index) in fileErrors" :key="index">{{ error }}</li>
    </ul>
  </form>
</template>

<style scoped>
@layer ai-chat-components {
  form.ai-chat-prompt-input {
    container: ai-chat-prompt / inline-size;
    min-width: 0;
    border: 1px solid var(--ai-chat-input-border-color, var(--_ai-chat-input-border-color));
    border-radius: var(
      --ai-chat-prompt-input-radius,
      var(--ai-chat-input-radius, var(--_ai-chat-prompt-input-radius))
    );
    background: var(
      --ai-chat-prompt-input-bg,
      var(--ai-chat-input-bg, var(--_ai-chat-prompt-input-bg))
    );
    box-shadow: var(--ai-chat-input-shadow, var(--_ai-chat-input-shadow));
  }
  .ai-chat-prompt-input__layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: 4px;
    padding: 9px 10px 8px;
  }
  .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__header),
  .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__footer),
  .ai-chat-prompt-input__layout:has(> .ai-chat-prompt-input__footer)
    > :slotted(.ai-chat-prompt-input__body) {
    grid-column: 1 / -1;
  }
  form.ai-chat-prompt-input:has(textarea:focus) {
    border-color: var(--ai-chat-primary, var(--_ai-chat-primary));
    box-shadow:
      0 0 0 2px var(--ai-chat-input-focus-bg, var(--_ai-chat-input-focus-bg)),
      var(--ai-chat-input-shadow, var(--_ai-chat-input-shadow));
  }
  form.ai-chat-prompt-input--dragging {
    border-color: var(--ai-chat-primary, var(--_ai-chat-primary));
    background: var(--ai-chat-input-focus-bg, var(--_ai-chat-input-focus-bg));
  }
  .ai-chat-prompt-input__status,
  .ai-chat-prompt-input__error {
    margin: 0;
    padding: 0 10px 8px;
    font-size: 12px;
    overflow-wrap: anywhere;
  }
  ul.ai-chat-prompt-input__error {
    padding-inline-start: 26px;
  }
  .ai-chat-prompt-input__status {
    color: var(--ai-chat-muted-color, var(--_ai-chat-muted-color));
  }
  .ai-chat-prompt-input__error {
    color: var(--ai-chat-color-error, var(--_ai-chat-color-error));
  }
  @media (pointer: coarse) {
    .ai-chat-prompt-input__layout {
      --_ai-chat-prompt-control-size: 44px;
    }
  }
  /* --ai-chat-breakpoint-md */
  @container ai-chat-prompt (max-width: 640px) {
    .ai-chat-prompt-input__layout {
      padding-inline: 8px;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 640px) {
      .ai-chat-prompt-input__layout {
        padding-inline: 8px;
      }
    }
  }
  /* --ai-chat-breakpoint-sm */
  @container ai-chat-prompt (max-width: 480px) {
    .ai-chat-prompt-input__layout {
      grid-template-columns: minmax(0, 1fr);
      padding: 7px;
    }
    .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__submit) {
      justify-self: end;
    }
  }
  @supports not (container-type: inline-size) {
    @media (max-width: 480px) {
      .ai-chat-prompt-input__layout {
        grid-template-columns: minmax(0, 1fr);
        padding: 7px;
      }
      .ai-chat-prompt-input__layout > :slotted(.ai-chat-prompt-input__submit) {
        justify-self: end;
      }
    }
  }
}
</style>
