import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

// Verify crossOriginIsolated state
if (window.crossOriginIsolated) {
  console.log('✓ crossOriginIsolated: true')
  console.log('✓ SharedArrayBuffer available:', typeof SharedArrayBuffer !== 'undefined')
} else {
  console.warn('⚠ crossOriginIsolated: false - Service worker may not be active')
  console.warn('⚠ SharedArrayBuffer may not be available')
}

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.mount('#app')

