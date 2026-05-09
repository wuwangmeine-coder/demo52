<script setup>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import FloatingInput from '@/components/common/FloatingInput.vue'
import { isMerchantRole } from '@/utils/auth'

const store = useStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const nickname = ref('')
const role = ref('CONSUMER')
const errorMessage = ref('')
const isLoading = ref(false)

const emailRules = [
  { validator: (v) => !!v, message: 'Email is required' },
  { validator: (v) => /.+@.+\..+/.test(v), message: 'Invalid email format' }
]

const passwordRules = [
  { validator: (v) => !!v, message: 'Password is required' },
  { validator: (v) => v.length >= 6, message: 'Password must be at least 6 characters' }
]

const confirmPasswordRules = [
  { validator: (v) => !!v, message: 'Please confirm your password' },
  { validator: (v) => v === password.value, message: 'Passwords do not match' }
]

const nicknameRules = [
  { validator: (v) => !!v, message: 'Nickname is required' },
  { validator: (v) => v.length >= 2, message: 'Nickname must be at least 2 characters' }
]

const isFormValid = computed(() => {
  return email.value && 
         /.+@.+\..+/.test(email.value) && 
         password.value && 
         password.value.length >= 6 &&
         confirmPassword.value === password.value &&
         nickname.value &&
         nickname.value.length >= 2
})

const handleRegister = async () => {
  if (!isFormValid.value) return
  
  errorMessage.value = ''
  isLoading.value = true
  
  try {
    const result = await store.dispatch('auth/register', {
      email: email.value,
      password: password.value,
      nickname: nickname.value,
      role: role.value
    })
    
    if (result.success) {
      if (isMerchantRole(result.user.role)) {
        router.push({ name: 'MerchantDashboard' })
      } else {
        const username = result.user.nickname || 'user'
        router.push({ name: 'UserOrders', params: { username } })
      }
    } else {
      errorMessage.value = result.message || 'Registration failed'
    }
  } catch (error) {
    errorMessage.value = error.message || 'Registration failed'
  } finally {
    isLoading.value = false
  }
}

const goToLogin = () => {
  router.push({ name: 'Login' })
}
</script>

<template>
  <div class="register-form">
    <h2 class="form-title">Sign Up</h2>
    
    <form @submit.prevent="handleRegister" class="form">
      <FloatingInput
        v-model="email"
        type="email"
        name="email"
        label="Email Address"
        :rules="emailRules"
      />
      
      <FloatingInput
        v-model="nickname"
        type="text"
        name="nickname"
        label="Nickname"
        :rules="nicknameRules"
      />
      
      <FloatingInput
        v-model="password"
        type="password"
        name="password"
        label="Password"
        :rules="passwordRules"
      />
      
      <FloatingInput
        v-model="confirmPassword"
        type="password"
        name="confirmPassword"
        label="Confirm Password"
        :rules="confirmPasswordRules"
      />
      
      <div class="role-selector">
        <label class="role-label">Select Role</label>
        <div class="role-options">
          <label class="role-option" :class="{ active: role === 'CONSUMER' }">
            <input 
              type="radio" 
              v-model="role" 
              value="CONSUMER"
              class="role-radio"
            />
            <span class="role-icon">🛒</span>
            <span class="role-text">Consumer</span>
            <span class="role-desc">Browse & shop products</span>
          </label>
          
          <label class="role-option" :class="{ active: role === 'MERCHANT' }">
            <input 
              type="radio" 
              v-model="role" 
              value="MERCHANT"
              class="role-radio"
            />
            <span class="role-icon">🏪</span>
            <span class="role-text">Merchant</span>
            <span class="role-desc">Open store & manage products</span>
          </label>
        </div>
      </div>
      
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>
      
      <button 
        type="submit" 
        class="submit-btn"
        :disabled="!isFormValid || isLoading"
      >
        {{ isLoading ? 'Creating account...' : 'Sign Up' }}
      </button>
    </form>
    
    <p class="login-link">
      Already have an account?
      <a href="#" @click.prevent="goToLogin">Log in</a>
    </p>
  </div>
</template>

<style scoped>
.register-form {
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

.role-selector {
  margin-top: 0.5rem;
}

.role-label {
  display: block;
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.75rem;
  font-weight: 500;
}

.role-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.role-option {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.role-option:hover {
  border-color: #A87BFF;
  background: #faf5ff;
}

.role-option.active {
  border-color: #A87BFF;
  background: #faf5ff;
}

.role-radio {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.role-icon {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
}

.role-text {
  font-size: 0.875rem;
  font-weight: 600;
  color: #000;
  margin-bottom: 0.25rem;
}

.role-desc {
  font-size: 0.75rem;
  color: #6b7280;
  text-align: center;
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

.login-link {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.login-link a {
  color: #A87BFF;
  font-weight: 500;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
