import type { Attachment } from '@ai-chat/core'
import type { InjectionKey, Ref } from 'vue'

export interface PromptInputFile {
  readonly id: string
  readonly file: File
}

export type PromptInputUploader = (
  files: readonly PromptInputFile[],
  options: { signal: AbortSignal },
) => Promise<readonly Attachment[]>

export type PromptInputFileValidator = (
  file: File,
  staged: readonly PromptInputFile[],
) => string | undefined

export const promptInputFilesKey: InjectionKey<{
  files: Ref<PromptInputFile[]>
  enabled: Ref<boolean>
  disabled: Ref<boolean>
  addFiles: (files: readonly File[]) => void
  removeFile: (id: string) => void
}> = Symbol('prompt-input-files')
