<template>
  <header class="consumer-header">
    <div class="header-container">
      <div class="header-left">
        <router-link to="/" class="logo-link">
          <img src="/photos/logo/logo-Epitome.png" alt="Epitome" class="logo-image" />
          <span class="logo-text">Epitome</span>
        </router-link>
      </div>

      <nav class="header-nav">
        <router-link to="/" class="nav-link" :class="{ active: isActive('/') }">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>Home</span>
        </router-link>
        <router-link to="/products" class="nav-link" :class="{ active: isActive('/products') }">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <span>Products</span>
        </router-link>
        <router-link to="/categories" class="nav-link" :class="{ active: isActive('/categories') }">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          <span>Categories</span>
        </router-link>
      </nav>

      <div class="header-center">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search products..."
            class="search-input"
            @keyup.enter="handleSearch"
          />
          <button v-if="searchQuery" class="clear-btn" @click="clearSearch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div class="header-right">
        <router-link to="/cart" class="cart-btn">
          <svg class="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span v-if="cartItemCount > 0" class="cart-badge">{{ cartItemCount }}</span>
        </router-link>

        <template v-if="!isAuthenticated">
          <router-link to="/login" class="auth-link">Log in</router-link>
          <router-link to="/register" class="register-btn">Register</router-link>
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
              <svg class="dropdown-icon" :class="{ 'is-open': isMenuOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <transition name="dropdown">
              <div v-if="isMenuOpen" class="dropdown-menu">
                <router-link to="/profile" class="menu-item" @click="closeMenu">
                  <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  Profile
                </router-link>
                <router-link to="/orders" class="menu-item" @click="closeMenu">
                  <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  My Orders
                </router-link>
                <router-link
                  v-if="isMerchant"
                  to="/merchant"
                  class="menu-item merchant-link"
                  @click="closeMenu"
                >
                  <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  Seller Center
                </router-link>
                <div class="menu-divider"></div>
                <button class="menu-item logout-btn" @click="handleLogout">
                  <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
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
import { useRouter, useRoute } from 'vue-router'
import { isMerchantRole } from '@/utils/auth'

const store = useStore()
const router = useRouter()
const route = useRoute()

const menuRef = ref(null)
const isMenuOpen = ref(false)
const searchQuery = ref('')

const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
const currentUser = computed(() => store.getters['auth/currentUser'])
const userRole = computed(() => store.getters['auth/userRole'])
const isMerchant = computed(() => isMerchantRole(userRole.value))
const cartItemCount = computed(() => store.getters['cart/itemCount'] || 0)

const isActive = (path) => {
  return route.path === path || route.path.startsWith(path + '/')
}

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

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/products', query: { q: searchQuery.value.trim() } })
  }
}

const clearSearch = () => {
  searchQuery.value = ''
}

const handleClickOutside = (event) => {
  if (menuRef.value && !menuRef.value.contains(event.target)) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.consumer-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  gap: 24px;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}

.logo-image {
  height: 36px;
  width: auto;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.nav-link:hover {
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.08);
}

.nav-link.active {
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.12);
}

.nav-icon {
  width: 18px;
  height: 18px;
}

.header-center {
  flex: 1;
  max-width: 480px;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 12px;
  padding: 0 12px;
  transition: all 0.2s ease;
}

.search-box:focus-within {
  background: #fff;
  box-shadow: 0 0 0 2px rgba(168, 123, 255, 0.3);
}

.search-icon {
  width: 18px;
  height: 18px;
  color: #999;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  padding: 10px 12px;
  font-size: 0.875rem;
  border: none;
  background: transparent;
  outline: none;
  color: #333;
}

.search-input::placeholder {
  color: #999;
}

.clear-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.clear-btn:hover {
  color: #666;
}

.clear-btn svg {
  width: 16px;
  height: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.cart-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #f5f5f5;
  color: #333;
  transition: all 0.2s ease;
}

.cart-btn:hover {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.cart-icon {
  width: 20px;
  height: 20px;
}

.cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 0.7rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-link {
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  text-decoration: none;
  transition: color 0.2s;
}

.auth-link:hover {
  color: #A87BFF;
}

.register-btn {
  padding: 8px 20px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.register-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 6px;
  background: #f5f5f5;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-btn:hover {
  background: #ebebeb;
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
  color: #333;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  color: #999;
  transition: transform 0.2s ease;
}

.dropdown-icon.is-open {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 200px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
  z-index: 100;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  font-size: 0.875rem;
  color: #333;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.menu-item:hover {
  background: #f9f9f9;
}

.menu-icon {
  width: 18px;
  height: 18px;
  color: #999;
}

.merchant-link {
  color: #A87BFF;
  font-weight: 500;
}

.merchant-link .menu-icon {
  color: #A87BFF;
}

.merchant-link:hover {
  background: rgba(168, 123, 255, 0.08);
}

.menu-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 4px 0;
}

.logout-btn {
  color: #e74c3c;
}

.logout-btn .menu-icon {
  color: #e74c3c;
}

.logout-btn:hover {
  background: #fef2f2;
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

@media (max-width: 1024px) {
  .header-nav {
    display: none;
  }
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 16px;
  }

  .header-center {
    display: none;
  }

  .logo-text {
    display: none;
  }

  .user-name {
    display: none;
  }

  .auth-link {
    display: none;
  }
}
</style>