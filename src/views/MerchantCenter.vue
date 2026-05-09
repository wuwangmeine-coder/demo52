<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

const currentUser = computed(() => store.getters['auth/currentUser'])

const shopInfo = computed(() => ({
  name: 'My Store',
  description: 'No store description yet',
  status: 'active',
  productCount: 0,
  orderCount: 0
}))

const quickActions = [
  { icon: '📦', title: 'Product Management', desc: 'Add, edit, remove products', route: 'ProductManage' },
  { icon: '📋', title: 'Order Management', desc: 'Process customer orders', route: 'OrderManage' },
  { icon: '🏪', title: 'Store Settings', desc: 'Edit store information', route: 'ShopSettings' },
  { icon: '📊', title: 'Analytics', desc: 'View sales data', route: 'Statistics' }
]

const goToAction = (route) => {
  router.push({ name: route })
}

const goToProfile = () => {
  router.push({ name: 'Profile' })
}
</script>

<template>
  <div class="merchant-page">
    <div class="merchant-container">
      <div class="page-header">
        <h1 class="page-title">Seller Center</h1>
        <p class="page-subtitle">Manage your store and products</p>
      </div>

      <div class="shop-overview">
        <div class="shop-card">
          <div class="shop-info">
            <h2 class="shop-name">{{ shopInfo.name }}</h2>
            <p class="shop-desc">{{ shopInfo.description }}</p>
            <span class="shop-status" :class="shopInfo.status">
              {{ shopInfo.status === 'active' ? 'Open' : 'Closed' }}
            </span>
          </div>
          <div class="shop-stats">
            <div class="stat-item">
              <span class="stat-value">{{ shopInfo.productCount }}</span>
              <span class="stat-label">Active Products</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ shopInfo.orderCount }}</span>
              <span class="stat-label">Pending Orders</span>
            </div>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <h3 class="section-title">Quick Actions</h3>
        <div class="action-grid">
          <div 
            v-for="action in quickActions" 
            :key="action.title"
            class="action-card"
            @click="goToAction(action.route)"
          >
            <span class="action-icon">{{ action.icon }}</span>
            <span class="action-title">{{ action.title }}</span>
            <span class="action-desc">{{ action.desc }}</span>
          </div>
        </div>
      </div>

      <div class="tips-section">
        <h3 class="section-title">Getting Started</h3>
        <div class="tips-list">
          <div class="tip-item">
            <span class="tip-number">1</span>
            <div class="tip-content">
              <h4>Complete Store Profile</h4>
              <p>Set up your store name, logo and description to help customers know you better</p>
            </div>
          </div>
          <div class="tip-item">
            <span class="tip-number">2</span>
            <div class="tip-content">
              <h4>Add Products</h4>
              <p>Upload product images, set prices and inventory to start selling</p>
            </div>
          </div>
          <div class="tip-item">
            <span class="tip-number">3</span>
            <div class="tip-content">
              <h4>Process Orders</h4>
              <p>Handle customer orders promptly and provide excellent service</p>
            </div>
          </div>
        </div>
      </div>

      <div class="back-link">
        <a href="#" @click.prevent="goToProfile">← Back to Profile</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.merchant-page {
  min-height: 100vh;
  padding: 2rem;
  background-color: #fffefe;
  background-image: 
    linear-gradient(rgba(0, 0, 0, 0.15) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.15) 1px, transparent 1px);
  background-size: 30px 30px;
}

.merchant-container {
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #000;
  margin: 0 0 0.5rem 0;
}

.page-subtitle {
  color: #6b7280;
  margin: 0;
}

.shop-overview {
  margin-bottom: 2rem;
}

.shop-card {
  background: #ffffff;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.shop-info {
  flex: 1;
}

.shop-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: #000;
  margin: 0 0 0.5rem 0;
}

.shop-desc {
  color: #6b7280;
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
}

.shop-status {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.shop-status.active {
  background: #dcfce7;
  color: #166534;
}

.shop-status.inactive {
  background: #fef3c7;
  color: #92400e;
}

.shop-stats {
  display: flex;
  gap: 2rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 2rem;
  background: #f9fafb;
  border-radius: 0.75rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #A87BFF;
}

.stat-label {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.quick-actions {
  margin-bottom: 2rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #000;
  margin: 0 0 1rem 0;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.action-card {
  background: #ffffff;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.action-card:hover .action-icon {
  transform: scale(1.1);
}

.action-icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
  transition: transform 0.2s ease;
}

.action-title {
  font-size: 1rem;
  font-weight: 600;
  color: #000;
  margin-bottom: 0.25rem;
}

.action-desc {
  font-size: 0.75rem;
  color: #6b7280;
  text-align: center;
}

.tips-section {
  background: #ffffff;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.tip-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.75rem;
}

.tip-number {
  width: 2rem;
  height: 2rem;
  background: #A87BFF;
  color: #000;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
}

.tip-content h4 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #000;
  margin: 0 0 0.25rem 0;
}

.tip-content p {
  font-size: 0.75rem;
  color: #6b7280;
  margin: 0;
}

.back-link {
  text-align: center;
}

.back-link a {
  color: #A87BFF;
  text-decoration: none;
  font-weight: 500;
}

.back-link a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .merchant-page {
    padding: 1rem;
  }
  
  .shop-card {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .shop-stats {
    width: 100%;
    justify-content: space-around;
  }
  
  .action-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .action-grid {
    grid-template-columns: 1fr;
  }
}
</style>
