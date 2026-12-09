import { computed, provide } from 'vue'
import type { InjectionKey, Ref } from 'vue'

interface PromptInputState {
  draft: Ref<string>
  streaming: Ref<boolean>
  disabled: Ref<boolean>
  submission: 'form' | 'manual'
  hasContent?: () => boolean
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
  const canSend = computed(
    () => !streaming.value && !disabled.value && (state.hasContent?.() ?? !!draft.value.trim()),
  )

  function submit() {
    if (!canSend.value) return
    send(draft.value)
  }

  function abort() {
    if (streaming.value) stop()
  }

  provide(promptInputKey, { ...state, canSend, submit, abort })
  return { submit }
}
