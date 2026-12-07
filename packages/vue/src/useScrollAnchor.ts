import { computed, ref, watch } from 'vue'
import type { InjectionKey } from 'vue'

export function useScrollAnchor(autoScroll: () => boolean) {
  const viewport = ref<HTMLElement | null>(null)
  const content = ref<HTMLElement | null>(null)
  const atBottom = ref(true)

  function measure() {
    const node = viewport.value
    atBottom.value = !node || node.scrollHeight - node.scrollTop - node.clientHeight <= 50
  }

  function scrollToBottom() {
    const node = viewport.value
    if (node) node.scrollTop = node.scrollHeight
    atBottom.value = true
  }

  function follow() {
    if (autoScroll() && atBottom.value) scrollToBottom()
    else measure()
  }

  function scrollToTop() {
    if (viewport.value) viewport.value.scrollTop = 0
    measure()
  }

  watch(
    [viewport, content],
    ([node, inner], _, onCleanup) => {
      if (!node || !inner) return
      let height = inner.offsetHeight
      let viewportWidth = node.clientWidth
      let viewportHeight = node.clientHeight
      const observer =
        typeof ResizeObserver === 'undefined'
          ? undefined
          : new ResizeObserver(() => {
              // The initial observation must leave preloaded conversations at the top.
              const changed = inner.offsetHeight !== height
              const resized =
                viewportWidth !== node.clientWidth || viewportHeight !== node.clientHeight
              height = inner.offsetHeight
              viewportWidth = node.clientWidth
              viewportHeight = node.clientHeight
              if (changed && (!resized || node.scrollTop > 0)) follow()
              else measure()
            })
      node.addEventListener('scroll', measure, { passive: true })
      observer?.observe(node)
      observer?.observe(inner)
      measure()
      onCleanup(() => {
        observer?.disconnect()
        node.removeEventListener('scroll', measure)
      })
    },
    { flush: 'post' },
  )

  return {
    viewport,
    content,
    atBottom: computed(() => atBottom.value),
    scrollToTop,
    scrollToBottom,
    follow,
  }
}

export const scrollAnchorKey: InjectionKey<ReturnType<typeof useScrollAnchor>> =
  Symbol('conversation')
