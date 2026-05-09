<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import LoginForm from '@/components/auth/LoginForm.vue'

const router = useRouter()
const store = useStore()

onMounted(async () => {
  await store.dispatch('auth/checkAuth')
})
</script>

<template>
  <div class="login-page">
    <div class="login-container">
      <LoginForm />
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background-color: #fffefe;
  background-image: 
    linear-gradient(rgba(0, 0, 0, 0.15) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.15) 1px, transparent 1px);
  background-size: 30px 30px;
}

.login-container {
  width: 100%;
  max-width: 460px;
}
</style>
