<script setup lang="ts">
import { ref } from 'vue'
import type { Attachment as AttachmentData } from '@ai-chat/core'
import type { PromptInputFile, PromptInputUploader } from '@ai-chat/vue'
import {
  PromptInput,
  PromptInputAttachmentList,
  PromptInputBody,
  PromptInputButton,
  PromptInputFilePicker,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from '@ai-chat/vue'
import PlaygroundIcon from './PlaygroundIcon.vue'
import { models, replyModes } from '../utils/mock-adapter'
import type { Model, ReplyMode } from '../utils/mock-adapter'
import type { PlaygroundMenu } from '../utils/usePlaygroundMenu'

defineProps<{
  prefix: string
  hasTitle: boolean
  streaming: boolean
  error: Error | null
  popup?: PlaygroundMenu
  popupId: (name: PlaygroundMenu) => string
  uploadFiles: PromptInputUploader
  sendShortcut: string
}>()
const emit = defineEmits<{
  send: [text: string, attachments?: AttachmentData[]]
  abort: []
  'toggle-menu': [name: PlaygroundMenu, event: MouseEvent]
  'close-menu': []
}>()
const draft = defineModel<string>('draft', { required: true })
const files = defineModel<PromptInputFile[]>('files', { required: true })
const mode = defineModel<ReplyMode>('mode', { required: true })
const model = defineModel<Model>('model', { required: true })
const textarea = ref<InstanceType<typeof PromptInputTextarea> | null>(null)
const prompt = ref<InstanceType<typeof PromptInput> | null>(null)

function forwardSend(text: string, files?: AttachmentData[]) {
  emit('send', text, files)
}

function selectModel(choice: Model) {
  model.value = choice
  emit('close-menu')
}

function selectMode(choice: ReplyMode) {
  mode.value = choice
  emit('close-menu')
}

function focus() {
  textarea.value?.focus()
}
defineExpose({ focus, cancelUpload: () => prompt.value?.cancelUpload() })
</script>

<template>
  <div class="composer-area">
    <div class="composer-align">
      <p v-if="error" class="error" role="alert">{{ error.message }}</p>
      <PromptInput
        ref="prompt"
        v-model="draft"
        v-model:files="files"
        :status="streaming ? 'streaming' : 'ready'"
        :upload-files="uploadFiles"
        aria-label="发送消息"
        @send="forwardSend"
        @abort="emit('abort')"
      >
        <PromptInputHeader v-if="files.length">
          <PromptInputAttachmentList />
        </PromptInputHeader>
        <PromptInputBody inline class="composer__row">
          <PromptInputFilePicker kind="image" />
          <PromptInputFilePicker kind="file" />
          <PromptInputTextarea
            ref="textarea"
            :placeholder="hasTitle ? '输入消息，继续这个对话…' : '给 Chatslate 发消息…'"
            :aria-describedby="prefix + '-hint'"
          />
          <PromptInputSubmit
            ><PlaygroundIcon name="send" /><template #stop><PlaygroundIcon name="stop" /></template
          ></PromptInputSubmit>
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            <div class="popup-anchor">
              <PromptInputButton
                :label="mode"
                :aria-expanded="popup === 'mode'"
                :aria-controls="popupId('mode')"
                @click="emit('toggle-menu', 'mode', $event)"
              >
                <PlaygroundIcon name="sliders" /><span>{{ mode }}</span
                ><PlaygroundIcon class="chevron" name="chevron" />
              </PromptInputButton>
              <div v-show="popup === 'mode'" :id="popupId('mode')" class="menu">
                <button
                  v-for="choice in replyModes"
                  :key="choice"
                  class="button"
                  type="button"
                  :aria-pressed="mode === choice"
                  @click="selectMode(choice)"
                >
                  {{ choice }}
                </button>
              </div>
            </div>
          </PromptInputTools>
          <PromptInputTools>
            <div class="popup-anchor">
              <PromptInputButton
                :label="model"
                :aria-expanded="popup === 'model'"
                :aria-controls="popupId('model')"
                @click="emit('toggle-menu', 'model', $event)"
              >
                <PlaygroundIcon name="spark" /><span class="model-name">{{ model }}</span>
                <span class="model-short" aria-hidden="true">{{
                  model === models[0] ? 'Mock' : 'Fast'
                }}</span>
                <PlaygroundIcon class="chevron" name="chevron" />
              </PromptInputButton>
              <div v-show="popup === 'model'" :id="popupId('model')" class="menu menu--right">
                <button
                  v-for="choice in models"
                  :key="choice"
                  class="button"
                  type="button"
                  :aria-pressed="model === choice"
                  @click="selectModel(choice)"
                >
                  {{ choice }}
                </button>
              </div>
            </div>
          </PromptInputTools>
        </PromptInputFooter>
      </PromptInput>
      <p :id="prefix + '-hint'" class="composer__hint">
        本地演示，回复为模拟内容<span class="keyboard-hint"
          >&emsp;·&emsp;<kbd>Enter</kbd> 换行 / <kbd>{{ sendShortcut }}</kbd> 发送</span
        >
      </p>
    </div>
  </div>
</template>

<style scoped src="./playground-composer.css"></style>
