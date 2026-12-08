<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  shallowReactive,
  shallowRef,
  useId,
} from 'vue'
import { withBase } from 'vitepress'
import type { Attachment as AttachmentData } from '@aichatslate/core'
import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
  Conversation,
  ConversationContent,
  ConversationEmpty,
  ConversationScrollBtn,
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  Shimmer,
} from '@aichatslate/vue'
import PlaygroundIcon from './PlaygroundIcon.vue'
import PlaygroundIcons from './PlaygroundIcons.vue'
import PlaygroundMessage from './PlaygroundMessage.vue'
import { models, replyModes } from '../utils/mock-adapter'
import type { Model, ReplyMode } from '../utils/mock-adapter'
import { createPlaygroundSessions, sampleId, suggestions } from '../utils/playground-sessions'
import type { Feedback, Session } from '../utils/playground-sessions'

type Popup = 'attach' | 'mode' | 'model' | 'options'
type Dialog = 'search' | 'shortcuts'
const mobileQuery = '(max-width: 800px), (max-width: 900px) and (max-height: 540px)'
const themeKey = 'ai-chatslate-playground-theme'
const mode = ref<ReplyMode>(replyModes[0])
const model = ref<Model>(models[0])
const { history, createDraft } = createPlaygroundSessions(() => ({
  mode: mode.value,
  model: model.value,
}))
const sessions = shallowReactive(history)
const sample = sessions.find((session) => session.id === sampleId)!
const active = shallowRef(sample)
let unsent: Session | undefined
const groups = ['今天', '最近 7 天'] as const
const grouped = computed(() =>
  groups.map((group) => ({
    group,
    items: sessions.filter((session) => session.group === group),
  })),
)
const title = computed(() => active.value.title || '新对话')
const messages = computed(() => active.value.chat.messages.value)
const streaming = computed(() => active.value.chat.isStreaming.value)
const streamingMessageId = computed(() => {
  const last = messages.value.at(-1)
  return streaming.value && last?.role === 'assistant' ? last.id : undefined
})
const waiting = computed(() => streaming.value && !streamingMessageId.value)
const error = computed(() => active.value.chat.error.value)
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

const prefix = useId()
const thread = ref<InstanceType<typeof Conversation> | null>(null)
const viewport = ref<InstanceType<typeof ConversationContent> | null>(null)
const textarea = ref<InstanceType<typeof PromptInputTextarea> | null>(null)
const sidebar = ref<HTMLElement | null>(null)
const sidebarToggle = ref<HTMLButtonElement | null>(null)
const sidebarClose = ref<HTMLButtonElement | null>(null)
const dialog = ref<HTMLDialogElement | null>(null)
const queryInput = ref<HTMLInputElement | null>(null)
const closeDialogButton = ref<HTMLButtonElement | null>(null)

const mobile = ref(false)
const collapsed = ref(false)
const drawer = ref(false)
const systemDark = ref(false)
const preferred = ref<'light' | 'dark'>()
const theme = computed(() => preferred.value ?? (systemDark.value ? 'dark' : 'light'))
const shortcut = ref('⌘ K')
const popup = ref<Popup>()
const dialogKind = ref<Dialog>('search')
const query = ref('')
const matches = computed(() => {
  const term = query.value.trim().toLowerCase()
  return sessions.filter((session) => session.title.toLowerCase().includes(term))
})
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined
let popupTrigger: HTMLElement | null = null
let dialogTrigger: HTMLElement | null = null
let closeFrame: number | undefined

async function selectSession(session: Session, focusContent = false) {
  const fromDrawer = drawer.value
  drawer.value = false
  closePopup()
  active.value = session
  await nextTick()
  thread.value?.scrollToTop()
  if (focusContent || fromDrawer) viewport.value?.focus()
}

function newChat() {
  unsent ??= createDraft()
  void selectSession(unsent, true)
}

async function send(text: string, attachments?: AttachmentData[]) {
  const session = active.value
  if (session.chat.isStreaming.value) return
  if (!session.title) {
    const chars = Array.from(text)
    session.title = chars.slice(0, 22).join('') + (chars.length > 22 ? '…' : '')
    sessions.unshift(session)
    unsent = undefined
  }
  session.editor.attachments = []
  void session.chat.send(text, attachments)
  await nextTick()
  if (active.value === session) {
    thread.value?.scrollToBottom()
    textarea.value?.focus()
  }
}

function abort() {
  active.value.chat.abort()
  textarea.value?.focus()
}
function clear() {
  active.value.chat.clear()
  active.value.editor.feedback = {}
  closePopup(true)
}
function setFeedback(id: string, value: Feedback) {
  const feedback = active.value.editor.feedback
  feedback[id] = feedback[id] === value ? undefined : value
}

async function toggleSidebar(open: boolean) {
  if (mobile.value) drawer.value = open
  else collapsed.value = !open
  await nextTick()
  if (open) sidebarClose.value?.focus()
  else sidebarToggle.value?.focus()
}
function toggleTheme() {
  preferred.value = theme.value === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(themeKey, preferred.value)
  } catch {
    // The preference still applies to the current visit.
  }
}

function popupId(name: Popup) {
  return prefix + '-' + name
}
async function togglePopup(name: Popup, event: MouseEvent) {
  if (popup.value === name) {
    closePopup(true)
    return
  }
  popupTrigger = event.currentTarget as HTMLElement
  popup.value = name
  await nextTick()
  document.getElementById(popupId(name))?.querySelector('button')?.focus()
}
function closePopup(restoreFocus = false) {
  if (!popup.value) return
  popup.value = undefined
  if (restoreFocus) popupTrigger?.focus()
  popupTrigger = null
}
function onOutside(event: Event) {
  if (!popup.value || !(event.target instanceof Node)) return
  const panel = document.getElementById(popupId(popup.value))
  if (!panel?.contains(event.target) && !popupTrigger?.contains(event.target)) closePopup()
}

async function openDialog(kind: Dialog, event?: MouseEvent) {
  if (dialog.value?.open) return
  dialogTrigger =
    popupTrigger ??
    (event?.currentTarget as HTMLElement | null) ??
    (document.activeElement as HTMLElement | null)
  closePopup()
  query.value = ''
  dialogKind.value = kind
  await nextTick()
  dialog.value?.showModal()
  if (kind === 'search') queryInput.value?.focus()
  else closeDialogButton.value?.focus()
}
function closeDialog(session?: Session) {
  dialog.value?.close()
  // Native dialog restores the opener before we move focus into a selected thread.
  if (session) {
    dialogTrigger = null
    void selectSession(session, true)
  } else {
    restoreDialogFocus()
  }
}
function restoreDialogFocus() {
  if (dialogTrigger?.clientWidth) dialogTrigger.focus()
  else if (dialogTrigger) viewport.value?.focus()
  dialogTrigger = null
}

function onKey(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    event.stopImmediatePropagation()
    void openDialog('search')
  } else if (event.key === 'Escape') {
    if (dialog.value?.open) {
      event.preventDefault()
      closeDialog()
    } else if (popup.value) closePopup(true)
    else if (drawer.value) void toggleSidebar(false)
  } else if (event.key === 'Tab' && drawer.value && !dialog.value?.open) {
    const elements = sidebar.value?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')
    const first = elements?.[0]
    const last = elements?.[elements.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }
}
function useSuggestion(prompt: string) {
  active.value.editor.draft = prompt
  textarea.value?.focus()
}
function selectModel(choice: Model) {
  model.value = choice
  closePopup(true)
}
function selectMode(choice: ReplyMode) {
  mode.value = choice
  closePopup(true)
}
function selectAttachment(file: AttachmentData) {
  active.value.editor.attachments = [file]
  closePopup(true)
}
function removeAttachment() {
  active.value.editor.attachments = []
  textarea.value?.focus()
}
function announce(message: string) {
  clearTimeout(toastTimer)
  if (closeFrame !== undefined) cancelAnimationFrame(closeFrame)
  toast.value = ''
  closeFrame = requestAnimationFrame(() => {
    toast.value = message
    toastTimer = setTimeout(() => {
      toast.value = ''
    }, 1900)
  })
}
function copyResult(success: boolean) {
  announce(success ? '已复制' : '浏览器未允许复制')
}
function copyTitle() {
  void copyText(title.value)
  closePopup(true)
}
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copyResult(true)
  } catch {
    copyResult(false)
  }
}

let cleanupMedia: (() => void) | undefined
onMounted(() => {
  const narrow = matchMedia(mobileQuery)
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  const setNarrow = () => {
    mobile.value = narrow.matches
    drawer.value = false
  }
  const setScheme = () => {
    systemDark.value = scheme.matches
  }
  setNarrow()
  setScheme()
  narrow.addEventListener('change', setNarrow)
  scheme.addEventListener('change', setScheme)
  cleanupMedia = () => {
    narrow.removeEventListener('change', setNarrow)
    scheme.removeEventListener('change', setScheme)
  }
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'light' || saved === 'dark') preferred.value = saved
  } catch {
    // Storage is optional.
  }
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) shortcut.value = 'Ctrl K'
  document.addEventListener('keydown', onKey, true)
  document.addEventListener('pointerdown', onOutside)
  document.addEventListener('focusin', onOutside)
})
onUnmounted(() => {
  for (const session of sessions) session.chat.abort()
  cleanupMedia?.()
  document.removeEventListener('keydown', onKey, true)
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('focusin', onOutside)
  if (closeFrame !== undefined) cancelAnimationFrame(closeFrame)
  clearTimeout(toastTimer)
})
</script>

<template>
  <div class="slate-playground slate-palette" :data-theme="theme">
    <PlaygroundIcons />
    <a
      class="skip-link"
      :inert="drawer"
      :href="'#' + prefix + '-thread'"
      @click.prevent="viewport?.focus()"
      >跳到对话内容</a
    >
    <div class="shell" :class="{ 'is-collapsed': collapsed, 'is-drawer-open': drawer }">
      <aside :id="prefix + '-sidebar'" ref="sidebar" class="sidebar" aria-label="会话侧栏">
        <div class="sidebar__top">
          <a class="brand" :href="withBase('/')">
            <span class="mark"><PlaygroundIcon name="slate" /></span>AI Chatslate
          </a>
          <button
            ref="sidebarClose"
            class="button button--square"
            type="button"
            aria-label="收起侧栏"
            title="收起侧栏"
            @click="toggleSidebar(false)"
          >
            <PlaygroundIcon name="panel" />
          </button>
        </div>
        <div class="actions">
          <button class="button button--row button--new" type="button" @click="newChat">
            <PlaygroundIcon name="plus" />新建对话
          </button>
          <button class="button button--row" type="button" @click="openDialog('search', $event)">
            <PlaygroundIcon name="search" />搜索会话
            <kbd class="shortcut" aria-hidden="true">{{ shortcut }}</kbd>
          </button>
        </div>
        <nav class="history" aria-label="会话历史">
          <template v-for="{ group, items } in grouped" :key="group">
            <p v-if="items.length" class="history__label">{{ group }}</p>
            <button
              v-for="session in items"
              :key="session.id"
              class="button history__item"
              type="button"
              :title="session.title"
              :aria-current="active === session ? 'true' : undefined"
              @click="selectSession(session)"
            >
              <PlaygroundIcon name="chat" /><span>{{ session.title }}</span>
            </button>
          </template>
        </nav>
        <div class="sidebar__foot">
          <span class="avatar" aria-hidden="true">YY</span>
          <div><strong>本地工作区</strong><small>Playground 预览</small></div>
        </div>
      </aside>
      <div class="scrim" aria-hidden="true" @click="toggleSidebar(false)" />
      <main class="workspace" :inert="drawer">
        <header class="header">
          <div class="header__path">
            <button
              ref="sidebarToggle"
              class="button button--square header__toggle"
              type="button"
              aria-label="打开侧栏"
              title="打开侧栏"
              :aria-controls="prefix + '-sidebar'"
              :aria-expanded="mobile ? drawer : !collapsed"
              @click="toggleSidebar(true)"
            >
              <PlaygroundIcon name="panel" />
            </button>
            <span class="crumb">Playground</span><PlaygroundIcon class="crumb" name="right" />
            <strong :title="title">{{ title }}</strong>
          </div>
          <div class="header__tools">
            <button
              type="button"
              class="button button--square theme-toggle"
              aria-label="深色主题"
              :aria-pressed="theme === 'dark'"
              :title="theme === 'dark' ? '切换到亮色主题' : '切换到深色主题'"
              @click="toggleTheme"
            >
              <PlaygroundIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
            </button>
            <div class="popup-anchor options">
              <button
                type="button"
                class="button button--square theme-toggle"
                aria-label="会话选项"
                title="会话选项"
                :aria-expanded="popup === 'options'"
                :aria-controls="popupId('options')"
                @click="togglePopup('options', $event)"
              >
                <PlaygroundIcon name="sliders" />
              </button>
              <div v-show="popup === 'options'" :id="popupId('options')" class="menu menu--top">
                <button class="button" type="button" @click="copyTitle">复制会话标题</button>
                <button class="button" type="button" @click="selectSession(sample, true)">
                  返回示例会话
                </button>
                <button class="button" type="button" @click="openDialog('shortcuts')">
                  快捷键说明
                </button>
                <button
                  class="button"
                  type="button"
                  :disabled="!messages.length && !error"
                  @click="clear"
                >
                  清空对话
                </button>
              </div>
            </div>
          </div>
        </header>
        <Conversation ref="thread" class="thread">
          <ConversationContent :id="prefix + '-thread'" ref="viewport" label="对话内容">
            <template v-if="messages.length" #header>
              <div class="thread__intro">
                <h1 class="thread__title">{{ title }}</h1>
                <p class="thread__meta">{{ active.group }}</p>
              </div>
            </template>
            <ConversationEmpty v-if="!messages.length" title="今天想聊什么？">
              <template #icon
                ><span class="mark"><PlaygroundIcon name="slate" /></span
              ></template>
              <template #suggestions>
                <div class="empty__prompts">
                  <button
                    v-for="[label, prompt] of suggestions"
                    :key="label"
                    class="button"
                    type="button"
                    @click="useSuggestion(prompt)"
                  >
                    {{ label }}
                  </button>
                </div>
              </template>
            </ConversationEmpty>
            <div v-else class="turns">
              <PlaygroundMessage
                v-for="message in messages"
                :key="active.id + ':' + message.id"
                :message="message"
                :streaming="message.id === streamingMessageId"
                :theme="theme"
                :feedback="active.editor.feedback[message.id]"
                @copy-reply="copyText"
                @copy-code="copyResult"
                @feedback="setFeedback(message.id, $event)"
              />
              <p v-if="waiting" class="waiting" role="status">
                <Shimmer>正在生成示例回复…</Shimmer>
              </p>
            </div>
          </ConversationContent>
          <ConversationScrollBtn />
        </Conversation>
        <div class="composer-area">
          <div class="composer-align">
            <p v-if="error" class="error" role="alert">{{ error.message }}</p>
            <PromptInput
              v-model="active.editor.draft"
              :status="streaming ? 'streaming' : 'ready'"
              :attachments="active.editor.attachments"
              aria-label="发送消息"
              @send="send"
              @abort="abort"
            >
              <PromptInputHeader v-if="active.editor.attachments.length">
                <Attachments>
                  <Attachment :data="active.editor.attachments[0]!">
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
                  :placeholder="active.title ? '输入消息，继续这个对话…' : '给 Chatslate 发消息…'"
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
                      @click="togglePopup('attach', $event)"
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
                      @click="togglePopup('mode', $event)"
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
                      @click="togglePopup('model', $event)"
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
      </main>
    </div>

    <dialog
      ref="dialog"
      :aria-label="dialogKind === 'search' ? '搜索会话' : '快捷键说明'"
      @cancel.prevent="closeDialog()"
    >
      <div class="search__field">
        <template v-if="dialogKind === 'search'">
          <PlaygroundIcon name="search" />
          <input
            ref="queryInput"
            v-model="query"
            type="search"
            aria-label="搜索会话标题"
            placeholder="搜索会话标题…"
            @keydown.enter.prevent="matches.length && closeDialog(matches[0])"
          />
        </template>
        <strong v-else class="dialog-title">快捷键说明</strong>
        <button
          ref="closeDialogButton"
          class="button button--square"
          type="button"
          aria-label="关闭弹窗"
          @click="closeDialog()"
        >
          <PlaygroundIcon name="close" />
        </button>
      </div>
      <div v-if="dialogKind === 'search'" class="search__results">
        <button
          v-for="session in matches"
          :key="session.id"
          type="button"
          class="button history__item"
          :title="session.title"
          :aria-current="active === session ? 'true' : undefined"
          @click="closeDialog(session)"
        >
          <PlaygroundIcon name="chat" /><span>{{ session.title }}</span>
        </button>
        <p v-if="!matches.length" role="status">没有匹配的会话</p>
      </div>
      <ul v-else class="shortcuts">
        <li>
          <kbd>{{ shortcut }}</kbd> 搜索会话
        </li>
        <li><kbd>Enter</kbd> 发送消息</li>
        <li><kbd>Shift + Enter</kbd> 换行</li>
        <li><kbd>Esc</kbd> 关闭弹窗、菜单或抽屉</li>
      </ul>
    </dialog>
    <div class="toast" :class="{ 'toast--empty': !toast }" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped src="../../../markdown/preview/default-palette.css"></style>
<style scoped src="./playground.css"></style>
