<template>
  <header class="navbar" ref="navbarRef">
    <div class="navbar-container">
      <div class="navbar-logo">
        <router-link to="/" class="logo-link">
          <img src="/photos/logo/logo-Epitome.png" alt="Epitome Logo" class="logo-image">
          <span class="logo-text">Epitome</span>
        </router-link>
      </div>

      <nav class="navbar-links">
        <a href="#" class="navbar-link">Product</a>
        <a href="#" class="navbar-link">Pricing</a>
        <router-link to="/thanks" class="navbar-link">Thanks</router-link>
      </nav>

      <div class="navbar-buttons">
        <template v-if="!isAuthenticated">
          <router-link to="/login" class="btn btn-text">Log in</router-link>
          <router-link to="/register" class="btn btn-primary">Sign Up</router-link>
        </template>
        
        <template v-else>
          <div class="user-menu" ref="menuRef">
            <button class="user-btn" @click="toggleMenu">
              <img 
                :src="currentUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'" 
                alt="avatar" 
                class="user-avatar"
              />
              <span class="user-name">{{ currentUser?.nickname }}</span>
              <svg class="dropdown-icon" :class="{ 'is-open': isMenuOpen }" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
            
            <transition name="dropdown">
              <div v-if="isMenuOpen" class="dropdown-menu">
                <router-link 
                  v-if="isMerchant" 
                  to="/merchant" 
                  class="menu-item merchant-link"
                  @click="closeMenu"
                >
                  <span class="menu-icon">🏪</span>
                  Seller Center
                </router-link>
                <router-link to="/user/orders" class="menu-item" @click="closeMenu">
                  <span class="menu-icon">📋</span>
                  My Orders
                </router-link>
                <router-link to="/user/profile" class="menu-item" @click="closeMenu">
                  <span class="menu-icon">👤</span>
                  Profile
                </router-link>
                <div class="menu-divider"></div>
                <button class="menu-item logout-btn" @click="handleLogout">
                  <span class="menu-icon">🚪</span>
                  Log out
                </button>
              </div>
            </transition>
          </div>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { isMerchantRole } from '@/utils/auth'

const store = useStore()
const router = useRouter()

const navbarRef = ref(null)
const menuRef = ref(null)
const isMenuOpen = ref(false)

const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
const currentUser = computed(() => store.getters['auth/currentUser'])
const userRole = computed(() => store.getters['auth/userRole'])
const isMerchant = computed(() => isMerchantRole(userRole.value))

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

const closeMenu = () => {
  isMenuOpen.value = false
}

const handleLogout = () => {
  store.dispatch('auth/logout')
  closeMenu()
  router.push({ name: 'Home' })
}

const handleClickOutside = (event) => {
  if (menuRef.value && !menuRef.value.contains(event.target)) {
    closeMenu()
  }
}

const handleScroll = () => {
  const footer = document.querySelector('.footer')
  if (!footer || !navbarRef.value) return
  
  const footerTop = footer.offsetTop
  const scrollY = window.scrollY
  const windowHeight = window.innerHeight
  
  if (scrollY + windowHeight > footerTop - 200) {
    navbarRef.value.style.transform = 'translateY(-100%)'
    navbarRef.value.style.opacity = '0'
  } else {
    navbarRef.value.style.transform = 'translateY(0)'
    navbarRef.value.style.opacity = '1'
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 20px;
  left: 0;
  right: 0;
  background: transparent;
  z-index: 1000;
  padding: 0;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1000px;
  margin: 0 auto;
  padding: 0.75rem 2rem;
  border-radius: 9999px;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(8px);
}

.navbar-logo {
  display: flex;
  align-items: center;
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
}

.logo-image {
  height: 48px;
  width: auto;
}

.logo-text {
  font-size: 2rem;
  font-weight: 800;
  color: #000;
  margin: 0;
}

.navbar-links {
  display: flex;
  gap: 3rem;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.navbar-link {
  text-decoration: none;
  color: #000;
  font-size: 1.5rem;
  font-weight: 400;
  transition: all 0.3s ease;
  position: relative;
}

.navbar-link:hover {
  color: #000;
}

.navbar-link:hover::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  right: 0;
  height: 2px;
  background: #000;
}

.navbar-buttons {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.btn {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 9999px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
}

.btn-text {
  background: transparent;
  color: #333;
}

.btn-text:hover {
  background: #f5f5f5;
}

.btn-primary {
  background: #000;
  color: #fff;
}

.btn-primary:hover {
  background: #333;
  transform: translateY(-1px);
}

.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 9999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-btn:hover {
  background: rgba(255, 255, 255, 1);
  border-color: rgba(0, 0, 0, 0.2);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #000;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  color: #6b7280;
  transition: transform 0.2s ease;
}

.dropdown-icon.is-open {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 180px;
  background: #ffffff;
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  z-index: 100;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: #374151;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.menu-item:hover {
  background: #f9fafb;
  color: #000;
}

.menu-icon {
  font-size: 1rem;
}

.merchant-link {
  color: #A87BFF;
  font-weight: 500;
}

.merchant-link:hover {
  background: #faf5ff;
  color: #9670e8;
}

.menu-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 0.25rem 0;
}

.logout-btn {
  color: #ef4444;
}

.logout-btn:hover {
  background: #fef2f2;
  color: #dc2626;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 768px) {
  .navbar-links {
    display: none;
  }

  .navbar-container {
    padding: 0 1rem;
  }
  
  .user-name {
    display: none;
  }
}
</style>