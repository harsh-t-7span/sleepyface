import type { Directive } from 'vue'

type ClickOutsideHandler = (event: MouseEvent) => void

export const clickOutside: Directive<HTMLElement, ClickOutsideHandler> = {
  mounted(el, binding) {
    const listener = (event: Event) => {
      if (!(event instanceof MouseEvent)) {
        return
      }

      const target = event.target
      if (!(target instanceof Node) || el.contains(target)) {
        return
      }

      binding.value(event)
    }

    document.addEventListener('mousedown', listener)
    ;(el as HTMLElement & { __clickOutside?: EventListener }).__clickOutside = listener
  },
  unmounted(el) {
    const listener = (el as HTMLElement & { __clickOutside?: EventListener }).__clickOutside
    if (listener) {
      document.removeEventListener('mousedown', listener)
    }
  },
}
