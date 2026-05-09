<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import FloatingInput from '@/components/common/FloatingInput.vue'
import { isMerchantRole } from '@/utils/auth'

const store = useStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

const clearForm = () => {
  email.value = ''
  password.value = ''
  errorMessage.value = ''
}

onMounted(() => {
  clearForm()
  nextTick(() => {
    clearForm()
  })
  setTimeout(() => {
    clearForm()
  }, 100)
  setTimeout(() => {
    clearForm()
  }, 500)
})

const emailRules = [
  { validator: (v) => !!v, message: 'Email is required' },
  { validator: (v) => /.+@.+\..+/.test(v), message: 'Invalid email format' }
]

const passwordRules = [
  { validator: (v) => !!v, message: 'Password is required' },
  { validator: (v) => v.length >= 6, message: 'Password must be at least 6 characters' }
]

const isFormValid = computed(() => {
  return email.value && 
         /.+@.+\..+/.test(email.value) && 
         password.value && 
         password.value.length >= 6
})

const handleLogin = async () => {
  if (!isFormValid.value) return
  
  errorMessage.value = ''
  isLoading.value = true
  
  try {
    const result = await store.dispatch('auth/login', {
      email: email.value,
      password: password.value
    })
    
    if (result.success) {
      const redirect = router.currentRoute.value.query.redirect
      if (redirect) {
        router.push(redirect)
      } else if (isMerchantRole(result.user.role)) {
        router.push({ name: 'MerchantDashboard' })
      } else {
        const username = result.user.nickname || 'user'
        router.push({ name: 'UserOrders', params: { username } })
      }
    } else {
      errorMessage.value = result.message || 'Login failed'
    }
  } catch (error) {
    errorMessage.value = error.message || 'Login failed'
  } finally {
    isLoading.value = false
  }
}

const goToRegister = () => {
  router.push({ name: 'Register' })
}
</script>

<template>
  <div class="login-form">
    <h2 class="form-title">Log in</h2>
    
    <form @submit.prevent="handleLogin" class="form" autocomplete="off">
      <FloatingInput
        v-model="email"
        type="email"
        name="email-new"
        label="Email Address"
        :rules="emailRules"
        autocomplete="new-password"
      />
      
      <FloatingInput
        v-model="password"
        type="password"
        name="password-new"
        label="Password"
        :rules="passwordRules"
        autocomplete="new-password"
      />
      
      <div class="forgot-password">
        <a href="#" class="forgot-link">Forgot Password?</a>
      </div>
      
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
      
      <button 
        type="submit" 
        class="submit-btn"
        :disabled="!isFormValid || isLoading"
      >
        {{ isLoading ? 'Logging in...' : 'Log in' }}
      </button>
    </form>
    
    <div class="divider">
      <span class="divider-line"></span>
      <span class="divider-text">or</span>
      <span class="divider-line"></span>
    </div>
    
    <div class="social-login">
      <button class="social-btn google" type="button">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>
    </div>
    
    <p class="register-link">
      Don't have an account?
      <a href="#" @click.prevent="goToRegister">Sign up</a>
    </p>
  </div>
</template>

<style scoped>
.login-form {
  width: 100%;
  max-width: 420px;
  padding: 2rem;
  background: #ffffff;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.form-title {
  text-align: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: #000;
  margin-bottom: 1.5rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.forgot-password {
  text-align: right;
  margin-top: -0.5rem;
}

.forgot-link {
  color: #A87BFF;
  font-size: 0.875rem;
  text-decoration: none;
}

.forgot-link:hover {
  text-decoration: underline;
}

.error-message {
  color: #ef4444;
  font-size: 0.875rem;
  text-align: center;
  padding: 0.5rem;
  background: #fef2f2;
  border-radius: 0.5rem;
}

.submit-btn {
  width: 100%;
  padding: 0.875rem 1rem;
  background: #A87BFF;
  color: #000;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 0.5rem;
}

.submit-btn:hover:not(:disabled) {
  background: #9670e8;
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.divider {
  display: flex;
  align-items: center;
  margin: 1.5rem 0;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.divider-text {
  padding: 0 1rem;
  color: #9ca3af;
  font-size: 0.875rem;
}

.social-login {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.social-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s ease;
}

.social-btn:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.register-link {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.register-link a {
  color: #A87BFF;
  font-weight: 500;
  text-decoration: none;
}

.register-link a:hover {
  text-decoration: underline;
}
</style>
