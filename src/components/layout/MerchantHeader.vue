<template>
  <header class="merchant-header" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
    <div class="header-container">
      <div class="header-left">
        <button class="mobile-menu-btn" @click="toggleMobileSidebar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div class="page-info">
          <h1 class="page-title">{{ pageTitle }}</h1>
          <nav class="breadcrumb" v-if="breadcrumbs.length > 0">
            <template v-for="(crumb, index) in breadcrumbs" :key="index">
              <router-link v-if="crumb.path" :to="crumb.path" class="breadcrumb-link">
                {{ crumb.label }}
              </router-link>
              <span v-else class="breadcrumb-current">{{ crumb.label }}</span>
              <span v-if="index < breadcrumbs.length - 1" class="breadcrumb-separator">/</span>
            </template>
          </nav>
        </div>
      </div>

      <div class="header-right">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search..."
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
              <button class="mark-read-btn" :disabled="!unreadNotifications" @click="markAllAsRead">
                Mark all as read
              </button>
            </div>
            <div class="notification-list">
              <div v-if="notificationsLoading" class="notification-empty-state">
                Loading messages...
              </div>
              <div v-else-if="!notifications.length" class="notification-empty-state">
                No messages yet
              </div>
              <div
                v-else
                v-for="notification in dropdownNotifications"
                :key="notification.id"
                class="notification-item"
                :class="{ unread: !notification.isRead }"
                @click="handleNotificationClick(notification)"
              >
                <div class="notification-icon" :class="getNotificationType(notification)">
                  <svg v-if="getNotificationType(notification) === 'order'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <svg v-else-if="getNotificationType(notification) === 'message'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div class="notification-content">
                  <p class="notification-text">{{ buildNotificationText(notification) }}</p>
                  <span class="notification-time">{{ formatNotificationTime(notification.createdAt) }}</span>
                </div>
              </div>
            </div>
            <router-link to="/merchant/notifications" class="view-all-link">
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
              <span class="user-name">{{ currentUser?.nickname || 'Merchant' }}</span>
              <span class="user-role">Seller</span>
            </div>
            <svg class="dropdown-icon" :class="{ 'is-open': isMenuOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <transition name="dropdown">
            <div v-if="isMenuOpen" class="dropdown-menu">
              <router-link to="/merchant/settings" class="menu-item" @click="closeMenu">
                <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                Settings
              </router-link>
              <div class="menu-divider"></div>
              <router-link to="/" class="menu-item" @click="closeMenu">
                <svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Back to Store
              </router-link>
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
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'
import api from '@/api'

const emit = defineEmits(['toggle-mobile-sidebar'])

const store = useStore()
const router = useRouter()
const route = useRoute()

const isSidebarCollapsed = computed(() => store.getters['ui/isMerchantSidebarCollapsed'])

const menuRef = ref(null)
const isMenuOpen = ref(false)
const showNotifications = ref(false)
const searchQuery = ref('')

const currentUser = computed(() => store.getters['auth/currentUser'])
const merchantId = computed(() => currentUser.value?.id ?? null)

const pageTitles = {
  '/merchant': 'Dashboard',
  '/merchant/orders': 'Orders',
  '/merchant/notifications': 'Messages',
  '/merchant/products': 'Product List',
  '/merchant/products/new': 'Add Product',
  '/merchant/inventory': 'Inventory',
  '/merchant/inventory/alerts': 'Low Stock',
  '/merchant/marketing': 'Marketing',
  '/merchant/marketing/coupons': 'Coupons',
  '/merchant/customers': 'Customers',
  '/merchant/customers/groups': 'Customer Groups',
  '/merchant/settings': 'Store Settings',
  '/merchant/settings/shipping': 'Shipping',
  '/merchant/settings/payment': 'Payment',
  '/merchant/settings/finance': 'Finance'
}

const pageTitle = computed(() => {
  return pageTitles[route.path] || 'Dashboard'
})

const breadcrumbs = computed(() => {
  const crumbs = []
  if (route.path !== '/merchant') {
    crumbs.push({ label: 'Dashboard', path: '/merchant' })
    crumbs.push({ label: pageTitle.value, path: null })
  }
  return crumbs
})

const notificationsLoading = ref(false)
const notifications = ref([])
const unreadNotifications = computed(() => notifications.value.filter(notification => !notification.isRead).length)
const dropdownNotifications = computed(() => notifications.value.slice(0, 5))

const toggleMobileSidebar = () => {
  emit('toggle-mobile-sidebar')
}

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
    fetchNotifications()
  }
}

const getNotificationType = (notification) => {
  const type = String(notification?.type || '').toUpperCase()

  if (type === 'NEW_ORDER') {
    return 'order'
  }

  if (type === 'MESSAGE') {
    return 'message'
  }

  return 'alert'
}

const buildNotificationText = (notification) => {
  const consumerName = notification?.consumer?.nickname || 'Customer'
  const productName = notification?.productName || 'product'
  const orderId = notification?.order?.id || ''
  const orderSuffix = orderId ? ` (${orderId})` : ''

  return `${consumerName} placed an order for ${productName}${orderSuffix}`
}

const formatNotificationTime = (dateString) => {
  if (!dateString) {
    return ''
  }

  const createdAt = new Date(dateString)
  const now = new Date()
  const diffMs = now - createdAt

  if (Number.isNaN(createdAt.getTime())) {
    return ''
  }

  const diffMinutes = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMinutes < 1) return 'Just now'
  if (diffMinutes < 60) return `${diffMinutes} min ago`
  if (diffHours < 24) return `${diffHours} h ago`
  if (diffDays < 7) return `${diffDays} d ago`

  return createdAt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: createdAt.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  })
}

const fetchNotifications = async () => {
  if (!merchantId.value) {
    notifications.value = []
    return
  }

  notificationsLoading.value = true
  try {
    const response = await api.get(`/merchant/notifications?merchantId=${merchantId.value}`)
    notifications.value = response.success ? (response.data || []) : []
  } catch (error) {
    console.error('Failed to load merchant notifications:', error)
    notifications.value = []
  } finally {
    notificationsLoading.value = false
  }
}

const handleNotificationClick = async (notification) => {
  if (!merchantId.value) {
    return
  }

  try {
    if (!notification.isRead) {
      await api.put(`/merchant/notifications/${notification.id}/read?merchantId=${merchantId.value}`)
      notification.isRead = true
    }
  } catch (error) {
    console.error('Failed to mark merchant notification as read:', error)
  } finally {
    showNotifications.value = false
    if (notification?.order?.id) {
      router.push(`/merchant/orders/${notification.order.id}`)
    } else {
      router.push('/merchant/notifications')
    }
  }
}

const markAllAsRead = async () => {
  if (!merchantId.value || !unreadNotifications.value) {
    return
  }

  try {
    await api.put(`/merchant/notifications/read-all?merchantId=${merchantId.value}`)
    notifications.value = notifications.value.map(notification => ({
      ...notification,
      isRead: true
    }))
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error)
  }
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
  if (!event.target.closest('.notification-btn') && !event.target.closest('.notification-dropdown')) {
    showNotifications.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  fetchNotifications()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

watch(merchantId, (newMerchantId, oldMerchantId) => {
  if (newMerchantId && newMerchantId !== oldMerchantId) {
    fetchNotifications()
  }
})
</script>

<style scoped>
.merchant-header {
  position: fixed;
  top: 0;
  left: 260px;
  right: 0;
  height: 64px;
  background: #ffffff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  z-index: 50;
  transition: left 0.3s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.merchant-header.sidebar-collapsed {
  left: 72px;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 24px;
}

.header-left {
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
  color: #666;
  transition: all 0.2s ease;
}

.mobile-menu-btn:hover {
  background: #f5f5f5;
}

.mobile-menu-btn svg {
  width: 20px;
  height: 20px;
}

.page-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
}

.breadcrumb-link,
.breadcrumb-current {
  font-size: 0.8125rem;
  color: #999;
  text-decoration: none;
}

.breadcrumb-link:hover {
  color: #A87BFF;
}

.breadcrumb-current {
  color: #666;
}

.breadcrumb-separator {
  color: #ddd;
  font-size: 0.75rem;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 8px;
  padding: 0 12px;
  width: 240px;
  transition: all 0.2s ease;
}

.search-box:focus-within {
  background: #fff;
  box-shadow: 0 0 0 2px rgba(168, 123, 255, 0.2);
}

.search-icon {
  width: 16px;
  height: 16px;
  color: #999;
}

.search-input {
  flex: 1;
  padding: 8px 10px;
  font-size: 0.875rem;
  border: none;
  background: transparent;
  outline: none;
  color: #333;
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
  background: #f5f5f5;
  border: none;
  cursor: pointer;
  color: #666;
  transition: all 0.2s ease;
}

.notification-btn:hover {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.notification-btn svg {
  width: 20px;
  height: 20px;
}

.notification-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 0.625rem;
  font-weight: 600;
  color: #fff;
  background: #f1416c;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 24px;
  width: 360px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
  z-index: 100;
}

.dropdown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.dropdown-header h4 {
  font-size: 0.875rem;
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

.mark-read-btn:disabled {
  color: #c9b5ff;
  cursor: not-allowed;
}

.mark-read-btn:hover {
  text-decoration: underline;
}

.notification-list {
  max-height: 320px;
  overflow-y: auto;
}

.notification-empty-state {
  padding: 20px 16px;
  font-size: 0.8125rem;
  color: #999;
  text-align: center;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  transition: background 0.15s ease;
  cursor: pointer;
}

.notification-item:hover {
  background: #f9f9f9;
}

.notification-item.unread {
  background: rgba(168, 123, 255, 0.04);
}

.notification-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
}

.notification-icon.order {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.notification-icon.message {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.notification-icon.alert {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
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
  font-size: 0.75rem;
  color: #999;
}

.view-all-link {
  display: block;
  padding: 12px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #A87BFF;
  text-decoration: none;
  text-align: center;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  transition: background 0.15s ease;
}

.view-all-link:hover {
  background: #f9f9f9;
}

.user-menu {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 10px;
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

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #333;
  line-height: 1.2;
}

.user-role {
  font-size: 0.6875rem;
  color: #999;
  line-height: 1.2;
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

@media (max-width: 768px) {
  .merchant-header {
    left: 0;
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

  .notification-dropdown {
    right: 16px;
    width: calc(100vw - 32px);
    max-width: 360px;
  }
}
</style>
