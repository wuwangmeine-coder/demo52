<template>
  <aside class="merchant-sidebar" :class="{ collapsed: isCollapsed }">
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
        <span v-if="!isCollapsed" class="nav-section-title">Product Listing</span>
        <router-link
          v-for="item in productListingNavItems"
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
        <span v-if="!isCollapsed" class="nav-section-title">Store</span>
        <router-link
          v-for="item in storeModuleNavItems"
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
        <span v-if="!isCollapsed" class="nav-section-title">Messages</span>
        <router-link
          v-for="item in messagesNavItems"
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
        <span v-if="!isCollapsed" class="nav-section-title">Inventory</span>
        <router-link
          v-for="item in inventoryNavItems"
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
        <span v-if="!isCollapsed" class="nav-section-title">Marketing</span>
        <router-link
          v-for="item in marketingNavItems"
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
        <span v-if="!isCollapsed" class="nav-section-title">Customers</span>
        <router-link
          v-for="item in customerNavItems"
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
        <span v-if="!isCollapsed" class="nav-section-title">Settings</span>
        <router-link
          v-for="item in settingsNavItems"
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
import { ref, h, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

const route = useRoute()
const router = useRouter()
const store = useStore()

const isCollapsed = computed({
  get: () => store.getters['ui/isMerchantSidebarCollapsed'],
  set: (value) => store.dispatch('ui/setMerchantSidebarCollapsed', value)
})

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

const AnalyticsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('line', { x1: '18', y1: '20', x2: '18', y2: '10' }),
      h('line', { x1: '12', y1: '20', x2: '12', y2: '4' }),
      h('line', { x1: '6', y1: '20', x2: '6', y2: '14' })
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

const ExploreIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('circle', { cx: '12', cy: '12', r: '10' }),
      h('polygon', { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' })
    ])
  }
}

const ProductAddIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M12 5v14M5 12h14' })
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

const InventoryIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' }),
      h('polyline', { points: '3.27 6.96 12 12.01 20.73 6.96' }),
      h('line', { x1: '12', y1: '22.08', x2: '12', y2: '12' })
    ])
  }
}

const InventoryAlertIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' })
    ])
  }
}

const MarketingIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('polygon', { points: '13 2 3 14 12 14 11 22 21 10 12 10 13 2' })
    ])
  }
}

const CouponsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' })
    ])
  }
}

const CustomersIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
      h('circle', { cx: '9', cy: '7', r: '4' }),
      h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
      h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
    ])
  }
}

const CustomerGroupIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
      h('circle', { cx: '9', cy: '7', r: '4' }),
      h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
      h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }),
      h('path', { d: 'M1 12h4M19 12h4M12 1v4M12 19v4' })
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

const StoreSettingsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
      h('circle', { cx: '12', cy: '13', r: '2.5' }),
      h('path', { d: 'M12 10.5v1M12 15.5v1M14.12 11.38l-.71.71M10.59 13.91l-.71.71M14.12 14.62l-.71-.71M10.59 12.09l-.71-.71' })
    ])
  }
}

const StoreCreationIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
      h('line', { x1: '12', y1: '12', x2: '12', y2: '18' }),
      h('line', { x1: '9', y1: '15', x2: '15', y2: '15' })
    ])
  }
}

const ShippingIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('rect', { x: '1', y: '3', width: '15', height: '13' }),
      h('polygon', { points: '16 8 20 8 23 11 23 16 16 16 16 8' }),
      h('circle', { cx: '5.5', cy: '18.5', r: '2.5' }),
      h('circle', { cx: '18.5', cy: '18.5', r: '2.5' })
    ])
  }
}

const PaymentIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('rect', { x: '1', y: '4', width: '22', height: '16', rx: '2', ry: '2' }),
      h('line', { x1: '1', y1: '10', x2: '23', y2: '10' })
    ])
  }
}

const FinanceIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('line', { x1: '12', y1: '1', x2: '12', y2: '23' }),
      h('path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
    ])
  }
}

const MessagesIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }),
      h('path', { d: 'M8 10h8M8 14h4' })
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

const assistantNavItems = [
  { path: '/epitome-ai', label: 'Epitome AI', icon: EpitomeAIIcon }
]

const productListingNavItems = [
  { path: '/products', label: '探索', icon: ExploreIcon },
  { path: '/merchant/products', label: 'Product List', icon: ProductsIcon },
  { path: '/merchant/products/new', label: 'Add Product', icon: ProductAddIcon }
]

const storeModuleNavItems = [
  { path: '/merchant/settings', label: 'Store Settings', icon: StoreSettingsIcon },
  { path: '/merchant/store-creation', label: 'Store Creating', icon: StoreCreationIcon }
]

const messagesNavItems = [
  { path: '/merchant/notifications', label: 'Messages', icon: MessagesIcon }
]

const inventoryNavItems = [
  { path: '/merchant/inventory', label: 'Inventory', icon: InventoryIcon },
  { path: '/merchant/inventory/alerts', label: 'Low Stock', icon: InventoryAlertIcon }
]

const marketingNavItems = [
  { path: '/merchant/marketing', label: 'Promotions', icon: MarketingIcon },
  { path: '/merchant/marketing/coupons', label: 'Coupons', icon: CouponsIcon }
]

const customerNavItems = [
  { path: '/merchant/customers', label: 'Customers', icon: CustomersIcon },
  { path: '/merchant/customers/groups', label: 'Customer Groups', icon: CustomerGroupIcon }
]

const settingsNavItems = [
  { path: '/merchant/profile', label: 'Profile', icon: ProfileIcon },
  { path: '/merchant/settings/shipping', label: 'Shipping', icon: ShippingIcon },
  { path: '/merchant/settings/payment', label: 'Payment', icon: PaymentIcon },
  { path: '/merchant/settings/finance', label: 'Finance', icon: FinanceIcon }
]

const isActive = (path) => {
  const [targetPath, targetQuery] = path.split('?')
  if (route.path !== targetPath) return false
  if (!targetQuery) return true
  const params = new URLSearchParams(targetQuery)
  return Array.from(params.entries()).every(([key, value]) => route.query[key] === value)
}

const toggleCollapse = () => {
  store.dispatch('ui/toggleMerchantSidebar')
}

const handleLogout = () => {
  store.dispatch('auth/logout')
  router.push({ name: 'Home' })
}
</script>

<style scoped>
.merchant-sidebar {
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

.merchant-sidebar.collapsed {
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

.merchant-sidebar.collapsed .sidebar-header {
  justify-content: center;
  padding: 16px 8px;
}

.merchant-sidebar.collapsed .logo-link {
  justify-content: center;
}

.merchant-sidebar.collapsed .collapse-btn {
  position: absolute;
  right: -16px;
  top: 20px;
  width: 24px;
  height: 24px;
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.merchant-sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 12px;
}

.merchant-sidebar.collapsed .nav-section-title {
  display: none;
}

.merchant-sidebar.collapsed .logout-btn {
  justify-content: center;
  padding: 12px;
}

@media (max-width: 768px) {
  .merchant-sidebar {
    width: 72px;
  }

  .merchant-sidebar .logo-text,
  .merchant-sidebar .nav-label,
  .merchant-sidebar .nav-badge,
  .merchant-sidebar .nav-section-title,
  .merchant-sidebar .logout-btn span {
    display: none;
  }

  .merchant-sidebar .nav-item,
  .merchant-sidebar .logout-btn {
    justify-content: center;
    padding: 12px;
  }
}
</style>
