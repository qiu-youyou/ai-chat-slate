import { nextTick, onMounted, onUnmounted, ref } from 'vue'

export type PlaygroundMenu = 'attach' | 'mode' | 'model' | 'options'

export function usePlaygroundMenu(prefix: string) {
  const popup = ref<PlaygroundMenu>()
  let trigger: HTMLElement | null = null

  function popupId(name: PlaygroundMenu) {
    return prefix + '-' + name
  }

  async function togglePopup(name: PlaygroundMenu, event: MouseEvent) {
    if (popup.value === name) {
      closePopup(true)
      return
    }
    trigger = event.currentTarget as HTMLElement
    popup.value = name
    await nextTick()
    if (popup.value === name) {
      document.getElementById(popupId(name))?.querySelector('button')?.focus()
    }
  }

  function closePopup(restoreFocus = false) {
    if (!popup.value) return
    popup.value = undefined
    if (restoreFocus) trigger?.focus()
    trigger = null
  }

  function onOutside(event: Event) {
    if (!popup.value || !(event.target instanceof Node)) return
    const panel = document.getElementById(popupId(popup.value))
    if (!panel?.contains(event.target) && !trigger?.contains(event.target)) closePopup()
  }

  onMounted(() => {
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
  })
  onUnmounted(() => {
    document.removeEventListener('pointerdown', onOutside)
    document.removeEventListener('focusin', onOutside)
  })

  return { popup, popupId, togglePopup, closePopup, getTrigger: () => trigger }
}
