<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { withBase } from 'vitepress'
import type { Attachment as AttachmentData } from '@ai-chat/core'
import {
  Conversation,
  ConversationContent,
  ConversationEmpty,
  ConversationScrollBtn,
  createAiChatI18n,
  LanguageToggle,
  provideAiChatI18n,
  Shimmer,
  useTheme,
} from '@ai-chat/vue'
import PlaygroundComposer from './PlaygroundComposer.vue'
import PlaygroundDialog from './PlaygroundDialog.vue'
import PlaygroundIcon from './PlaygroundIcon.vue'
import PlaygroundIcons from './PlaygroundIcons.vue'
import PlaygroundMessage from './PlaygroundMessage.vue'
import { suggestions } from '../utils/playground-sessions'
import type { Session } from '../utils/playground-sessions'
import { usePlaygroundChat } from '../utils/usePlaygroundChat'
import { usePlaygroundMenu } from '../utils/usePlaygroundMenu'

const mobileQuery = '(max-width: 800px), (max-width: 900px) and (max-height: 540px)'
const themeKey = 'ai-chatslate-playground-theme'
const localeKey = 'ai-chat-locale'
const i18n = createAiChatI18n()
provideAiChatI18n(i18n)
const { locale } = i18n.global
const prefix = useId()
const chat = usePlaygroundChat()
const {
  active,
  sample,
  sessions,
  grouped,
  title,
  messages,
  streaming,
  streamingMessageId,
  waiting,
  error,
  model,
  mode,
  setFeedback,
} = chat
const { popup, popupId, togglePopup, closePopup, getTrigger } = usePlaygroundMenu(prefix)
const thread = ref<InstanceType<typeof Conversation> | null>(null)
const viewport = ref<InstanceType<typeof ConversationContent> | null>(null)
const composer = ref<InstanceType<typeof PlaygroundComposer> | null>(null)
const sidebar = ref<HTMLElement | null>(null)
const sidebarToggle = ref<HTMLButtonElement | null>(null)
const sidebarClose = ref<HTMLButtonElement | null>(null)
const dialog = ref<InstanceType<typeof PlaygroundDialog> | null>(null)

const mobile = ref(false)
const collapsed = ref(false)
const drawer = ref(false)
const { resolvedTheme: theme, toggleTheme } = useTheme({
  target: 'component',
  storageKey: themeKey,
})
const shortcut = ref('⌘ K')
const sendShortcut = ref('Alt + Enter')
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined
let closeFrame: number | undefined

async function selectSession(session: Session, focusContent = false) {
  const fromDrawer = drawer.value
  drawer.value = false
  closePopup()
  if (active.value !== session) composer.value?.cancelUpload()
  active.value = session
  await nextTick()
  thread.value?.scrollToTop()
  if (focusContent || fromDrawer) viewport.value?.focus()
}

function newChat() {
  void selectSession(chat.getDraft(), true)
}

async function send(text: string, attachments?: AttachmentData[]) {
  const session = chat.send(text, attachments)
  if (!session) return
  await nextTick()
  if (active.value === session) {
    thread.value?.scrollToBottom()
    composer.value?.focus()
  }
}

function abort() {
  chat.abort()
  composer.value?.focus()
}

function clear() {
  composer.value?.cancelUpload()
  chat.clear()
  closePopup(true)
}

async function toggleSidebar(open: boolean) {
  if (mobile.value) drawer.value = open
  else collapsed.value = !open
  await nextTick()
  if (open) sidebarClose.value?.focus()
  else sidebarToggle.value?.focus()
}

function openDialog(kind: 'search' | 'shortcuts', event?: MouseEvent) {
  if (dialog.value?.isOpen()) return
  const trigger =
    getTrigger() ??
    (event?.currentTarget as HTMLElement | null) ??
    (document.activeElement as HTMLElement | null)
  closePopup()
  void dialog.value?.open(kind, trigger)
}

function onKey(event: KeyboardEvent) {
  if (
    event.target instanceof Element &&
    event.target.closest('dialog[open]') &&
    !dialog.value?.isOpen()
  )
    return
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    event.stopImmediatePropagation()
    void openDialog('search')
  } else if (event.key === 'Escape') {
    if (dialog.value?.isOpen()) {
      event.preventDefault()
      dialog.value.close()
    } else if (popup.value) closePopup(true)
    else if (drawer.value) void toggleSidebar(false)
  } else if (event.key === 'Tab' && drawer.value && !dialog.value?.isOpen()) {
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
  composer.value?.focus()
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
  try {
    const savedLocale = localStorage.getItem(localeKey)
    if (savedLocale === 'zh-CN' || savedLocale === 'en') locale.value = savedLocale
  } catch {
    // 浏览器禁用存储时仍可切换语言。
  }
  const narrow = matchMedia(mobileQuery)
  const setNarrow = () => {
    mobile.value = narrow.matches
    drawer.value = false
  }
  setNarrow()
  narrow.addEventListener('change', setNarrow)
  cleanupMedia = () => narrow.removeEventListener('change', setNarrow)
  if (/Mac|iPhone|iPad|iPod/.test(navigator.platform)) sendShortcut.value = '⌘ + Enter'
  else shortcut.value = 'Ctrl K'
  document.addEventListener('keydown', onKey, true)
})
watch(locale, (value) => {
  try {
    localStorage.setItem(localeKey, value)
  } catch {
    // 浏览器禁用存储时仍可切换语言。
  }
})
onUnmounted(() => {
  cleanupMedia?.()
  document.removeEventListener('keydown', onKey, true)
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
            <LanguageToggle />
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
        <Conversation ref="thread" class="thread" :dark-mode="theme === 'dark'">
          <ConversationContent :id="prefix + '-thread'" ref="viewport">
            <template v-if="messages.length" #header>
              <div class="thread__intro">
                <h1 class="thread__title">{{ title }}</h1>
                <p class="thread__meta">{{ active.group }}</p>
              </div>
            </template>
            <ConversationEmpty
              v-if="!messages.length"
              title="今天想聊什么？"
              :suggestions="suggestions"
              @suggest="useSuggestion"
            />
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
        <PlaygroundComposer
          :key="active.id"
          ref="composer"
          v-model:draft="active.editor.draft"
          v-model:files="active.editor.files"
          v-model:mode="mode"
          v-model:model="model"
          :prefix="prefix"
          :has-title="Boolean(active.title)"
          :streaming="streaming"
          :error="error"
          :popup="popup"
          :popup-id="popupId"
          :upload-files="chat.prepareAttachments"
          :send-shortcut="sendShortcut"
          @send="send"
          @abort="abort"
          @toggle-menu="togglePopup"
          @close-menu="closePopup(true)"
        />
      </main>
    </div>

    <PlaygroundDialog
      ref="dialog"
      :sessions="sessions"
      :active-id="active.id"
      :shortcut="shortcut"
      :send-shortcut="sendShortcut"
      @select="selectSession($event, true)"
      @return-focus="viewport?.focus()"
    />
    <div class="toast" :class="{ 'toast--empty': !toast }" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped src="../../../markdown/preview/default-palette.css"></style>
<style scoped src="./playground.css"></style>
