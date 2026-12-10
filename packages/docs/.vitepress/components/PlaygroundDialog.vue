<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useAiChatI18n } from '@ai-chat/vue'
import PlaygroundIcon from './PlaygroundIcon.vue'
import type { Session } from '../utils/playground-sessions'

type Dialog = 'search' | 'shortcuts'

const props = defineProps<{
  sessions: readonly Session[]
  sessionTitle: (session: Session) => string
  activeId: string
  shortcut: string
  sendShortcut: string
}>()
const emit = defineEmits<{
  select: [session: Session]
  'return-focus': []
}>()

const { t } = useAiChatI18n()
const dialog = ref<HTMLDialogElement | null>(null)
const queryInput = ref<HTMLInputElement | null>(null)
const closeDialogButton = ref<HTMLButtonElement | null>(null)
const dialogKind = ref<Dialog>('search')
const query = ref('')
const matches = computed(() => {
  const term = query.value.trim().toLowerCase()
  return props.sessions.filter((session) =>
    props.sessionTitle(session).toLowerCase().includes(term),
  )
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
    :aria-label="t(dialogKind === 'search' ? 'playground.search' : 'playground.shortcuts')"
    @cancel.prevent="closeDialog()"
  >
    <div class="search__field">
      <template v-if="dialogKind === 'search'">
        <PlaygroundIcon name="search" />
        <input
          ref="queryInput"
          v-model="query"
          type="search"
          :aria-label="t('playground.searchTitle')"
          :placeholder="t('playground.searchPlaceholder')"
          @keydown.enter.prevent="matches.length && closeDialog(matches[0])"
        />
      </template>
      <strong v-else class="dialog-title">{{ t('playground.shortcuts') }}</strong>
      <button
        ref="closeDialogButton"
        class="button button--square"
        type="button"
        :aria-label="t('playground.closeDialog')"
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
        :title="sessionTitle(session)"
        :aria-current="activeId === session.id ? 'true' : undefined"
        @click="closeDialog(session)"
      >
        <PlaygroundIcon name="chat" /><span>{{ sessionTitle(session) }}</span>
      </button>
      <p v-if="!matches.length" role="status">{{ t('playground.noMatches') }}</p>
    </div>
    <ul v-else class="shortcuts">
      <li>
        <kbd>{{ shortcut }}</kbd> {{ t('playground.search') }}
      </li>
      <li><kbd>Enter</kbd> {{ t('playground.newline') }}</li>
      <li>
        <kbd>{{ sendShortcut }}</kbd> {{ t('promptInput.send') }}
      </li>
      <li><kbd>Esc</kbd> {{ t('playground.dismiss') }}</li>
    </ul>
  </dialog>
</template>

<style scoped src="./playground-dialog.css"></style>
