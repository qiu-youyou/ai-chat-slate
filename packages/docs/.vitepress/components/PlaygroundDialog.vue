<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import PlaygroundIcon from './PlaygroundIcon.vue'
import type { Session } from '../utils/playground-sessions'

type Dialog = 'search' | 'shortcuts'

const props = defineProps<{
  sessions: readonly Session[]
  activeId: string
  shortcut: string
  sendShortcut: string
}>()
const emit = defineEmits<{
  select: [session: Session]
  'return-focus': []
}>()

const dialog = ref<HTMLDialogElement | null>(null)
const queryInput = ref<HTMLInputElement | null>(null)
const closeDialogButton = ref<HTMLButtonElement | null>(null)
const dialogKind = ref<Dialog>('search')
const query = ref('')
const matches = computed(() => {
  const term = query.value.trim().toLowerCase()
  return props.sessions.filter((session) => session.title.toLowerCase().includes(term))
})
let trigger: HTMLElement | null = null

function isOpen() {
  return dialog.value?.open ?? false
}

async function open(kind: Dialog, opener: HTMLElement | null) {
  if (isOpen()) return
  trigger = opener
  query.value = ''
  dialogKind.value = kind
  await nextTick()
  if (isOpen()) return
  dialog.value?.showModal()
  if (dialogKind.value === 'search') queryInput.value?.focus()
  else closeDialogButton.value?.focus()
}

function closeDialog(session?: Session) {
  dialog.value?.close()
  // Native dialog restores the opener before we move focus into a selected thread.
  const opener = trigger
  trigger = null
  if (session) emit('select', session)
  else if (opener?.clientWidth) opener.focus()
  else if (opener) emit('return-focus')
}

defineExpose({ open, close: closeDialog, isOpen })
</script>

<template>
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
        :aria-current="activeId === session.id ? 'true' : undefined"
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
      <li><kbd>Enter</kbd> 换行</li>
      <li>
        <kbd>{{ sendShortcut }}</kbd> 发送消息
      </li>
      <li><kbd>Esc</kbd> 关闭弹窗、菜单或抽屉</li>
    </ul>
  </dialog>
</template>

<style scoped src="./playground-dialog.css"></style>
