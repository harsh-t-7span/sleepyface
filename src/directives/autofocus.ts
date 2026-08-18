import type { Directive } from 'vue'

export const autofocus: Directive<HTMLElement, boolean | undefined> = {
  mounted(el, binding) {
    if (binding.value === false) {
      return
    }

    el.focus()
  },
}
