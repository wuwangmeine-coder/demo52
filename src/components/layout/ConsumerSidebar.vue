<template>
  <aside class="consumer-sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <router-link to="/" class="logo-link">
        <img src="/photos/logo/logo-Epitome.png" alt="Epitome" class="logo-image" />
        <span v-if="!isCollapsed" class="logo-text">Epitome</span>
      </router-link>
      <button class="collapse-btn" @click="toggleCollapse">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline v-if="isCollapsed" points="9 18 15 12 9 6" />
          <polyline v-else points="15 18 9 12 15 6" />
        </svg>
      </button>
    </div>

    <nav class="sidebar-nav">
      <div class="nav-section">
        <span v-if="!isCollapsed" class="nav-section-title">Assistant</span>
        <router-link
          v-for="item in assistantNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <component :is="item.icon" class="nav-icon" />
          <span v-if="!isCollapsed" class="nav-label">{{ item.label }}</span>
        </router-link>
      </div>

      <div class="nav-section">
        <span v-if="!isCollapsed" class="nav-section-title">Shopping</span>
        <router-link
          v-for="item in shoppingNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <component :is="item.icon" class="nav-icon" />
          <span v-if="!isCollapsed" class="nav-label">{{ item.label }}</span>
          <span v-if="item.badge && !isCollapsed" class="nav-badge">{{ item.badge }}</span>
        </router-link>
      </div>

      <div class="nav-section">
        <span v-if="!isCollapsed" class="nav-section-title">My Account</span>
        <router-link
          v-for="item in accountNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <component :is="item.icon" class="nav-icon" />
          <span v-if="!isCollapsed" class="nav-label">{{ item.label }}</span>
          <span v-if="item.badge && !isCollapsed" class="nav-badge">{{ item.badge }}</span>
        </router-link>
      </div>

      <div class="nav-section">
        <span v-if="!isCollapsed" class="nav-section-title">Support</span>
        <router-link
          v-for="item in supportNavItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
        >
          <component :is="item.icon" class="nav-icon" />
          <span v-if="!isCollapsed" class="nav-label">{{ item.label }}</span>
        </router-link>
      </div>
    </nav>

    <div class="sidebar-footer">
      <button class="logout-btn" @click="handleLogout">
        <svg class="logout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span v-if="!isCollapsed">Log out</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { ref, h, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

const route = useRoute()
const router = useRouter()
const store = useStore()

const isCollapsed = computed({
  get: () => store.getters['ui/isConsumerSidebarCollapsed'],
  set: (value) => store.dispatch('ui/setConsumerSidebarCollapsed', value)
})

const currentUser = computed(() => store.getters['auth/currentUser'])
const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
const routeUsername = computed(() => route.params.username || currentUser.value?.nickname || 'user')
const cartItemCount = computed(() => Number(store.getters['cart/cartItemCount'] || 0))
const ordersCount = computed(() => {
  const orders = store.state.order?.orders || []
  return orders.filter(order => order && order.id != null).length
})

const formatBadgeCount = (count) => {
  if (!Number.isFinite(count) || count <= 0) {
    return null
  }

  return count > 99 ? '99+' : String(count)
}

const HomeIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
      h('polyline', { points: '9 22 9 12 15 12 15 22' })
    ])
  }
}

const ProductsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z' }),
      h('line', { x1: '3', y1: '6', x2: '21', y2: '6' }),
      h('path', { d: 'M16 10a4 4 0 0 1-8 0' })
    ])
  }
}

const CartIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('circle', { cx: '9', cy: '21', r: '1' }),
      h('circle', { cx: '20', cy: '21', r: '1' }),
      h('path', { d: 'M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6' })
    ])
  }
}

const StoreIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
      h('polyline', { points: '9 22 9 12 15 12 15 22' })
    ])
  }
}

const ExploreIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('circle', { cx: '12', cy: '12', r: '10' }),
      h('polygon', { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' })
    ])
  }
}

const DashboardIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('rect', { x: '3', y: '3', width: '7', height: '7', rx: '1' }),
      h('rect', { x: '14', y: '3', width: '7', height: '7', rx: '1' }),
      h('rect', { x: '14', y: '14', width: '7', height: '7', rx: '1' }),
      h('rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' })
    ])
  }
}

const OrdersIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
      h('polyline', { points: '14 2 14 8 20 8' }),
      h('line', { x1: '16', y1: '13', x2: '8', y2: '13' }),
      h('line', { x1: '16', y1: '17', x2: '8', y2: '17' })
    ])
  }
}

const AssetsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' })
    ])
  }
}

const AddressIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' }),
      h('path', { d: 'M15 11a3 3 0 11-6 0 3 3 0 016 0z' })
    ])
  }
}

const NotificationsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' }),
      h('path', { d: 'M13.73 21a2 2 0 0 1-3.46 0' })
    ])
  }
}

const ProfileIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
      h('circle', { cx: '12', cy: '7', r: '4' })
    ])
  }
}

const SettingsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('circle', { cx: '12', cy: '12', r: '3' }),
      h('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z' })
    ])
  }
}

const HelpIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('circle', { cx: '12', cy: '12', r: '10' }),
      h('path', { d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' }),
      h('line', { x1: '12', y1: '17', x2: '12.01', y2: '17' })
    ])
  }
}

const EpitomeAIIcon = {
  render() {
    return h('svg', { viewBox: '0 0 44 44', fill: 'currentColor' }, [
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M4.69968 26.9482C5.6933 27.9361 5.69329 29.5378 4.69965 30.5257L4.64876 30.5763C3.65512 31.5642 2.04412 31.5642 1.0505 30.5763C0.0568825 29.5883 0.0568978 27.9867 1.05054 26.9988L1.10143 26.9482C2.09507 25.9603 3.70606 25.9603 4.69968 26.9482Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M16.6614 27.7102C17.6533 28.6999 17.6503 30.3016 16.6549 31.2877L9.60707 38.2696C8.61164 39.2557 7.00065 39.2528 6.00882 38.2631C5.01699 37.2734 5.0199 35.6717 6.01532 34.6856L13.0632 27.7038C14.0586 26.7176 15.6696 26.7205 16.6614 27.7102Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M26.227 39.7291C27.0065 38.5666 28.5862 38.2525 29.7554 39.0275L29.9081 39.1287C31.0773 39.9036 31.3932 41.4742 30.6137 42.6367C29.8343 43.7991 28.2546 44.1132 27.0854 43.3383L26.9327 43.2371C25.7635 42.4621 25.4476 40.8915 26.227 39.7291Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M43.0176 26.7964C44.0112 27.7843 44.0112 29.386 43.0176 30.3739L39.5573 33.8142C38.5637 34.8021 36.9527 34.8021 35.959 33.8142C34.9654 32.8264 34.9654 31.2247 35.959 30.2368L39.4193 26.7964C40.413 25.8085 42.024 25.8085 43.0176 26.7964Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M43.0685 14.0722C44.0621 15.0601 44.0621 16.6618 43.0685 17.6497L17.4978 43.0728C16.5041 44.0607 14.8932 44.0607 13.8995 43.0728C12.9059 42.0849 12.9059 40.4832 13.8995 39.4953L39.4703 14.0722C40.4639 13.0843 42.0749 13.0843 43.0685 14.0722Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M38.2342 6.25557C39.2278 7.24346 39.2278 8.84516 38.2342 9.83305L23.5279 24.4545C22.5342 25.4424 20.9232 25.4424 19.9296 24.4545C18.936 23.4666 18.936 21.8649 19.9296 20.877L34.636 6.25557C35.6296 5.26767 37.2406 5.26768 38.2342 6.25557Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M30.4727 1.29624C31.467 2.28347 31.4681 3.88516 30.4752 4.87372L11.5706 23.6944C10.5777 24.6829 8.96668 24.684 7.97239 23.6968C6.97809 22.7096 6.977 21.1079 7.96997 20.1193L26.8745 1.29864C27.8675 0.310084 29.4784 0.309007 30.4727 1.29624Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M11.7506 7.32112C12.7426 8.31071 12.7398 9.9124 11.7444 10.8986L4.34038 18.2346C3.34504 19.2208 1.73405 19.218 0.742129 18.2285C-0.24979 17.2389 -0.247017 15.6372 0.748322 14.651L8.15238 7.31496C9.14772 6.32877 10.7587 6.33153 11.7506 7.32112Z' }),
      h('path', { 'fill-rule': 'evenodd', 'clip-rule': 'evenodd', d: 'M16.2839 0C17.6891 0 18.8282 1.13257 18.8282 2.52966V2.78263C18.8282 4.17972 17.6891 5.31229 16.2839 5.31229C14.8786 5.31229 13.7395 4.17972 13.7395 2.78263V2.52966C13.7395 1.13257 14.8786 0 16.2839 0Z' })
    ])
  }
}

const shoppingNavItems = computed(() => [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/products', label: '探索', icon: ExploreIcon },
  {
    path: `/${routeUsername.value}/cart`,
    label: 'Shopping Cart',
    icon: CartIcon,
    badge: formatBadgeCount(cartItemCount.value)
  }
])

const accountNavItems = computed(() => [
  {
    path: `/${routeUsername.value}/orders`,
    label: 'My Orders',
    icon: OrdersIcon,
    badge: formatBadgeCount(ordersCount.value)
  },
  { path: `/${routeUsername.value}/assets`, label: 'My Assets', icon: AssetsIcon },
  { path: `/${routeUsername.value}/addresses`, label: 'Addresses', icon: AddressIcon },
  { path: `/${routeUsername.value}/notifications`, label: 'Notifications', icon: NotificationsIcon }
])

const assistantNavItems = computed(() => [
  { path: '/epitome-ai', label: 'Epitome AI', icon: EpitomeAIIcon }
])

const supportNavItems = computed(() => [
  { path: `/${routeUsername.value}/profile`, label: 'Profile', icon: ProfileIcon },
  { path: `/${routeUsername.value}/settings`, label: 'Settings', icon: SettingsIcon },
  { path: `/${routeUsername.value}/help`, label: 'Help Center', icon: HelpIcon }
])

const isActive = (path) => {
  const currentPath = route.path
  if (path === '/stores') {
    return currentPath === '/stores' || currentPath.startsWith('/stores/')
  }
  if (path === '/') {
    return currentPath === '/' || currentPath === '/home'
  }
  return currentPath.startsWith(path)
}

const toggleCollapse = () => {
  store.dispatch('ui/toggleConsumerSidebar')
}

const loadSidebarCounts = () => {
  if (!isAuthenticated.value) {
    return
  }

  store.dispatch('cart/fetchCart')
  store.dispatch('order/fetchOrders')
}

onMounted(() => {
  loadSidebarCounts()
})

watch(isAuthenticated, (authenticated) => {
  if (authenticated) {
    loadSidebarCounts()
  }
})

const handleLogout = () => {
  store.dispatch('auth/logout')
  router.push({ name: 'Home' })
}
</script>

<style scoped>
.consumer-sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 260px;
  background: #fff;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  z-index: 100;
}

.consumer-sidebar.collapsed {
  width: 72px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  overflow: hidden;
}

.logo-image {
  height: 32px;
  width: auto;
  flex-shrink: 0;
}

.logo-text {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
  white-space: nowrap;
}

.collapse-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #f5f5f5;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.collapse-btn:hover {
  background: #ebebeb;
}

.collapse-btn svg {
  width: 16px;
  height: 16px;
  color: #666;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 16px 12px;
}

.nav-section {
  margin-bottom: 24px;
}

.nav-section-title {
  display: block;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 12px;
  margin-bottom: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.2s ease;
  margin-bottom: 4px;
}

.nav-item:hover {
  background: rgba(168, 123, 255, 0.08);
  color: #A87BFF;
}

.nav-item.active {
  background: rgba(168, 123, 255, 0.12);
  color: #A87BFF;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.nav-label {
  flex: 1;
  white-space: nowrap;
}

.nav-badge {
  padding: 2px 8px;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border-radius: 10px;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #ef4444;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
}

.logout-btn:hover {
  background: #fef2f2;
  color: #dc2626;
}

.logout-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.consumer-sidebar.collapsed .sidebar-header {
  justify-content: center;
  padding: 16px 8px;
}

.consumer-sidebar.collapsed .logo-link {
  justify-content: center;
}

.consumer-sidebar.collapsed .collapse-btn {
  position: absolute;
  right: -16px;
  top: 20px;
  width: 24px;
  height: 24px;
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.consumer-sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 12px;
}

.consumer-sidebar.collapsed .nav-section-title {
  display: none;
}

.consumer-sidebar.collapsed .logout-btn {
  justify-content: center;
  padding: 12px;
}

@media (max-width: 768px) {
  .consumer-sidebar {
    width: 72px;
  }

  .consumer-sidebar .logo-text,
  .consumer-sidebar .nav-label,
  .consumer-sidebar .nav-badge,
  .consumer-sidebar .nav-section-title,
  .consumer-sidebar .logout-btn span {
    display: none;
  }

  .consumer-sidebar .nav-item,
  .consumer-sidebar .logout-btn {
    justify-content: center;
    padding: 12px;
  }
}
</style>
