<template>
  <div class="order-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Order Management</h1>
        <p class="page-subtitle">Manage and track all your store orders</p>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <div class="toolbar-left">
        <!-- Search Bar -->
        <div class="search-container">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by Order ID or Customer Name..."
            class="search-input"
            @input="handleSearch"
          />
        </div>

        <!-- Filters -->
        <div class="filters">
          <!-- Order Status Filter -->
          <div class="filter-group">
            <select v-model="selectedStatus" class="filter-select" @change="handleFilterChange">
              <option value="">All Status</option>
              <option value="pending_payment">Pending Payment</option>
              <option value="pending_shipment">Pending Shipment</option>
              <option value="shipped">Shipped</option>
              <option value="completed">Completed</option>
              <option value="canceled">Canceled</option>
              <option value="refunded">Refunded</option>
            </select>
            <svg class="select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          <!-- Date Range Filter -->
          <div class="filter-group date-filter">
            <input
              v-model="dateRange.start"
              type="date"
              class="date-input"
              @change="handleFilterChange"
            />
            <span class="date-separator">to</span>
            <input
              v-model="dateRange.end"
              type="date"
              class="date-input"
              @change="handleFilterChange"
            />
          </div>
        </div>
      </div>

      <div class="toolbar-right">
        <!-- Export Button -->
        <button class="export-btn" @click="handleExport">
          <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export Orders
        </button>
      </div>
    </div>

    <!-- Bulk Actions Bar -->
    <transition name="slide-down">
      <div v-if="selectedOrders.length > 0" class="bulk-actions-bar">
        <span class="selected-count">{{ selectedOrders.length }} orders selected</span>
        <div class="bulk-actions">
          <button class="bulk-action-btn" @click="handleBulkShip">
            <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
            Process Shipment
          </button>
          <button class="bulk-action-btn secondary" @click="clearSelection">
            Clear Selection
          </button>
        </div>
      </div>
    </transition>

    <!-- Order Table -->
    <div class="table-container">
      <table class="order-table">
        <thead>
          <tr>
            <th class="checkbox-cell">
              <input
                type="checkbox"
                :checked="isAllSelected"
                :indeterminate="isIndeterminate"
                class="checkbox"
                @change="toggleSelectAll"
              />
            </th>
            <th class="order-id-cell">Order ID</th>
            <th>Customer Name</th>
            <th>Total Amount</th>
            <th>Order Status</th>
            <th>Order Date</th>
            <th>Payment Method</th>
            <th class="actions-cell">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="order in paginatedOrders"
            :key="order.id"
            :class="{ selected: selectedOrders.includes(order.id) }"
          >
            <td class="checkbox-cell">
              <input
                type="checkbox"
                :checked="selectedOrders.includes(order.id)"
                class="checkbox"
                @change="toggleSelect(order.id)"
              />
            </td>
            <td class="order-id-cell">
              <router-link
                :to="`/merchant/orders/${order.id}`"
                class="order-link"
              >
                #{{ order.id }}
              </router-link>
            </td>
            <td class="customer-cell">
              <div class="customer-info">
                <img :src="order.customerAvatar" :alt="order.customerName" class="customer-avatar" />
                <span class="customer-name">{{ order.customerName }}</span>
              </div>
            </td>
            <td class="amount-cell">${{ order.totalAmount.toFixed(2) }}</td>
            <td>
              <span :class="['status-badge', order.status]">
                {{ getStatusLabel(order.status) }}
              </span>
            </td>
            <td class="date-cell">{{ formatDate(order.orderDate) }}</td>
            <td class="payment-cell">
              <div class="payment-method">
                <svg v-if="order.paymentMethod === 'credit_card'" class="payment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
                <svg v-else-if="order.paymentMethod === 'paypal'" class="payment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M7 11l2-9h4l-2 9h4l-2 9h-4l2-9h-4z" />
                </svg>
                <svg v-else class="payment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
                <span>{{ getPaymentLabel(order.paymentMethod) }}</span>
              </div>
            </td>
            <td class="actions-cell">
              <div class="action-buttons">
                <button
                  class="action-btn view-btn"
                  title="View Details"
                  @click="viewOrderDetails(order.id)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
                <button
                  v-if="order.status === 'pending_shipment'"
                  class="action-btn ship-btn"
                  title="Process Shipment"
                  @click="processShipment(order.id)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                </button>
                <button
                  class="action-btn contact-btn"
                  title="Contact Customer"
                  @click="contactCustomer(order)"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State -->
      <div v-if="filteredOrders.length === 0" class="empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
        <h3>No orders found</h3>
        <p>Try adjusting your search or filter criteria</p>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="filteredOrders.length > 0" class="pagination">
      <div class="pagination-info">
        Showing {{ paginationStart }} to {{ paginationEnd }} of {{ filteredOrders.length }} orders
      </div>
      <div class="pagination-controls">
        <button
          class="pagination-btn"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          v-for="page in visiblePages"
          :key="page"
          class="pagination-btn page-number"
          :class="{ active: page === currentPage }"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
        <button
          class="pagination-btn"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
      <div class="page-size-selector">
        <span>Rows per page:</span>
        <select v-model="pageSize" class="page-size-select" @change="handlePageSizeChange">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const store = useStore()

// Search and Filter State
const searchQuery = ref('')
const selectedStatus = ref('')
const dateRange = ref({
  start: '',
  end: ''
})

// Pagination State
const currentPage = ref(1)
const pageSize = ref(10)

// Selection State
const selectedOrders = ref([])

// Mock Order Data
const orders = ref([
  {
    id: 'ORD-2024001',
    customerName: 'John Smith',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    totalAmount: 259.99,
    status: 'pending_shipment',
    orderDate: '2024-01-15T10:30:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024002',
    customerName: 'Emily Chen',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    totalAmount: 89.50,
    status: 'shipped',
    orderDate: '2024-01-15T09:15:00',
    paymentMethod: 'paypal'
  },
  {
    id: 'ORD-2024003',
    customerName: 'Michael Johnson',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    totalAmount: 445.00,
    status: 'completed',
    orderDate: '2024-01-14T16:45:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024004',
    customerName: 'Sarah Williams',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    totalAmount: 125.75,
    status: 'pending_payment',
    orderDate: '2024-01-14T14:20:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024005',
    customerName: 'David Brown',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    totalAmount: 312.00,
    status: 'canceled',
    orderDate: '2024-01-13T11:30:00',
    paymentMethod: 'paypal'
  },
  {
    id: 'ORD-2024006',
    customerName: 'Lisa Anderson',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa',
    totalAmount: 178.25,
    status: 'refunded',
    orderDate: '2024-01-13T09:00:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024007',
    customerName: 'James Wilson',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
    totalAmount: 567.80,
    status: 'pending_shipment',
    orderDate: '2024-01-12T15:45:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024008',
    customerName: 'Jennifer Taylor',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jennifer',
    totalAmount: 94.99,
    status: 'shipped',
    orderDate: '2024-01-12T13:20:00',
    paymentMethod: 'paypal'
  },
  {
    id: 'ORD-2024009',
    customerName: 'Robert Martinez',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Robert',
    totalAmount: 234.50,
    status: 'completed',
    orderDate: '2024-01-11T10:10:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024010',
    customerName: 'Amanda Garcia',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amanda',
    totalAmount: 156.00,
    status: 'pending_payment',
    orderDate: '2024-01-11T08:30:00',
    paymentMethod: 'paypal'
  },
  {
    id: 'ORD-2024011',
    customerName: 'Christopher Lee',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Christopher',
    totalAmount: 423.75,
    status: 'pending_shipment',
    orderDate: '2024-01-10T17:00:00',
    paymentMethod: 'credit_card'
  },
  {
    id: 'ORD-2024012',
    customerName: 'Jessica White',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica',
    totalAmount: 78.25,
    status: 'completed',
    orderDate: '2024-01-10T14:45:00',
    paymentMethod: 'credit_card'
  }
])

// Computed: Filtered Orders
const filteredOrders = computed(() => {
  let result = orders.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(order =>
      order.id.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query)
    )
  }

  // Status filter
  if (selectedStatus.value) {
    result = result.filter(order => order.status === selectedStatus.value)
  }

  // Date range filter
  if (dateRange.value.start) {
    const startDate = new Date(dateRange.value.start)
    result = result.filter(order => new Date(order.orderDate) >= startDate)
  }
  if (dateRange.value.end) {
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)
    result = result.filter(order => new Date(order.orderDate) <= endDate)
  }

  return result
})

// Computed: Paginated Orders
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

// Computed: Total Pages
const totalPages = computed(() => {
  return Math.ceil(filteredOrders.value.length / pageSize.value)
})

// Computed: Visible Pages
const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 5) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 3) {
      pages.push(1, 2, 3, 4, 5)
    } else if (current >= total - 2) {
      pages.push(total - 4, total - 3, total - 2, total - 1, total)
    } else {
      pages.push(current - 2, current - 1, current, current + 1, current + 2)
    }
  }

  return pages
})

// Computed: Pagination Info
const paginationStart = computed(() => {
  return (currentPage.value - 1) * pageSize.value + 1
})

const paginationEnd = computed(() => {
  return Math.min(currentPage.value * pageSize.value, filteredOrders.value.length)
})

// Computed: Selection State
const isAllSelected = computed(() => {
  return filteredOrders.value.length > 0 &&
    filteredOrders.value.every(order => selectedOrders.value.includes(order.id))
})

const isIndeterminate = computed(() => {
  const selectedCount = filteredOrders.value.filter(order =>
    selectedOrders.value.includes(order.id)
  ).length
  return selectedCount > 0 && selectedCount < filteredOrders.value.length
})

// Methods
const getStatusLabel = (status) => {
  const labels = {
    pending_payment: 'Pending Payment',
    pending_shipment: 'Pending Shipment',
    shipped: 'Shipped',
    completed: 'Completed',
    canceled: 'Canceled',
    refunded: 'Refunded'
  }
  return labels[status] || status
}

const getPaymentLabel = (method) => {
  const labels = {
    credit_card: 'Credit Card',
    paypal: 'PayPal',
    bank_transfer: 'Bank Transfer'
  }
  return labels[method] || method
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleFilterChange = () => {
  currentPage.value = 1
}

const handlePageSizeChange = () => {
  currentPage.value = 1
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedOrders.value = []
  } else {
    selectedOrders.value = filteredOrders.value.map(order => order.id)
  }
}

const toggleSelect = (orderId) => {
  const index = selectedOrders.value.indexOf(orderId)
  if (index === -1) {
    selectedOrders.value.push(orderId)
  } else {
    selectedOrders.value.splice(index, 1)
  }
}

const clearSelection = () => {
  selectedOrders.value = []
}

const viewOrderDetails = (orderId) => {
  router.push(`/merchant/orders/${orderId}`)
}

const processShipment = async (orderId) => {
  if (!confirm('Process shipment for this order?')) return
  const res = await store.dispatch('order/updateOrderStatus', { orderId, status: 'shipped' })
  if (res.success) {
    alert(`Order ${orderId} has been shipped successfully`)
    const order = orders.value.find(o => o.id === orderId)
    if (order) order.status = 'shipped'
  } else {
    alert(`Failed to ship order: ${res.message}`)
  }
}

const contactCustomer = (order) => {
  console.log('Contacting customer:', order.customerName)
  alert(`Contact ${order.customerName} about order ${order.id}`)
}

const handleBulkShip = async () => {
  if (!confirm(`Process shipment for ${selectedOrders.value.length} orders?`)) return
  let successCount = 0
  for (const orderId of selectedOrders.value) {
    const res = await store.dispatch('order/updateOrderStatus', { orderId, status: 'shipped' })
    if (res.success) {
      successCount++
      const order = orders.value.find(o => o.id === orderId)
      if (order) order.status = 'shipped'
    }
  }
  alert(`Successfully shipped ${successCount} out of ${selectedOrders.value.length} orders.`)
  clearSelection()
}

const handleExport = () => {
  console.log('Exporting orders...')
  alert('Exporting orders to CSV...')
}

// Watch for filter changes to reset selection
watch([searchQuery, selectedStatus, dateRange], () => {
  selectedOrders.value = []
})
</script>

<style scoped>
/* Order Management Container */
.order-management {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Main content sections with background */
.orders-section,
.orders-table-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Page Header */
.page-header {
  margin-bottom: 0;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.page-subtitle {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

/* Toolbar */
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 16px;
  padding: 16px;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.toolbar-left {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
}

.toolbar-right {
  flex-shrink: 0;
}

/* Search */
.search-container {
  position: relative;
  width: 320px;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #999;
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 40px;
  font-size: 0.875rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #FFFFFF;
  color: #333333;
  transition: all 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.search-input::placeholder {
  color: #999;
}

/* Filters */
.filters {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.filter-group {
  position: relative;
}

.filter-select {
  appearance: none;
  padding: 10px 36px 10px 12px;
  font-size: 0.875rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #FFFFFF;
  color: #333333;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 160px;
}

.filter-select:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.select-arrow {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #999;
  pointer-events: none;
}

.date-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input {
  padding: 10px 12px;
  font-size: 0.875rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #FFFFFF;
  color: #333333;
  cursor: pointer;
  transition: all 0.2s ease;
}

.date-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.date-separator {
  font-size: 0.875rem;
  color: #666;
}

/* Export Button */
.export-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #FFFFFF;
  background: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.export-btn:hover {
  background: #9668f0;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
}

.export-btn:active {
  transform: translateY(0);
}

.btn-icon {
  width: 18px;
  height: 18px;
}

/* Bulk Actions Bar */
.bulk-actions-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 16px;
  background: rgba(168, 123, 255, 0.08);
  border: 1px solid rgba(168, 123, 255, 0.2);
  border-radius: 8px;
}

.selected-count {
  font-size: 0.875rem;
  font-weight: 500;
  color: #A87BFF;
}

.bulk-actions {
  display: flex;
  gap: 8px;
}

.bulk-action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #FFFFFF;
  background: #A87BFF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.bulk-action-btn:hover {
  background: #9668f0;
}

.bulk-action-btn.secondary {
  color: #666;
  background: #FFFFFF;
  border: 1px solid #e0e0e0;
}

.bulk-action-btn.secondary:hover {
  background: #f5f5f5;
  border-color: #ccc;
}

.action-icon {
  width: 16px;
  height: 16px;
}

/* Table Container */
.table-container {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

/* Order Table */
.order-table {
  width: 100%;
  border-collapse: collapse;
}

.order-table thead {
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.order-table th {
  padding: 14px 16px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-align: left;
}

.order-table td {
  padding: 16px;
  font-size: 0.875rem;
  color: #333333;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: middle;
}

.order-table tbody tr {
  transition: background 0.15s ease;
}

.order-table tbody tr:hover {
  background: #fafafa;
}

.order-table tbody tr.selected {
  background: rgba(168, 123, 255, 0.04);
}

/* Checkbox */
.checkbox-cell {
  width: 48px;
  text-align: center;
}

.checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #A87BFF;
}

/* Order ID */
.order-id-cell {
  width: 140px;
}

.order-link {
  font-weight: 600;
  color: #A87BFF;
  text-decoration: none;
  transition: color 0.2s ease;
}

.order-link:hover {
  color: #9668f0;
  text-decoration: underline;
}

/* Customer Cell */
.customer-cell {
  min-width: 180px;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.customer-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.customer-name {
  font-weight: 500;
}

/* Amount Cell */
.amount-cell {
  font-weight: 600;
  color: #333333;
}

/* Status Badge */
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 20px;
  text-transform: capitalize;
}

.status-badge.pending_payment {
  background: #fff3cd;
  color: #856404;
}

.status-badge.pending_shipment {
  background: #e3f2fd;
  color: #1565c0;
}

.status-badge.shipped {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-badge.completed {
  background: #f3e5f5;
  color: #7b1fa2;
}

.status-badge.canceled {
  background: #ffebee;
  color: #c62828;
}

.status-badge.refunded {
  background: #fce4ec;
  color: #ad1457;
}

/* Date Cell */
.date-cell {
  white-space: nowrap;
  color: #666;
}

/* Payment Cell */
.payment-cell {
  min-width: 140px;
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 8px;
}

.payment-icon {
  width: 18px;
  height: 18px;
  color: #666;
}

/* Actions Cell */
.actions-cell {
  width: 120px;
  text-align: right;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn svg {
  width: 18px;
  height: 18px;
}

.view-btn {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.view-btn:hover {
  background: rgba(168, 123, 255, 0.2);
}

.ship-btn {
  background: rgba(46, 125, 50, 0.1);
  color: #2e7d32;
}

.ship-btn:hover {
  background: rgba(46, 125, 50, 0.2);
}

.contact-btn {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.contact-btn:hover {
  background: rgba(52, 152, 219, 0.2);
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  width: 64px;
  height: 64px;
  color: #ccc;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #FFFFFF;
  border-top: 1px solid #f0f0f0;
}

.pagination-info {
  font-size: 0.8125rem;
  color: #666;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
  background: #FFFFFF;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: #f5f5f5;
  border-color: #ccc;
}

.pagination-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.pagination-btn svg {
  width: 16px;
  height: 16px;
}

.pagination-btn.page-number.active {
  background: #A87BFF;
  border-color: #A87BFF;
  color: #FFFFFF;
}

.pagination-btn.page-number.active:hover {
  background: #9668f0;
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  color: #666;
}

.page-size-select {
  padding: 6px 28px 6px 10px;
  font-size: 0.8125rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #FFFFFF;
  color: #333333;
  cursor: pointer;
}

.page-size-select:focus {
  outline: none;
  border-color: #A87BFF;
}

/* Transitions */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Responsive */
@media (max-width: 1200px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-right {
    display: flex;
    justify-content: flex-end;
  }

  .search-container {
    width: 100%;
  }

  .filters {
    flex-wrap: wrap;
  }

  .filter-select {
    min-width: 140px;
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.25rem;
  }

  .toolbar {
    padding: 12px;
  }

  .date-filter {
    flex-direction: column;
    align-items: stretch;
  }

  .date-separator {
    text-align: center;
  }

  .bulk-actions-bar {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .bulk-actions {
    width: 100%;
  }

  .bulk-action-btn {
    flex: 1;
    justify-content: center;
  }

  .table-container {
    overflow-x: auto;
  }

  .order-table {
    min-width: 900px;
  }

  .pagination {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }

  .pagination-info {
    order: 2;
  }

  .pagination-controls {
    order: 1;
  }

  .page-size-selector {
    order: 3;
  }
}
</style>
