import type { InjectionKey, Ref } from 'vue'

export const promptInputKey: InjectionKey<{
  draft: Ref<string>
  streaming: Ref<boolean>
  disabled: Ref<boolean>
  canSend: Ref<boolean>
  submit: () => void
  abort: () => void
}> = Symbol('prompt-input')
