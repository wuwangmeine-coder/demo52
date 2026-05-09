<template>
  <div class="customers-page">
    <div class="page-header">
      <h1 class="page-title">Customer Management</h1>
    </div>

    <!-- Actions & Filters Section -->
    <div class="actions-section">
      <div class="search-bar">
        <input
          type="text"
          class="search-input"
          v-model="filters.search"
          placeholder="Search by name or email"
          @input="handleSearch"
        >
      </div>

      <div class="filters-group">
        <select class="filter-select" v-model="filters.group" @change="handleFilter">
          <option value="">All Customer Groups</option>
          <option v-for="group in customerGroups" :key="group" :value="group">
            {{ group }}
          </option>
        </select>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading customers...</p>
    </div>

    <!-- Customers Table -->
    <div v-else class="table-container">
      <table class="customers-table">
        <thead>
          <tr>
            <th>Avatar</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Orders</th>
            <th>Total Spent</th>
            <th>Registered</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="customer in filteredCustomers" :key="customer.id">
            <td>
              <img
                v-if="customer.avatar"
                :src="customer.avatar"
                :alt="customer.name"
                class="customer-avatar"
              >
              <div v-else class="avatar-placeholder">
                {{ getInitials(customer.name) }}
              </div>
            </td>
            <td>
              <span class="customer-name">{{ customer.name }}</span>
            </td>
            <td>{{ customer.email }}</td>
            <td>{{ customer.phone || 'N/A' }}</td>
            <td>
              <span class="order-count">{{ customer.totalOrders || 0 }}</span>
            </td>
            <td>
              <span class="total-spent">${{ (customer.totalSpent || 0).toFixed(2) }}</span>
            </td>
            <td>{{ formatRegistrationDate(customer.registeredAt) }}</td>
            <td>
              <div class="action-buttons">
                <button
                  class="btn-icon btn-view"
                  @click="handleViewCustomer(customer)"
                  title="View Details"
                >
                  View
                </button>
                <button
                  class="btn-icon btn-edit"
                  @click="handleEditCustomer(customer)"
                  title="Edit"
                >
                  Edit
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State -->
      <div v-if="filteredCustomers.length === 0" class="empty-state">
        <p>No customers found</p>
      </div>
    </div>

    <!-- Customer Details Modal -->
    <div v-if="showViewModal" class="modal-overlay" @click="closeViewModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Customer Details</h2>
          <button class="modal-close" @click="closeViewModal">×</button>
        </div>
        <div class="modal-body">
          <div class="customer-detail-grid">
            <!-- Left Column: Profile Info -->
            <div class="profile-section">
              <div class="profile-avatar">
                <img
                  v-if="selectedCustomer.avatar"
                  :src="selectedCustomer.avatar"
                  :alt="selectedCustomer.name"
                  class="detail-avatar"
                >
                <div v-else class="avatar-placeholder large">
                  {{ getInitials(selectedCustomer.name) }}
                </div>
              </div>
              <h3 class="profile-name">{{ selectedCustomer.name }}</h3>
              <p class="profile-email">{{ selectedCustomer.email }}</p>
              <div class="profile-stats">
                <div class="stat-item">
                  <span class="stat-label">Total Orders</span>
                  <span class="stat-value">{{ selectedCustomer.totalOrders || 0 }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">Total Spent</span>
                  <span class="stat-value">${{ (selectedCustomer.totalSpent || 0).toFixed(2) }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">Customer Since</span>
                  <span class="stat-value">{{ formatRegistrationDate(selectedCustomer.registeredAt) }}</span>
                </div>
              </div>
            </div>

            <!-- Right Column: Details -->
            <div class="details-section">
              <div class="detail-card">
                <h4 class="detail-card-title">Contact Information</h4>
                <div class="info-list">
                  <div class="info-item">
                    <span class="info-label">Email:</span>
                    <span class="info-value">{{ selectedCustomer.email }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Phone:</span>
                    <span class="info-value">{{ selectedCustomer.phone || 'Not provided' }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">Group:</span>
                    <span class="info-value">{{ selectedCustomer.group || 'Regular' }}</span>
                  </div>
                </div>
              </div>

              <div class="detail-card">
                <h4 class="detail-card-title">Shipping Address</h4>
                <div class="info-list">
                  <div class="info-item" v-if="selectedCustomer.addresses && selectedCustomer.addresses.length > 0">
                    <span class="info-value">{{ formatAddress(selectedCustomer.addresses[0]) }}</span>
                  </div>
                  <div class="info-item" v-else>
                    <span class="info-value no-data">No address provided</span>
                  </div>
                </div>
              </div>

              <div class="detail-card" v-if="selectedCustomer.orders && selectedCustomer.orders.length > 0">
                <h4 class="detail-card-title">Recent Orders</h4>
                <div class="orders-list">
                  <div
                    v-for="order in selectedCustomer.orders.slice(0, 5)"
                    :key="order.id"
                    class="order-item"
                  >
                    <div class="order-info">
                      <span class="order-id">{{ order.id }}</span>
                      <span class="order-date">{{ formatDate(order.date) }}</span>
                    </div>
                    <div class="order-amount">${{ order.amount.toFixed(2) }}</div>
                    <span :class="['order-status', getOrderStatusClass(order.status)]">
                      {{ order.status }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeViewModal">Close</button>
          <button
            class="btn-primary"
            @click="handleEditCustomer(selectedCustomer); closeViewModal()"
          >
            Edit Customer
          </button>
        </div>
      </div>
    </div>

    <!-- Edit Customer Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="closeEditModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Edit Customer</h2>
          <button class="modal-close" @click="closeEditModal">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSaveCustomer" class="edit-form">
            <div class="form-group">
              <label class="form-label required">Name</label>
              <input
                type="text"
                class="form-input"
                v-model="editForm.name"
                required
              >
            </div>

            <div class="form-group">
              <label class="form-label required">Email</label>
              <input
                type="email"
                class="form-input"
                v-model="editForm.email"
                required
              >
            </div>

            <div class="form-group">
              <label class="form-label">Phone</label>
              <input
                type="tel"
                class="form-input"
                v-model="editForm.phone"
              >
            </div>

            <div class="form-group">
              <label class="form-label">Customer Group</label>
              <select class="form-select" v-model="editForm.group">
                <option value="Regular">Regular</option>
                <option value="VIP">VIP</option>
                <option value="Wholesale">Wholesale</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Address</label>
              <textarea
                class="form-textarea"
                v-model="editForm.address"
                rows="3"
                placeholder="Enter full address"
              ></textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeEditModal">Cancel</button>
          <button type="submit" class="btn-primary" @click="handleSaveCustomer">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const store = useStore()

const loading = ref(false)
const filters = ref({
  search: '',
  group: ''
})

const customerGroups = ['Regular', 'VIP', 'Wholesale']

const showViewModal = ref(false)
const showEditModal = ref(false)
const selectedCustomer = ref({})
const editForm = ref({})

const customers = computed(() => store.state.customer.customers)

const filteredCustomers = computed(() => {
  let result = [...customers.value]

  // Filter by search
  if (filters.value.search) {
    const search = filters.value.search.toLowerCase()
    result = result.filter(c =>
      c.name.toLowerCase().includes(search) ||
      c.email.toLowerCase().includes(search)
    )
  }

  // Filter by group
  if (filters.value.group) {
    result = result.filter(c => c.group === filters.value.group)
  }

  return result
})

const getInitials = (name) => {
  if (!name) return '??'
  const parts = name.split(' ')
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

const formatRegistrationDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

const formatAddress = (address) => {
  if (!address) return ''
  const parts = []
  if (address.street) parts.push(address.street)
  if (address.city) parts.push(address.city)
  if (address.state) parts.push(address.state)
  if (address.zip) parts.push(address.zip)
  if (address.country) parts.push(address.country)
  return parts.join(', ')
}

const getOrderStatusClass = (status) => {
  switch (status) {
    case 'delivered': return 'status-success'
    case 'shipped': return 'status-info'
    case 'processing': return 'status-warning'
    case 'cancelled': return 'status-error'
    default: return ''
  }
}

const handleSearch = () => {
  // Real-time search
}

const handleFilter = () => {
  // Filter changed
}

const handleViewCustomer = (customer) => {
  selectedCustomer.value = { ...customer }
  showViewModal.value = true
}

const closeViewModal = () => {
  showViewModal.value = false
  selectedCustomer.value = {}
}

const handleEditCustomer = (customer) => {
  const defaultAddress = customer.addresses && customer.addresses.length > 0 ? customer.addresses[0] : null
  editForm.value = {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone || '',
    group: customer.group || 'Regular',
    address: defaultAddress ? formatAddress(defaultAddress) : ''
  }
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editForm.value = {}
}

const handleSaveCustomer = async () => {
  try {
    const { id, ...data } = editForm.value
    const result = await store.dispatch('customer/updateCustomer', { id, data })
    if (result.success) {
      console.log('Customer updated successfully')
      closeEditModal()
      await store.dispatch('customer/fetchCustomers')
    } else {
      console.error('Failed to update customer')
    }
  } catch (error) {
    console.error('Error updating customer:', error)
  }
}

onMounted(async () => {
  loading.value = true
  try {
    await store.dispatch('customer/fetchCustomers')
  } catch (error) {
    console.error('Failed to load customers:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.customers-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Main content sections with background */
.customers-section,
.customers-table-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-header {
  margin-bottom: 8px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.actions-section {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}

.search-bar {
  flex: 1;
  min-width: 280px;
}

.search-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  transition: all 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.filters-group {
  display: flex;
  gap: 12px;
}

.filter-select {
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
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

.loading-container p {
  color: #666666;
  font-size: 0.875rem;
  margin: 0;
}

.table-container {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.customers-table {
  width: 100%;
  border-collapse: collapse;
}

.customers-table th {
  text-align: left;
  padding: 16px;
  background: #F5F7FA;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.customers-table td {
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  font-size: 0.875rem;
  color: #333333;
}

.customers-table tbody tr:hover {
  background: #FAFBFC;
}

.customer-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  font-size: 0.875rem;
  font-weight: 600;
}

.avatar-placeholder.large {
  width: 100px;
  height: 100px;
  font-size: 2rem;
}

.customer-name {
  font-weight: 500;
  color: #333333;
}

.order-count {
  display: inline-block;
  padding: 4px 12px;
  background: #F5F7FA;
  border-radius: 12px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666666;
}

.total-spent {
  font-weight: 600;
  color: #27ae60;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-icon {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-view {
  background: #f3e5f5;
  color: #7b1fa2;
}

.btn-view:hover {
  background: #e1bee7;
}

.btn-edit {
  background: #e3f2fd;
  color: #1976d2;
}

.btn-edit:hover {
  background: #bbdefb;
}

.empty-state {
  text-align: center;
  padding: 64px 24px;
}

.empty-state p {
  color: #666666;
  font-size: 0.9375rem;
  margin: 0;
}

/* Modal Styles */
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
  border-radius: 12px;
  max-width: 900px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.modal-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: 2rem;
  color: #999999;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #F5F7FA;
  color: #333333;
}

.modal-body {
  padding: 24px;
}

.customer-detail-grid {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 32px;
}

.profile-section {
  text-align: center;
  padding-right: 24px;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.profile-avatar {
  margin-bottom: 16px;
}

.detail-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.profile-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 8px 0;
}

.profile-email {
  font-size: 0.875rem;
  color: #666666;
  margin: 0 0 24px 0;
}

.profile-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.75rem;
  color: #999999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333333;
}

.details-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-card {
  background: #F5F7FA;
  border-radius: 8px;
  padding: 20px;
}

.detail-card-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  gap: 12px;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #666666;
  min-width: 100px;
}

.info-value {
  font-size: 0.875rem;
  color: #333333;
  flex: 1;
}

.info-value.no-data {
  color: #999999;
  font-style: italic;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: #FFFFFF;
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.order-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-id {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
}

.order-date {
  font-size: 0.75rem;
  color: #999999;
}

.order-amount {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #333333;
}

.order-status {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-success {
  background: #d4edda;
  color: #155724;
}

.status-info {
  background: #cce5ff;
  color: #004085;
}

.status-warning {
  background: #fff3cd;
  color: #856404;
}

.status-error {
  background: #f8d7da;
  color: #721c24;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.btn-primary {
  padding: 12px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-secondary {
  padding: 12px 24px;
  background: #FFFFFF;
  color: #666666;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

/* Edit Form */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
}

.form-label.required::after {
  content: ' *';
  color: #e74c3c;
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

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

@media (max-width: 1200px) {
  .customers-table {
    font-size: 0.8125rem;
  }

  .customers-table th,
  .customers-table td {
    padding: 12px;
  }
}

@media (max-width: 992px) {
  .actions-section {
    flex-direction: column;
    align-items: stretch;
  }

  .search-bar {
    min-width: 100%;
  }

  .filters-group {
    flex-wrap: wrap;
  }

  .filter-select {
    flex: 1;
    min-width: 150px;
  }

  .customer-detail-grid {
    grid-template-columns: 1fr;
  }

  .profile-section {
    padding-right: 0;
    border-right: none;
    padding-bottom: 24px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  }
}

@media (max-width: 768px) {
  .customers-table {
    display: block;
    overflow-x: auto;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn-icon {
    width: 100%;
  }

  .modal-content {
    width: 95%;
  }
}
</style>
