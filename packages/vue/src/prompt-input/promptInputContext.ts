import { computed, provide } from 'vue'
import type { InjectionKey, Ref } from 'vue'

interface PromptInputState {
  draft: Ref<string>
  streaming: Ref<boolean>
  disabled: Ref<boolean>
  submission: 'form' | 'manual'
}

export const promptInputKey: InjectionKey<
  PromptInputState & {
    canSend: Ref<boolean>
    submit: () => void
    abort: () => void
  }
> = Symbol('prompt-input')

export function providePromptInput(
  state: PromptInputState,
  send: (text: string) => void,
  stop: () => void,
) {
  const { draft, streaming, disabled } = state
  const canSend = computed(() => !!draft.value.trim() && !streaming.value && !disabled.value)

  function submit() {
    if (!canSend.value) return
    const text = draft.value.trim()
    draft.value = ''
    send(text)
  }

  function abort() {
    if (streaming.value) stop()
  }

  provide(promptInputKey, { ...state, canSend, submit, abort })
  return { submit }
}
