<template>
  <div class="order-detail-content">
    <div class="form-header">
      <router-link to="/merchant/orders" class="back-link">
        ← Back to Orders
      </router-link>
      <h1 class="page-title">Order #{{ orderId }}</h1>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading order details...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button class="btn-primary" @click="loadOrder">Retry</button>
    </div>

    <div v-else-if="order" class="order-detail-grid">
      <!-- Order Summary -->
      <div class="order-card">
        <h2 class="card-title">Order Summary</h2>
        <div class="order-summary">
          <div class="order-id">#{{ order.id }}</div>
          <div class="order-meta">
            <span class="status-tag" :class="order.status">
              {{ formatStatus(order.status) }}
            </span>
            <span class="payment-status" :class="order.paymentStatus">
              {{ formatPaymentStatus(order.paymentStatus) }}
            </span>
          </div>
          <div class="order-date">
            <span class="label">Order Date:</span>
            <span class="value">{{ formatDate(order.orderDate) }}</span>
          </div>
          <div class="order-total">
            <span class="label">Total Amount:</span>
            <span class="value">${{ order.pricing.total.toFixed(2) }}</span>
          </div>
        </div>
        <div class="action-buttons">
          <button 
            v-if="order.paymentStatus === 'unpaid'" 
            class="btn-primary"
            @click="handleMarkAsPaid"
          >
            Mark as Paid
          </button>
          <button class="btn-secondary" @click="showUpdateStatusModal = true">
            Update Status
          </button>
          <button 
            v-if="order.paymentStatus === 'paid'" 
            class="btn-danger"
            @click="handleRefund"
          >
            Refund Order
          </button>
        </div>
      </div>

      <!-- Customer Information -->
      <div class="order-card">
        <h2 class="card-title">Customer Information</h2>
        <div class="customer-info">
          <div class="customer-name">{{ order.customer.name }}</div>
          <div class="info-row">
            <span class="label">Email:</span>
            <span class="value">{{ order.customer.email }}</span>
          </div>
          <div class="info-row">
            <span class="label">Phone:</span>
            <span class="value">{{ order.customer.phone }}</span>
          </div>
          <div class="info-section">
            <div class="section-title">Shipping Address</div>
            <div class="address">
              {{ order.shippingAddress.street }}<br>
              {{ order.shippingAddress.city }}, {{ order.shippingAddress.state }} {{ order.shippingAddress.zip }}<br>
              {{ order.shippingAddress.country }}
            </div>
          </div>
          <div class="info-section">
            <div class="section-title">Billing Address</div>
            <div class="address">
              {{ order.billingAddress.street }}<br>
              {{ order.billingAddress.city }}, {{ order.billingAddress.state }} {{ order.billingAddress.zip }}<br>
              {{ order.billingAddress.country }}
            </div>
          </div>
        </div>
      </div>

      <!-- Ordered Products -->
      <div class="order-card full-width">
        <h2 class="card-title">Ordered Products</h2>
        <table class="order-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in order.items" :key="item.productId">
              <td>
                <div class="product-cell">
                  <img v-if="item.image" :src="item.image" :alt="item.name" class="product-image">
                  <span class="product-name">{{ item.name }}</span>
                </div>
              </td>
              <td>{{ item.sku }}</td>
              <td>{{ item.quantity }}</td>
              <td>${{ item.unitPrice.toFixed(2) }}</td>
              <td>${{ (item.quantity * item.unitPrice).toFixed(2) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-right">Subtotal:</td>
              <td>${{ order.pricing.subtotal.toFixed(2) }}</td>
            </tr>
            <tr>
              <td colspan="4" class="text-right">Shipping:</td>
              <td>${{ order.pricing.shipping.toFixed(2) }}</td>
            </tr>
            <tr v-if="order.pricing.discount > 0">
              <td colspan="4" class="text-right">Discount:</td>
              <td class="discount">-${{ order.pricing.discount.toFixed(2) }}</td>
            </tr>
            <tr>
              <td colspan="4" class="text-right">Tax:</td>
              <td>${{ order.pricing.tax.toFixed(2) }}</td>
            </tr>
            <tr class="grand-total">
              <td colspan="4" class="text-right">Grand Total:</td>
              <td>${{ order.pricing.total.toFixed(2) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Order History Timeline -->
      <div class="order-card">
        <h2 class="card-title">Order History</h2>
        <div class="timeline">
          <div 
            v-for="(event, index) in order.timeline" 
            :key="index" 
            class="timeline-item"
          >
            <div class="timeline-time">{{ formatDateTime(event.time) }}</div>
            <div class="timeline-content">
              <div class="timeline-status">{{ formatStatus(event.status) }}</div>
              <div class="timeline-note">{{ event.note }}</div>
              <div v-if="event.tracking" class="timeline-tracking">
                Tracking: {{ event.tracking }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Notes -->
      <div class="order-card">
        <h2 class="card-title">Order Notes</h2>
        <div class="notes-section">
          <div v-if="order.notes && order.notes.length > 0" class="notes-list">
            <div v-for="(note, index) in order.notes" :key="index" class="note-item">
              <div class="note-time">{{ formatDateTime(note.time) }}</div>
              <div class="note-content">{{ note.content }}</div>
            </div>
          </div>
          <div v-else class="empty-notes">
            <p>No notes yet</p>
          </div>
          <div class="add-note">
            <textarea 
              v-model="newNote"
              class="form-textarea"
              placeholder="Add a note..."
              rows="3"
            ></textarea>
            <button class="btn-primary btn-sm" @click="handleAddNote" :disabled="!newNote.trim()">
              Add Note
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Update Status Modal -->
    <div v-if="showUpdateStatusModal" class="modal-overlay" @click="showUpdateStatusModal = false">
      <div class="modal-content" @click.stop>
        <h3 class="modal-title">Update Order Status</h3>
        <div class="modal-body">
          <select v-model="selectedStatus" class="form-select">
            <option value="pending_payment">Pending Payment</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input 
            v-model="statusNote"
            type="text"
            class="form-input"
            placeholder="Add a note (optional)"
            style="margin-top: 12px;"
          >
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showUpdateStatusModal = false">Cancel</button>
          <button class="btn-primary" @click="handleUpdateStatus" :disabled="!selectedStatus">
            Update Status
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'

const store = useStore()
const route = useRoute()
const message = useMessage()

const orderId = computed(() => route.params.id)
const loading = ref(true)
const error = ref(null)
const order = ref(null)
const showUpdateStatusModal = ref(false)
const selectedStatus = ref('')
const statusNote = ref('')
const newNote = ref('')

const formatStatus = (status) => {
  const statusMap = {
    'pending_payment': 'Pending Payment',
    'processing': 'Processing',
    'shipped': 'Shipped',
    'delivered': 'Delivered',
    'cancelled': 'Cancelled',
    'refunded': 'Refunded'
  }
  return statusMap[status] || status
}

const formatPaymentStatus = (status) => {
  const statusMap = {
    'paid': 'Paid',
    'unpaid': 'Unpaid',
    'refunded': 'Refunded'
  }
  return statusMap[status] || status
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadOrder = async () => {
  loading.value = true
  error.value = null
  
  const result = await store.dispatch('order/fetchOrder', orderId.value)
  
  if (result.success) {
    order.value = result.order
  } else {
    error.value = result.message || 'Failed to load order'
    message.error(error.value)
  }
  
  loading.value = false
}

const handleMarkAsPaid = async () => {
  const result = await store.dispatch('order/updateOrderStatus', {
    orderId: orderId.value,
    status: 'processing',
    note: 'Payment received'
  })
  
  if (result.success) {
    order.value = result.order
    message.success('Order marked as paid')
  } else {
    message.error(result.message || 'Failed to update order')
  }
}

const handleUpdateStatus = async () => {
  const result = await store.dispatch('order/updateOrderStatus', {
    orderId: orderId.value,
    status: selectedStatus.value,
    note: statusNote.value || `Status changed to ${selectedStatus.value}`
  })
  
  if (result.success) {
    order.value = result.order
    message.success('Order status updated')
    showUpdateStatusModal.value = false
    selectedStatus.value = ''
    statusNote.value = ''
  } else {
    message.error(result.message || 'Failed to update order status')
  }
}

const handleAddNote = async () => {
  const result = await store.dispatch('order/addOrderNote', {
    orderId: orderId.value,
    note: newNote.value
  })
  
  if (result.success) {
    await loadOrder()
    message.success('Note added')
    newNote.value = ''
  } else {
    message.error(result.message || 'Failed to add note')
  }
}

const handleRefund = async () => {
  if (confirm('Are you sure you want to refund this order?')) {
    const result = await store.dispatch('order/updateOrderStatus', {
      orderId: orderId.value,
      status: 'refunded',
      note: 'Order refunded'
    })
    
    if (result.success) {
      order.value = result.order
      message.success('Order refunded')
    } else {
      message.error(result.message || 'Failed to refund order')
    }
  }
}

onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.order-detail-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Order cards with background */
.order-card,
.order-info-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.form-header {
  margin-bottom: 8px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  color: #A87BFF;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 12px;
}

.back-link:hover {
  text-decoration: underline;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(168, 123, 255, 0.2);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.order-detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.order-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.order-card.full-width {
  grid-column: 1 / -1;
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.order-summary {
  margin-bottom: 20px;
}

.order-id {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333333;
  margin-bottom: 12px;
}

.order-meta {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.status-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-tag.pending_payment { background: #fff3cd; color: #856404; }
.status-tag.processing { background: #cce5ff; color: #004085; }
.status-tag.shipped { background: rgba(168, 123, 255, 0.1); color: #A87BFF; }
.status-tag.delivered { background: #d4edda; color: #155724; }
.status-tag.cancelled { background: #e2e3e5; color: #383d41; }
.status-tag.refunded { background: #f8d7da; color: #721c24; }

.payment-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.payment-status.paid { background: #d4edda; color: #155724; }
.payment-status.unpaid { background: #f8d7da; color: #721c24; }
.payment-status.refunded { background: #fff3cd; color: #856404; }

.order-date,
.order-total {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 0.875rem;
}

.order-date .label,
.order-total .label {
  color: #666666;
}

.order-date .value,
.order-total .value {
  color: #333333;
  font-weight: 500;
}

.order-total .value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #A87BFF;
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.customer-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 0.875rem;
}

.info-row .label {
  color: #666666;
}

.info-row .value {
  color: #333333;
}

.info-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8px;
}

.address {
  font-size: 0.875rem;
  color: #666666;
  line-height: 1.6;
}

.order-table {
  width: 100%;
  border-collapse: collapse;
}

.order-table th {
  text-align: left;
  padding: 12px 16px;
  background: #F5F7FA;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666666;
  text-transform: uppercase;
}

.order-table td {
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  font-size: 0.875rem;
  color: #333333;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.product-name {
  font-weight: 500;
}

.text-right {
  text-align: right;
}

.discount {
  color: #e74c3c;
}

.grand-total td {
  font-weight: 700;
  font-size: 1rem;
  border-top: 2px solid rgba(0, 0, 0, 0.06);
  padding-top: 16px;
}

.timeline {
  position: relative;
  padding-left: 24px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: rgba(0, 0, 0, 0.08);
}

.timeline-item {
  position: relative;
  padding-bottom: 24px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: -20px;
  top: 4px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #A87BFF;
  border: 2px solid #FFFFFF;
}

.timeline-time {
  font-size: 0.75rem;
  color: #999999;
  margin-bottom: 4px;
}

.timeline-content {
  font-size: 0.875rem;
  color: #333333;
}

.timeline-status {
  font-weight: 600;
  margin-bottom: 4px;
}

.timeline-note {
  color: #666666;
  margin-bottom: 4px;
}

.timeline-tracking {
  color: #A87BFF;
  font-weight: 500;
}

.notes-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.note-item {
  padding: 12px;
  background: #F5F7FA;
  border-radius: 8px;
}

.note-time {
  font-size: 0.75rem;
  color: #999999;
  margin-bottom: 4px;
}

.note-content {
  font-size: 0.875rem;
  color: #333333;
}

.empty-notes {
  text-align: center;
  padding: 20px;
  color: #999999;
}

.add-note {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn-sm {
  padding: 10px 20px;
  font-size: 0.875rem;
  align-self: flex-start;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 20px 0;
}

.modal-body {
  margin-bottom: 20px;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.btn-primary {
  padding: 14px 32px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 14px 32px;
  background: #FFFFFF;
  color: #666666;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

.btn-danger {
  padding: 14px 32px;
  background: #e74c3c;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-danger:hover {
  background: #c0392b;
}

@media (max-width: 992px) {
  .order-detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
  }
  
  .btn-primary,
  .btn-secondary,
  .btn-danger {
    width: 100%;
  }
  
  .order-table {
    font-size: 0.75rem;
  }
  
  .product-image {
    width: 40px;
    height: 40px;
  }
}
</style>
