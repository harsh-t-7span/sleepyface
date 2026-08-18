import { createPinia } from 'pinia'
import type { App } from 'vue'

export function registerPinia(app: App) {
  app.use(createPinia())
}
