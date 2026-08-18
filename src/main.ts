import { createApp } from 'vue'
import App from './App.vue'
import { autofocus } from '@/directives/autofocus'
import { clickOutside } from '@/directives/clickOutside'
import { registerErrorHandler } from '@/plugins/errorHandler'
import { registerPinia } from '@/plugins/pinia'
import router from '@/router'
import '@/assets/css/main.css'

const app = createApp(App)

registerErrorHandler(app)
registerPinia(app)
app.use(router)
app.directive('autofocus', autofocus)
app.directive('click-outside', clickOutside)
app.mount('#app')
