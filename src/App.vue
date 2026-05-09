<template>
  <n-config-provider>
    <n-message-provider>
      <n-dialog-provider>
        <div class="app">
          <router-view />
        </div>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { NConfigProvider, NMessageProvider, NDialogProvider } from 'naive-ui'

const store = useStore()
let pollingInterval = null

onMounted(() => {
  // Establish a regular polling mechanism to update inventory and notifications
  pollingInterval = setInterval(() => {
    store.dispatch('notifications/pollUpdates')
  }, 10000) // Poll every 10 seconds (adjust as needed)
})

onUnmounted(() => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
  }
})
</script>

<style>
@import './assets/styles/global.css';
</style>