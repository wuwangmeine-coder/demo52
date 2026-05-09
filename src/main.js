import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import store from './store'

const app = createApp(App)

// Global error handler
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err)
  console.error('Error info:', info)
  console.error('Component:', instance)
}

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', event => {
  console.error('Unhandled promise rejection:', event.reason)
})

app.use(store)
app.use(router)

// Handle auth check errors gracefully
store.dispatch('auth/checkAuth')
  .catch(err => {
    console.warn('Auth check failed:', err)
  })
  .finally(() => {
    app.mount('#app')
  })