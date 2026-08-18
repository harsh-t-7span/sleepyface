import type { App } from 'vue'
import { logError } from '@/utils/logger'

export function registerErrorHandler(app: App) {
  app.config.errorHandler = (error, _instance, info) => {
    logError(`vue:${info}`, error)
  }
}
