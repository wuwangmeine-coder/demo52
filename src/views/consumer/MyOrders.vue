<script setup>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'

const store = useStore()
const router = useRouter()
const route = useRoute()

const currentUser = computed(() => store.getters['auth/currentUser'])
const username = computed(() => currentUser.value?.nickname || 'user')

const statusTabs = [
  { id: 'all', label: 'All Orders' },
  { id: 'pending_payment', label: 'Pending Payment' },
  { id: 'paid', label: 'Paid' },
  { id: 'processing', label: 'Processing' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' }
]

const activeTab = ref(route.query.status || 'all')

const ordersList = computed(() => {
  const orders = store.state.order.orders || []
  console.log('[My Orders] ordersList computed, count:', orders.length)
  return orders
})

const searchQuery = ref('')
const dateRange = ref(null)

const normalizeStatus = (status) => String(status || '').toLowerCase()

const buildStatusLabel = (status) => {
  const labels = {
    pending_payment: 'Pending Payment',
    paid: 'Paid',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    refunded: 'Refunded'
  }

  return labels[normalizeStatus(status)] || status || 'Unknown'
}

const formatBadgeCount = (count) => {
  if (!Number.isFinite(count) || count <= 0) {
    return null
  }

  return count > 99 ? '99+' : String(count)
}

const normalizedOrders = computed(() => {
  return ordersList.value
    .filter(order => order && order.id != null)
    .map(order => ({
      ...order,
      normalizedStatus: normalizeStatus(order.status),
      statusLabel: buildStatusLabel(order.status)
    }))
})

const filteredOrders = computed(() => {
  let orders = normalizedOrders.value
  
  if (activeTab.value !== 'all') {
    orders = orders.filter(order => order.normalizedStatus === activeTab.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    orders = orders.filter(order => 
      String(order.id || '').toLowerCase().includes(query) ||
      (Array.isArray(order.items) && order.items.some(item => item?.name && item.name.toLowerCase().includes(query)))
    )
  }
  
  return orders.map(order => ({
    id: order.id,
    date: new Date(order.orderDate || order.createdAt).toLocaleString(),
    status: order.normalizedStatus,
    statusLabel: order.statusLabel,
    total: Number(order.totalAmount || order.pricing?.total || order.total || 0),
    shippingFee: Number(order.shippingAmount || order.pricing?.shipping || order.shippingFee || 0),
    discount: Number(order.discountAmount || order.pricing?.discount || order.discount || 0),
    items: Array.isArray(order.items) ? order.items.map(item => ({
      id: item.id,
      name: item.name,
      image: item.image || 'https://picsum.photos/seed/placeholder/120/120',
      price: Number(item.unitPrice || 0),
      quantity: item.quantity,
      specs: item.skuId
    })) : [],
    logistics: null
  }))
})

const orderCounts = computed(() => {
  const counts = { all: normalizedOrders.value.length }
  statusTabs.forEach(tab => {
    if (tab.id !== 'all') {
      counts[tab.id] = normalizedOrders.value.filter(order => order.normalizedStatus === tab.id).length
    }
  })
  return counts
})

import { onMounted } from 'vue'

onMounted(() => {
  console.log('[My Orders] Component mounted, fetching orders...')
  store.dispatch('order/fetchOrders').then(result => {
    console.log('[My Orders] Fetch orders result:', result)
    console.log('[My Orders] Current orders in store:', store.state.order.orders)
  })
})

const getStatusColor = (status) => {
  const colors = {
    pending_payment: { bg: '#fef3c7', text: '#92400e' },
    paid: { bg: '#dcfce7', text: '#166534' },
    processing: { bg: '#dbeafe', text: '#1e40af' },
    shipped: { bg: '#ede9fe', text: '#5b21b6' },
    delivered: { bg: '#d1fae5', text: '#065f46' },
    cancelled: { bg: '#f3f4f6', text: '#374151' },
    refunded: { bg: '#fee2e2', text: '#991b1b' }
  }
  return colors[status] || { bg: '#f3f4f6', text: '#374151' }
}

const setActiveTab = (tabId) => {
  activeTab.value = tabId
  router.replace({ query: tabId === 'all' ? {} : { status: tabId } })
}

const viewOrderDetail = (orderId) => {
  router.push(`/${username.value}/orders/${orderId}`)
}

const payOrder = (order) => {
  router.push({ path: '/checkout', query: { orderId: order.id } })
}

const trackLogistics = async (order) => {
  const res = await store.dispatch('order/trackLogistics', order.id)
  if (res.success) {
    // 假设有专门的物流弹窗，这里暂时用 alert 展示
    alert(`Logistics info: ${JSON.stringify(res.data)}`)
  } else {
    alert(`Failed to track logistics: ${res.message}`)
  }
}

const confirmReceipt = async (order) => {
  if (!confirm('Are you sure you have received the order?')) return
  const res = await store.dispatch('order/confirmReceipt', order.id)
  if (res.success) {
    alert('Order receipt confirmed successfully')
    store.dispatch('order/fetchOrders')
  } else {
    alert(`Failed to confirm receipt: ${res.message}`)
  }
}

const reviewOrder = (order) => {
  router.push({ path: '/user/review', query: { orderId: order.id } })
}

const applyRefund = (order) => {
  router.push({ path: '/user/refund', query: { orderId: order.id } })
}

const cancelOrder = async (order) => {
  if (!confirm('Are you sure you want to cancel this order?')) return
  const res = await store.dispatch('order/cancelOrder', order.id)
  if (res.success) {
    alert('Order cancelled successfully')
    store.dispatch('order/fetchOrders')
  } else {
    alert(`Failed to cancel order: ${res.message}`)
  }
}

const deleteOrder = async (order) => {
  const message = `Are you sure you want to delete this order?\n\nOrder ID: ${order.id}\nStatus: ${order.statusLabel}\n\nThis action cannot be undone.`
  if (!confirm(message)) return
  
  try {
    console.log('[Delete Order] Attempting to delete order:', order.id)
    const res = await store.dispatch('order/deleteOrder', order.id)
    console.log('[Delete Order] Response:', res)
    
    if (res.success) {
      alert('✅ Order deleted successfully!')
      await store.dispatch('order/fetchOrders')
    } else {
      alert(`❌ Failed to delete order:\n${res.message || 'Unknown error'}`)
      console.error('[Delete Order] Failed:', res)
    }
  } catch (error) {
    console.error('[Delete Order] Error:', error)
    alert(`❌ Error deleting order:\n${error.message || 'Network error or server unavailable'}`)
  }
}

const reorder = async (order) => {
  if (!order.items || order.items.length === 0) return
  let successCount = 0
  for (const item of order.items) {
    // 假设 specs 中存储了 skuId，或者 fallback 到 item.id
    const skuId = item.specs || item.id
    const res = await store.dispatch('cart/addToCart', { skuId, quantity: item.quantity })
    if (res.success) {
      successCount++
    }
  }
  if (successCount > 0) {
    alert(`Successfully added ${successCount} items to cart`)
    router.push('/cart')
  } else {
    alert('Failed to add items to cart')
  }
}
</script>

<template>
  <div class="my-orders-page">
    <div class="page-header">
      <h1 class="page-title">My Orders</h1>
      <p class="page-subtitle">View and manage all your orders</p>
    </div>

    <div class="search-bar">
      <div class="search-input-wrapper">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by order ID or product name..."
          class="search-input"
        />
        <button v-if="searchQuery" class="clear-btn" @click="searchQuery = ''">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <div class="status-tabs">
      <button
        v-for="tab in statusTabs"
        :key="tab.id"
        class="status-tab"
        :class="{ active: activeTab === tab.id }"
        @click="setActiveTab(tab.id)"
      >
        {{ tab.label }}
        <span v-if="formatBadgeCount(orderCounts[tab.id])" class="tab-count">
          {{ formatBadgeCount(orderCounts[tab.id]) }}
        </span>
      </button>
    </div>

    <div v-if="filteredOrders.length > 0" class="orders-list">
      <div v-for="order in filteredOrders" :key="order.id" class="order-card">
        <div class="order-header">
          <div class="order-meta">
            <span class="order-id">{{ order.id }}</span>
            <span class="order-date">{{ order.date }}</span>
          </div>
          <div
            class="order-status-badge"
            :style="{
              background: getStatusColor(order.status).bg,
              color: getStatusColor(order.status).text
            }"
          >
            {{ order.statusLabel }}
          </div>
        </div>

        <div class="order-items">
          <div v-for="item in order.items" :key="item.id" class="order-item">
            <img :src="item.image" :alt="item.name" class="item-image" />
            <div class="item-details">
              <h4 class="item-name">{{ item.name }}</h4>
              <p class="item-specs">{{ item.specs }}</p>
              <div class="item-price-row">
                <span class="item-price">${{ item.price.toFixed(2) }}</span>
                <span class="item-quantity">x{{ item.quantity }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="order-summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>${{ (order.total + order.discount - order.shippingFee).toFixed(2) }}</span>
          </div>
          <div v-if="order.shippingFee > 0" class="summary-row">
            <span>Shipping:</span>
            <span>${{ order.shippingFee.toFixed(2) }}</span>
          </div>
          <div v-if="order.discount > 0" class="summary-row discount">
            <span>Discount:</span>
            <span>-${{ order.discount.toFixed(2) }}</span>
          </div>
          <div class="summary-row total">
            <span>Total:</span>
            <span class="total-amount">${{ order.total.toFixed(2) }}</span>
          </div>
        </div>

        <div v-if="order.logistics" class="logistics-info">
          <svg class="logistics-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
          <span>{{ order.logistics.company }}: {{ order.logistics.trackingNo }}</span>
        </div>

        <div v-if="order.expireTime && order.status === 'pending_payment'" class="expire-warning">
          <svg class="warning-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span>Payment required before {{ order.expireTime }}</span>
        </div>

        <div class="order-actions">
          <button class="action-btn secondary" @click="viewOrderDetail(order.id)">
            View Details
          </button>
          
          <template v-if="order.status === 'pending_payment'">
            <button class="action-btn primary" @click="payOrder(order)">
              Pay Now
            </button>
            <button class="action-btn secondary" @click="cancelOrder(order)">
              Cancel
            </button>
          </template>
          
          <template v-else-if="order.status === 'shipped'">
            <button class="action-btn primary" @click="trackLogistics(order)">
              Track Logistics
            </button>
          </template>
          
          <template v-else-if="order.status === 'delivered'">
            <button class="action-btn primary" @click="confirmReceipt(order)">
              Confirm Receipt
            </button>
            <button class="action-btn secondary" @click="trackLogistics(order)">
              Track Logistics
            </button>
          </template>
          
          <template v-else-if="order.status === 'processing'">
            <button class="action-btn secondary" @click="trackLogistics(order)">
              Track Logistics
            </button>
          </template>
          
          <template v-if="['shipped', 'delivered'].includes(order.status)">
            <button class="action-btn secondary" @click="applyRefund(order)">
              Refund/Return
            </button>
          </template>

          <button 
            class="action-btn danger" 
            @click="deleteOrder(order)"
            title="Delete this order"
          >
            Delete
          </button>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <h3 class="empty-title">No orders found</h3>
      <p class="empty-text">
        {{ searchQuery ? 'Try a different search term' : 'You haven\'t placed any orders yet' }}
      </p>
      <button class="shop-btn" @click="router.push('/products')">
        Start Shopping
      </button>
    </div>
  </div>
</template>

<style scoped>
.my-orders-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-header {
  margin-bottom: 0;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

.search-bar {
  margin-bottom: 0;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 14px;
  width: 20px;
  height: 20px;
  color: #999;
}

.search-input {
  width: 100%;
  padding: 12px 40px 12px 44px;
  font-size: 0.875rem;
  color: #333;
  background: #fafafa;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  outline: none;
  transition: all 0.2s ease;
}

.search-input:focus {
  border-color: #A87BFF;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.search-input::placeholder {
  color: #999;
}

.clear-btn {
  position: absolute;
  right: 12px;
  width: 20px;
  height: 20px;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
}

.clear-btn:hover {
  color: #666;
}

.clear-btn svg {
  width: 16px;
  height: 16px;
}

.status-tabs {
  display: flex;
  gap: 8px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 20px;
  overflow-x: auto;
}

.status-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #f5f5f5;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.status-tab:hover {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.status-tab.active {
  background: #A87BFF;
  color: #fff;
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.25);
}

.status-tab:not(.active) .tab-count {
  background: #e5e5e5;
  color: #666;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: box-shadow 0.2s ease;
}

.order-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.order-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.order-id {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
}

.order-date {
  font-size: 0.8125rem;
  color: #999;
}

.order-status-badge {
  padding: 4px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 12px;
}

.order-items {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-item {
  display: flex;
  gap: 12px;
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.item-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #333;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-specs {
  font-size: 0.75rem;
  color: #999;
  margin: 0;
}

.item-price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.item-price {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
}

.item-quantity {
  font-size: 0.8125rem;
  color: #999;
}

.order-summary {
  padding: 12px 16px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-end;
}

.summary-row {
  display: flex;
  gap: 16px;
  font-size: 0.8125rem;
  color: #666;
}

.summary-row.discount {
  color: #10b981;
}

.summary-row.total {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px dashed #e5e5e5;
}

.total-amount {
  font-size: 1.125rem;
  color: #A87BFF;
}

.logistics-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #f0f9ff;
  font-size: 0.8125rem;
  color: #0369a1;
}

.logistics-icon {
  width: 18px;
  height: 18px;
}

.expire-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #fef3c7;
  font-size: 0.8125rem;
  color: #92400e;
}

.warning-icon {
  width: 18px;
  height: 18px;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
}

.action-btn {
  padding: 8px 16px;
  font-size: 0.8125rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn.primary {
  color: #fff;
  background: #A87BFF;
  border: none;
}

.action-btn.primary:hover {
  background: #9668e8;
}

.action-btn.secondary {
  color: #666;
  background: #f5f5f5;
  border: 1px solid #e5e5e5;
}

.action-btn.secondary:hover {
  background: #eee;
  border-color: #ddd;
}

.action-btn.danger {
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.action-btn.danger:hover {
  background: #fee2e2;
  border-color: #fca5a5;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  width: 80px;
  height: 80px;
  color: #ddd;
  margin-bottom: 20px;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.empty-text {
  font-size: 0.875rem;
  color: #999;
  margin: 0 0 24px 0;
}

.shop-btn {
  padding: 10px 24px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.shop-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .status-tabs {
    gap: 6px;
  }

  .status-tab {
    padding: 8px 12px;
    font-size: 0.8125rem;
  }

  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .order-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .order-actions {
    flex-wrap: wrap;
  }

  .action-btn {
    flex: 1;
    min-width: 100px;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .item-image {
    width: 60px;
    height: 60px;
  }

  .order-summary {
    align-items: stretch;
  }

  .summary-row {
    justify-content: space-between;
  }
}
</style>
