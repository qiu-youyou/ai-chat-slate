<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import type { Attachment as AttachmentData } from '@aichatslate/core'
import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from '@aichatslate/vue'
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
}>()
const emit = defineEmits<{
  send: [text: string, attachments?: AttachmentData[]]
  abort: []
  'toggle-menu': [name: PlaygroundMenu, event: MouseEvent]
  'close-menu': []
}>()
const draft = defineModel<string>('draft', { required: true })
const attachments = defineModel<AttachmentData[]>('attachments', { required: true })
const mode = defineModel<ReplyMode>('mode', { required: true })
const model = defineModel<Model>('model', { required: true })
const textarea = ref<InstanceType<typeof PromptInputTextarea> | null>(null)
const files: AttachmentData[] = [
  {
    type: 'file',
    mimeType: 'text/markdown',
    name: '项目需求.md',
    url: withBase('/playground/project-requirements.md'),
  },
  {
    type: 'image',
    mimeType: 'image/png',
    name: '页面草图.png',
    url: withBase('/playground/layout-sketch.png'),
  },
]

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

function selectAttachment(file: AttachmentData) {
  attachments.value = [file]
  emit('close-menu')
}

function removeAttachment() {
  attachments.value = []
  focus()
}

function focus() {
  textarea.value?.focus()
}
defineExpose({ focus })
</script>

<template>
  <div class="composer-area">
    <div class="composer-align">
      <p v-if="error" class="error" role="alert">{{ error.message }}</p>
      <PromptInput
        v-model="draft"
        :status="streaming ? 'streaming' : 'ready'"
        :attachments="attachments"
        aria-label="发送消息"
        @send="forwardSend"
        @abort="emit('abort')"
      >
        <PromptInputHeader v-if="attachments.length">
          <Attachments>
            <Attachment :data="attachments[0]!">
              <AttachmentPreview /><AttachmentInfo />
              <AttachmentRemove @remove="removeAttachment"
                ><PlaygroundIcon name="close"
              /></AttachmentRemove>
            </Attachment>
          </Attachments>
        </PromptInputHeader>
        <PromptInputBody>
          <PromptInputTextarea
            ref="textarea"
            :placeholder="hasTitle ? '输入消息，继续这个对话…' : '给 Chatslate 发消息…'"
            :aria-describedby="prefix + '-hint'"
          />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            <div class="popup-anchor">
              <PromptInputButton
                class="attach"
                label="添加附件"
                :aria-expanded="popup === 'attach'"
                :aria-controls="popupId('attach')"
                @click="emit('toggle-menu', 'attach', $event)"
                ><PlaygroundIcon name="plus"
              /></PromptInputButton>
              <div v-show="popup === 'attach'" :id="popupId('attach')" class="menu">
                <button
                  v-for="file in files"
                  :key="file.name"
                  class="button"
                  type="button"
                  @click="selectAttachment(file)"
                >
                  <PlaygroundIcon name="file" />添加示例{{
                    file.type === 'image' ? '图片' : '文件'
                  }}
                </button>
              </div>
            </div>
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
            <PromptInputSubmit
              ><PlaygroundIcon name="send" /><template #stop
                ><PlaygroundIcon name="stop" /></template
            ></PromptInputSubmit>
          </PromptInputTools>
        </PromptInputFooter>
      </PromptInput>
      <p :id="prefix + '-hint'" class="composer__hint">
        本地演示，回复为模拟内容<span class="keyboard-hint"
          >&emsp;·&emsp;<kbd>Enter</kbd> 发送 / <kbd>Shift + Enter</kbd> 换行</span
        >
      </p>
    </div>
  </div>
</template>

<style scoped src="./playground-composer.css"></style>
