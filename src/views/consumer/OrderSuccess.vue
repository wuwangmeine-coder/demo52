<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'

const store = useStore()
const router = useRouter()
const route = useRoute()

const order = ref(null)
const loading = ref(true)
const showConfetti = ref(false)

const currentUser = computed(() => store.getters['auth/currentUser'])

const orderDetails = computed(() => {
  if (!order.value) return null
  
  return {
    id: order.value.id || order.value.orderId,
    itemsCount: order.value.items?.reduce((sum, item) => sum + item.quantity, 0) || 0,
    total: order.value.total || 0,
    subtotal: order.value.subtotal || 0,
    shipping: order.value.shipping || 0,
    discount: order.value.discount || 0,
    estimatedDelivery: getEstimatedDelivery()
  }
})

const getEstimatedDelivery = () => {
  const today = new Date()
  const minDays = 3
  const maxDays = 7
  
  const minDate = new Date(today)
  minDate.setDate(today.getDate() + minDays)
  
  const maxDate = new Date(today)
  maxDate.setDate(today.getDate() + maxDays)
  
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  
  return `${formatDate(minDate)} - ${formatDate(maxDate)}`
}

const generateOrderId = () => {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `ORD-${timestamp}-${random}`
}

const fetchOrderDetails = async () => {
  loading.value = true
  
  const orderId = route.query.orderId
  
  if (orderId) {
    const result = await store.dispatch('order/fetchOrder', orderId)
    if (result.success) {
      order.value = result.order
    } else {
      order.value = createMockOrder(orderId)
    }
  } else {
    const currentOrder = store.state.order.currentOrder
    if (currentOrder) {
      order.value = currentOrder
    } else {
      order.value = createMockOrder(generateOrderId())
    }
  }
  
  loading.value = false
  triggerConfetti()
}

const createMockOrder = (orderId) => {
  return {
    id: orderId,
    items: [],
    total: 0,
    subtotal: 0,
    shipping: 5.99,
    discount: 0,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  }
}

const triggerConfetti = () => {
  showConfetti.value = true
  setTimeout(() => {
    showConfetti.value = false
  }, 3000)
}

const goToOrders = () => {
  const username = currentUser.value?.username || currentUser.value?.nickname || 'user'
  router.push(`/${username}/orders`)
}

const goToExplore = () => {
  router.push('/products')
}

onMounted(() => {
  fetchOrderDetails()
})
</script>

<template>
  <div class="order-success-page">
    <ConsumerHeader />
    
    <main class="success-main">
      <div class="success-container">
        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading order details...</p>
        </div>
        
        <div v-else class="success-content">
          <div class="confetti-container" :class="{ active: showConfetti }">
            <div v-for="i in 50" :key="i" class="confetti" :style="{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }"></div>
          </div>
          
          <div class="success-icon-wrapper">
            <div class="success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div class="success-ring"></div>
          </div>
          
          <h1 class="success-title">Order Placed Successfully!</h1>
          
          <div class="order-number">
            <span class="order-label">Order Number</span>
            <span class="order-id">{{ orderDetails?.id }}</span>
          </div>
          
          <div class="order-summary-card">
            <h3 class="summary-title">Order Summary</h3>
            
            <div class="summary-details">
              <div class="summary-row">
                <span class="summary-label">Items</span>
                <span class="summary-value">{{ orderDetails?.itemsCount }} item(s)</span>
              </div>
              
              <div class="summary-row">
                <span class="summary-label">Subtotal</span>
                <span class="summary-value">${{ (orderDetails?.subtotal || 0).toFixed(2) }}</span>
              </div>
              
              <div class="summary-row" v-if="orderDetails?.shipping">
                <span class="summary-label">Shipping</span>
                <span class="summary-value">${{ orderDetails.shipping.toFixed(2) }}</span>
              </div>
              
              <div class="summary-row" v-if="orderDetails?.discount > 0">
                <span class="summary-label">Discount</span>
                <span class="summary-value discount">-${{ orderDetails.discount.toFixed(2) }}</span>
              </div>
              
              <div class="summary-row total">
                <span class="summary-label">Total</span>
                <span class="summary-value">${{ (orderDetails?.total || 0).toFixed(2) }}</span>
              </div>
            </div>
            
            <div class="delivery-info">
              <svg class="delivery-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <div class="delivery-text">
                <span class="delivery-label">Estimated Delivery</span>
                <span class="delivery-date">{{ orderDetails?.estimatedDelivery }}</span>
              </div>
            </div>
          </div>
          
          <div class="email-confirmation">
            <svg class="email-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            <p>A confirmation email has been sent to your email address</p>
          </div>
          
          <div class="action-buttons">
            <button class="btn btn-primary" @click="goToOrders">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              Track Order
            </button>
            
            <button class="btn btn-secondary" @click="goToExplore">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </main>

    <ConsumerFooter />
  </div>
</template>

<style scoped>
.order-success-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f4ff 100%);
}

.success-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 100px 24px 60px;
}

.success-container {
  width: 100%;
  max-width: 600px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid #e5e7eb;
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: #6b7280;
  font-size: 0.9375rem;
}

.success-content {
  background: white;
  border-radius: 16px;
  padding: 48px 40px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  text-align: center;
  position: relative;
  overflow: hidden;
}

.confetti-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.confetti-container.active {
  opacity: 1;
}

.confetti {
  position: absolute;
  top: -10px;
  width: 10px;
  height: 10px;
  background: #A87BFF;
  animation: confetti-fall linear forwards;
}

.confetti:nth-child(odd) {
  background: #10B981;
}

.confetti:nth-child(3n) {
  background: #FFD700;
  border-radius: 50%;
}

.confetti:nth-child(4n) {
  background: #FF6B6B;
  transform: rotate(45deg);
}

@keyframes confetti-fall {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(600px) rotate(720deg);
    opacity: 0;
  }
}

.success-icon-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.success-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #10B981 0%, #059669 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
}

.success-icon svg {
  width: 40px;
  height: 40px;
  color: white;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.success-ring {
  position: absolute;
  width: 100px;
  height: 100px;
  border: 3px solid rgba(16, 185, 129, 0.2);
  border-radius: 50%;
  animation: ring-pulse 2s ease-out infinite;
}

@keyframes ring-pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.success-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 24px;
}

.order-number {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: #f8f9fa;
  padding: 16px 32px;
  border-radius: 12px;
  margin-bottom: 32px;
}

.order-label {
  font-size: 0.8125rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.order-id {
  font-size: 1.125rem;
  font-weight: 700;
  color: #A87BFF;
  font-family: 'SF Mono', 'Monaco', monospace;
}

.order-summary-card {
  background: #f9fafb;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  text-align: left;
}

.summary-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.summary-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-label {
  font-size: 0.9375rem;
  color: #6b7280;
}

.summary-value {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #1a1a1a;
}

.summary-value.discount {
  color: #10B981;
}

.summary-row.total {
  padding-top: 12px;
  margin-top: 4px;
  border-top: 1px dashed #e5e7eb;
}

.summary-row.total .summary-label,
.summary-row.total .summary-value {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
}

.delivery-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.delivery-icon {
  width: 24px;
  height: 24px;
  color: #A87BFF;
  flex-shrink: 0;
}

.delivery-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.delivery-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.delivery-date {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
}

.email-confirmation {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  background: rgba(168, 123, 255, 0.06);
  border-radius: 8px;
  margin-bottom: 32px;
}

.email-icon {
  width: 20px;
  height: 20px;
  color: #A87BFF;
  flex-shrink: 0;
}

.email-confirmation p {
  font-size: 0.875rem;
  color: #4b5563;
  margin: 0;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

.btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 24px;
  font-size: 0.9375rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn svg {
  width: 18px;
  height: 18px;
}

.btn-primary {
  background: #A87BFF;
  color: white;
}

.btn-primary:hover {
  background: #9668e8;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(168, 123, 255, 0.4);
}

.btn-secondary {
  background: white;
  color: #374151;
  border: 1.5px solid #e5e7eb;
}

.btn-secondary:hover {
  background: #f9fafb;
  border-color: #d1d5db;
  transform: translateY(-2px);
}

@media (max-width: 640px) {
  .success-main {
    padding: 80px 16px 40px;
  }
  
  .success-content {
    padding: 32px 24px;
  }
  
  .success-title {
    font-size: 1.5rem;
  }
  
  .success-icon {
    width: 64px;
    height: 64px;
  }
  
  .success-icon svg {
    width: 32px;
    height: 32px;
  }
  
  .success-ring {
    width: 80px;
    height: 80px;
  }
  
  .order-number {
    padding: 12px 24px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style>
