<template>
  <header class="consumer-topbar" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
    <div class="topbar-container">
      <div class="topbar-left">
        <button class="mobile-menu-btn" @click="toggleMobileSidebar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div class="page-info">
          <h1 class="page-title">{{ pageTitle }}</h1>
        </div>
      </div>

      <div class="topbar-right">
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
          />
        </div>

        <button class="notification-btn" @click="toggleNotifications">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span v-if="unreadNotifications > 0" class="notification-badge">{{ unreadNotifications }}</span>
        </button>

        <transition name="dropdown">
          <div v-if="showNotifications" class="notification-dropdown">
            <div class="dropdown-header">
              <h4>Notifications</h4>
              <button class="mark-read-btn">Mark all as read</button>
            </div>
            <div class="notification-list">
              <div
                v-for="notification in notifications"
                :key="notification.id"
                class="notification-item"
                :class="{ unread: !notification.read }"
              >
                <div class="notification-icon" :class="notification.type">
                  <svg v-if="notification.type === 'order'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <svg v-else-if="notification.type === 'promotion'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div class="notification-content">
                  <p class="notification-text">{{ notification.text }}</p>
                  <span class="notification-time">{{ notification.time }}</span>
                </div>
              </div>
            </div>
            <router-link :to="`/${username}/notifications`" class="view-all-link">
              View all notifications
            </router-link>
          </div>
        </transition>

        <div class="user-menu" ref="menuRef">
          <button class="user-btn" @click="toggleMenu">
            <img
              :src="currentUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'"
              alt="avatar"
              class="user-avatar"
            />
            <div class="user-info">
              <span class="user-name">{{ currentUser?.nickname || 'User' }}</span>
              <span class="user-role">Member</span>
            </div>
            <svg class="dropdown-icon" :class="{ 'is-open': isMenuOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <transition name="dropdown">
            <div v-if="isMenuOpen" class="dropdown-menu">
              <router-link :to="`/${username}/profile`" class="menu-item" @click="closeMenu">
                <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Profile
              </router-link>
              <router-link :to="`/${username}/settings`" class="menu-item" @click="closeMenu">
                <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                Settings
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
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'

const store = useStore()
const router = useRouter()
const route = useRoute()

const isSidebarCollapsed = computed(() => store.getters['ui/isConsumerSidebarCollapsed'])

const menuRef = ref(null)
const isMenuOpen = ref(false)
const showNotifications = ref(false)
const searchQuery = ref('')

const currentUser = computed(() => store.getters['auth/currentUser'])
const username = computed(() => currentUser.value?.nickname || 'user')

const pageTitles = {
  'orders': 'My Orders',
  'assets': 'My Assets',
  'addresses': 'My Addresses',
  'notifications': 'Notifications',
  'profile': 'Profile',
  'settings': 'Settings',
  'favorites': 'Favorites'
}

const pageTitle = computed(() => {
  const pathSegments = route.path.split('/').filter(Boolean)
  if (pathSegments.length === 1) {
    return 'Account'
  }
  return pageTitles[pathSegments[1]] || 'Account'
})

const notifications = ref([
  { id: 1, type: 'order', text: 'Your order #ORD-2024-001 has been shipped', time: '2 hours ago', read: false },
  { id: 2, type: 'promotion', text: 'Flash sale! 50% off on selected items', time: '5 hours ago', read: false },
  { id: 3, type: 'order', text: 'Your order #ORD-2024-002 is pending payment', time: '1 day ago', read: true }
])

const unreadNotifications = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
  if (isMenuOpen.value) {
    showNotifications.value = false
  }
}

const closeMenu = () => {
  isMenuOpen.value = false
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  if (showNotifications.value) {
    isMenuOpen.value = false
  }
}

const toggleMobileSidebar = () => {
  window.dispatchEvent(new CustomEvent('toggle-consumer-sidebar'))
}

const handleLogout = () => {
  store.dispatch('auth/logout')
  router.push({ name: 'Home' })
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
.consumer-topbar {
  position: fixed;
  top: 0;
  left: 260px;
  right: 0;
  height: 64px;
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  z-index: 50;
  transition: left 0.3s ease;
}

.consumer-topbar.sidebar-collapsed {
  left: 72px;
}

.topbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 24px;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.mobile-menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: none;
  border: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.mobile-menu-btn:hover {
  background: #f5f5f5;
}

.mobile-menu-btn svg {
  width: 20px;
  height: 20px;
  color: #666;
}

.page-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  position: relative;
  width: 280px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #999;
}

.search-input {
  width: 100%;
  height: 40px;
  padding: 0 16px 0 40px;
  font-size: 0.875rem;
  color: #333;
  background: #f5f5f5;
  border: 1px solid transparent;
  border-radius: 8px;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  background: #fff;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.search-input::placeholder {
  color: #999;
}

.notification-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: none;
  border: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.notification-btn:hover {
  background: #f5f5f5;
}

.notification-btn svg {
  width: 20px;
  height: 20px;
  color: #666;
}

.notification-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #fff;
  background: #ef4444;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 320px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.dropdown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.dropdown-header h4 {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.mark-read-btn {
  font-size: 0.75rem;
  color: #A87BFF;
  background: none;
  border: none;
  cursor: pointer;
}

.mark-read-btn:hover {
  text-decoration: underline;
}

.notification-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.notification-item:hover {
  background: #fafafa;
}

.notification-item.unread {
  background: rgba(168, 123, 255, 0.05);
}

.notification-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  flex-shrink: 0;
}

.notification-icon.order {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.notification-icon.promotion {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.notification-icon.info {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.notification-icon svg {
  width: 18px;
  height: 18px;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-text {
  font-size: 0.8125rem;
  color: #333;
  margin: 0 0 4px 0;
  line-height: 1.4;
}

.notification-time {
  font-size: 0.6875rem;
  color: #999;
}

.view-all-link {
  display: block;
  padding: 12px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #A87BFF;
  text-align: center;
  text-decoration: none;
  border-top: 1px solid #f0f0f0;
  transition: background 0.2s ease;
}

.view-all-link:hover {
  background: #fafafa;
}

.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px 6px 6px;
  background: none;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.user-btn:hover {
  background: #f5f5f5;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1a1a1a;
}

.user-role {
  font-size: 0.6875rem;
  color: #999;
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
  min-width: 180px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 16px;
  font-size: 0.875rem;
  color: #666;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.menu-item:hover {
  background: #fafafa;
  color: #333;
}

.menu-icon {
  width: 18px;
  height: 18px;
  color: #999;
}

.menu-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 4px 0;
}

.logout-btn {
  color: #ef4444;
}

.logout-btn:hover {
  background: #fef2f2;
  color: #dc2626;
}

.logout-btn .menu-icon {
  color: #ef4444;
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
  .consumer-topbar {
    left: 72px;
  }

  .search-box {
    width: 200px;
  }
}

@media (max-width: 768px) {
  .consumer-topbar {
    left: 72px;
  }

  .mobile-menu-btn {
    display: flex;
  }

  .search-box {
    display: none;
  }

  .user-info {
    display: none;
  }

  .user-btn {
    padding: 6px;
    border-radius: 50%;
  }
}
</style>
