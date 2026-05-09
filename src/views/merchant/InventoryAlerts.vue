<template>
  <div class="inventory-alerts-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">Low Stock Alerts</h1>
        <div class="breadcrumb">
          <router-link to="/merchant/dashboard" class="breadcrumb-link">Dashboard</router-link>
          <span class="breadcrumb-separator">/</span>
          <span class="breadcrumb-current">Low Stock Alerts</span>
        </div>
      </div>
    </div>

    <!-- Alert Statistics Cards -->
    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon out-of-stock">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-label">Out of Stock Products</span>
            <span class="stat-value">{{ outOfStockCount }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon low-stock">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-label">Low Stock Products</span>
            <span class="stat-value">{{ lowStockCount }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon total-value">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-label">Total Alert Value</span>
            <span class="stat-value">${{ totalAlertValue }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Alert Settings Section -->
    <section class="settings-section">
      <div class="settings-card">
        <h2 class="section-title">Alert Settings</h2>
        <div class="settings-content">
          <div class="setting-item">
            <label class="setting-label">Default Low Stock Threshold</label>
            <div class="setting-input-group">
              <input 
                type="number" 
                class="setting-input" 
                v-model.number="defaultThreshold"
                min="1"
                placeholder="10"
              >
              <button class="btn-save" @click="saveThresholdSettings">
                Save Threshold Settings
              </button>
            </div>
          </div>
          <div class="setting-item">
            <label class="setting-toggle-label">
              <span class="setting-label">Enable Email Notifications</span>
              <div class="toggle-switch" :class="{ active: emailNotificationsEnabled }" @click="toggleEmailNotifications">
                <div class="toggle-slider"></div>
              </div>
            </label>
          </div>
        </div>
      </div>
    </section>

    <!-- Out of Stock Products Section -->
    <section class="table-section">
      <div class="table-card">
        <div class="table-header">
          <h2 class="table-title">Out of Stock Products</h2>
          <span class="table-count">{{ outOfStockCount }} products</span>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product Image</th>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in outOfStockProducts" :key="product.skuId">
                <td>
                  <div class="product-image">
                    <img :src="product.imageUrl || '/placeholder.jpg'" :alt="product.productName" />
                  </div>
                </td>
                <td>
                  <router-link :to="`/merchant/products/edit/${product.productId}`" class="product-link">
                    {{ product.productName }}
                  </router-link>
                </td>
                <td>{{ product.skuCode || 'N/A' }}</td>
                <td>{{ product.categoryName || 'Uncategorized' }}</td>
                <td>
                  <span class="stock-value out-of-stock">{{ product.stockQuantity }}</span>
                </td>
                <td>{{ formatDate(product.lastUpdated) }}</td>
                <td>
                  <div class="action-buttons">
                    <button class="btn-action btn-restock" @click="openRestockModal(product)">
                      Restock
                    </button>
                    <router-link :to="`/merchant/products/edit/${product.productId}`" class="btn-action btn-edit">
                      Edit Product
                    </router-link>
                  </div>
                </td>
              </tr>
              <tr v-if="outOfStockProducts.length === 0">
                <td colspan="7" class="empty-state">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span>No out of stock products</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Low Stock Products Section -->
    <section class="table-section">
      <div class="table-card">
        <div class="table-header">
          <h2 class="table-title">Low Stock Products</h2>
          <span class="table-count">{{ lowStockProducts.length }} products</span>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product Image</th>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Current Stock</th>
                <th>Low Stock Threshold</th>
                <th>Stock Status</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in lowStockProducts" :key="product.skuId">
                <td>
                  <div class="product-image">
                    <img :src="product.imageUrl || '/placeholder.jpg'" :alt="product.productName" />
                  </div>
                </td>
                <td>
                  <router-link :to="`/merchant/products/edit/${product.productId}`" class="product-link">
                    {{ product.productName }}
                  </router-link>
                </td>
                <td>{{ product.skuCode || 'N/A' }}</td>
                <td>
                  <span class="stock-value low-stock">{{ product.stockQuantity }}</span>
                </td>
                <td>{{ product.lowStockThreshold || 10 }}</td>
                <td>
                  <div class="stock-status">
                    <div class="progress-bar">
                      <div 
                        class="progress-fill" 
                        :class="getStockProgressClass(product)"
                        :style="{ width: getStockProgress(product) + '%' }"
                      ></div>
                    </div>
                    <span class="progress-text">{{ getStockProgress(product) }}%</span>
                  </div>
                </td>
                <td>{{ formatDate(product.lastUpdated) }}</td>
                <td>
                  <div class="action-buttons">
                    <button class="btn-action btn-restock" @click="openRestockModal(product)">
                      Quick Restock
                    </button>
                    <router-link :to="`/merchant/products/edit/${product.productId}`" class="btn-action btn-edit">
                      Edit Product
                    </router-link>
                  </div>
                </td>
              </tr>
              <tr v-if="lowStockProducts.length === 0">
                <td colspan="8" class="empty-state">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span>No low stock products</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Quick Restock Modal -->
    <n-modal v-model:show="showRestockModal" preset="dialog" class="restock-modal">
      <template #header>
        <div class="modal-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
          Quick Restock
        </div>
      </template>

      <div class="modal-content">
        <div class="product-info">
          <div class="product-info-row">
            <span class="info-label">Product:</span>
            <span class="info-value">{{ selectedProduct.productName }}</span>
          </div>
          <div class="product-info-row">
            <span class="info-label">SKU:</span>
            <span class="info-value">{{ selectedProduct.skuCode || 'N/A' }}</span>
          </div>
          <div class="product-info-row">
            <span class="info-label">Current Stock:</span>
            <span class="info-value current-stock">{{ selectedProduct.stockQuantity }}</span>
          </div>
        </div>

        <div class="restock-form">
          <div class="form-group">
            <label class="form-label required">Restock Quantity</label>
            <input 
              type="number" 
              class="form-input" 
              v-model.number="restockForm.quantity"
              min="1"
              placeholder="Enter quantity"
              @input="calculateTotal"
            >
          </div>

          <div class="form-group">
            <label class="form-label">New Stock Level</label>
            <div class="form-input preview-input">
              {{ newStockLevel }}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Cost per Unit (Optional)</label>
            <div class="input-with-prefix">
              <span class="input-prefix">$</span>
              <input 
                type="number" 
                class="form-input" 
                v-model.number="restockForm.costPerUnit"
                min="0"
                step="0.01"
                placeholder="0.00"
                @input="calculateTotal"
              >
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Total Cost</label>
            <div class="form-input total-cost">
              ${{ totalCost.toFixed(2) }}
            </div>
          </div>
        </div>
      </div>

      <template #action>
        <button class="btn-modal btn-cancel" @click="closeRestockModal">
          Cancel
        </button>
        <button class="btn-modal btn-confirm" @click="confirmRestock" :disabled="restockLoading">
          {{ restockLoading ? 'Restocking...' : 'Restock Now' }}
        </button>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { NModal, useMessage, useDialog } from 'naive-ui'

const store = useStore()
const router = useRouter()
const message = useMessage()
const dialog = useDialog()

// State
const loading = ref(false)
const defaultThreshold = ref(10)
const emailNotificationsEnabled = ref(false)
const showRestockModal = ref(false)
const restockLoading = ref(false)
const selectedProduct = ref(null)

// Restock form
const restockForm = ref({
  quantity: null,
  costPerUnit: null
})

// Computed properties
const outOfStockProducts = computed(() => {
  return store.getters['inventory/outOfStockProducts']
})

const lowStockProducts = computed(() => {
  const products = store.getters['inventory/lowStockProducts']
  return products.filter(p => p.currentStock > 0)
})

const outOfStockCount = computed(() => {
  return outOfStockProducts.value.length
})

const lowStockCount = computed(() => {
  return lowStockProducts.value.length
})

const totalAlertValue = computed(() => {
  const allAlerts = [...outOfStockProducts.value, ...lowStockProducts.value]
  return allAlerts.reduce((sum, product) => {
    return sum + (product.stockQuantity * (product.price || 0))
  }, 0).toFixed(2)
})

const newStockLevel = computed(() => {
  if (!selectedProduct.value || !restockForm.value.quantity) {
    return selectedProduct.value?.stockQuantity || 0
  }
  return selectedProduct.value.stockQuantity + restockForm.value.quantity
})

const totalCost = computed(() => {
  if (!restockForm.value.quantity || !restockForm.value.costPerUnit) {
    return 0
  }
  return restockForm.value.quantity * restockForm.value.costPerUnit
})

// Methods
const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStockProgress = (product) => {
  if (product.stockQuantity === 0) return 0
  const percentage = (product.stockQuantity / product.lowStockThreshold) * 100
  return Math.min(Math.round(percentage), 100)
}

const getStockProgressClass = (product) => {
  const progress = getStockProgress(product)
  if (progress === 0) return 'critical'
  if (progress <= 50) return 'warning'
  return 'normal'
}

const saveThresholdSettings = async () => {
  if (defaultThreshold.value < 1) {
    message.error('Threshold must be at least 1')
    return
  }

  loading.value = true
  try {
    const result = await store.dispatch('inventory/saveThresholdSettings', defaultThreshold.value)
    if (result.success) {
      message.success(result.message || 'Threshold settings saved successfully')
      await store.dispatch('inventory/fetchLowStockAlerts')
    } else {
      message.error(result.message || 'Failed to save settings')
    }
  } catch (error) {
    console.error('Failed to save threshold:', error)
    message.error('Failed to save settings')
  } finally {
    loading.value = false
  }
}

const toggleEmailNotifications = () => {
  emailNotificationsEnabled.value = !emailNotificationsEnabled.value
  message.success(emailNotificationsEnabled.value ? 'Email notifications enabled' : 'Email notifications disabled')
}

const openRestockModal = (product) => {
  selectedProduct.value = product
  restockForm.value = {
    quantity: null,
    costPerUnit: null
  }
  showRestockModal.value = true
}

const closeRestockModal = () => {
  showRestockModal.value = false
  selectedProduct.value = null
  restockForm.value = {
    quantity: null,
    costPerUnit: null
  }
}

const calculateTotal = () => {
  // Computed property handles this
}

const confirmRestock = async () => {
  if (!restockForm.value.quantity || restockForm.value.quantity < 1) {
    message.error('Please enter a valid restock quantity')
    return
  }

  dialog.warning({
    title: 'Confirm Restock',
    content: `Are you sure you want to restock ${selectedProduct.value.name} with ${restockForm.value.quantity} units?`,
    positiveText: 'Confirm',
    negativeText: 'Cancel',
    onPositiveClick: async () => {
      restockLoading.value = true
      try {
        const newStock = selectedProduct.value.stockQuantity + restockForm.value.quantity
        const result = await store.dispatch('inventory/updateStock', {
          skuId: selectedProduct.value.skuId,
          quantity: newStock
        })

        if (result.success) {
          message.success('Product restocked successfully')
          await store.dispatch('inventory/fetchInventory')
          closeRestockModal()
        } else {
          message.error(result.message || 'Failed to restock product')
        }
      } catch (error) {
        message.error('Failed to restock product')
      } finally {
        restockLoading.value = false
      }
    }
  })
}

// Lifecycle
onMounted(async () => {
  loading.value = true
  try {
    await store.dispatch('inventory/fetchInventory')
  } catch (error) {
    message.error('Failed to load inventory alerts')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.inventory-alerts-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px;
  background: #F5F7FA;
  min-height: 100vh;
}

/* Stats section with background */
.stats-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Alerts sections with background */
.out-of-stock-section,
.low-stock-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Settings section with background */
.settings-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: #999;
}

.breadcrumb-link {
  color: #A87BFF;
  text-decoration: none;
  transition: color 0.2s ease;
}

.breadcrumb-link:hover {
  color: #9665ff;
}

.breadcrumb-separator {
  color: #ccc;
}

.breadcrumb-current {
  color: #666;
}

/* Stats Section */
.stats-section {
  margin-bottom: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 12px;
  flex-shrink: 0;
}

.stat-icon svg {
  width: 28px;
  height: 28px;
}

.stat-icon.out-of-stock {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.stat-icon.low-stock {
  background: rgba(243, 156, 18, 0.1);
  color: #f39c12;
}

.stat-icon.total-value {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.8125rem;
  color: #999;
  font-weight: 500;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333333;
}

/* Settings Section */
.settings-section {
  margin-bottom: 8px;
}

.settings-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.setting-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
}

.setting-input-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.setting-input {
  flex: 1;
  max-width: 200px;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  transition: all 0.2s ease;
}

.setting-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.btn-save {
  padding: 12px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.btn-save:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.setting-toggle-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.toggle-switch {
  position: relative;
  width: 52px;
  height: 28px;
  background: #E0E0E0;
  border-radius: 14px;
  transition: background 0.3s ease;
  flex-shrink: 0;
}

.toggle-switch.active {
  background: #A87BFF;
}

.toggle-slider {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  background: #FFFFFF;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease;
}

.toggle-switch.active .toggle-slider {
  transform: translateX(24px);
}

/* Table Section */
.table-section {
  margin-bottom: 8px;
}

.table-card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.table-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.table-count {
  font-size: 0.875rem;
  color: #999;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background: #F5F7FA;
}

.data-table th {
  text-align: left;
  padding: 14px 16px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table td {
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  font-size: 0.875rem;
  color: #333;
}

.data-table tbody tr:hover {
  background: #FAFAFA;
}

/* Product Image */
.product-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  background: #F5F5F5;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Product Link */
.product-link {
  color: #A87BFF;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;
}

.product-link:hover {
  color: #9665ff;
  text-decoration: underline;
}

/* Stock Value */
.stock-value {
  font-weight: 600;
}

.stock-value.out-of-stock {
  color: #e74c3c;
}

.stock-value.low-stock {
  color: #f39c12;
}

/* Stock Status */
.stock-status {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #F5F5F5;
  border-radius: 4px;
  overflow: hidden;
  min-width: 100px;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease, background 0.3s ease;
}

.progress-fill.critical {
  background: #e74c3c;
}

.progress-fill.warning {
  background: #f39c12;
}

.progress-fill.normal {
  background: #27ae60;
}

.progress-text {
  font-size: 0.75rem;
  color: #999;
  min-width: 35px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-action {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-restock {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.btn-restock:hover {
  background: rgba(168, 123, 255, 0.2);
}

.btn-edit {
  background: #F5F5F5;
  color: #666;
}

.btn-edit:hover {
  background: #E0E0E0;
  color: #333;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 48px 16px !important;
  color: #999;
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin: 0 auto 16px;
  color: #ccc;
}

.empty-state span {
  display: block;
  font-size: 0.9375rem;
}

/* Modal */
.restock-modal {
  max-width: 500px;
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
}

.modal-header svg {
  width: 24px;
  height: 24px;
  color: #A87BFF;
}

.modal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.product-info {
  background: #F5F7FA;
  border-radius: 8px;
  padding: 16px;
}

.product-info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.product-info-row:not(:last-child) {
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.info-label {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
}

.info-value {
  font-size: 0.875rem;
  color: #333;
  font-weight: 600;
}

.info-value.current-stock {
  color: #e74c3c;
}

.restock-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
}

.form-label.required::after {
  content: ' *';
  color: #e74c3c;
}

.form-input {
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333;
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.preview-input,
.total-cost {
  background: #F5F7FA;
  font-weight: 600;
  cursor: default;
}

.total-cost {
  font-size: 1.125rem;
  color: #A87BFF;
}

.input-with-prefix {
  position: relative;
}

.input-prefix {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
  font-weight: 500;
  pointer-events: none;
}

.input-with-prefix .form-input {
  padding-left: 32px;
}

.btn-modal {
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-cancel {
  background: #FFFFFF;
  color: #666;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.btn-cancel:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

.btn-confirm {
  background: #A87BFF;
  color: #FFFFFF;
}

.btn-confirm:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .inventory-alerts-page {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 16px;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
  }

  .stat-icon svg {
    width: 24px;
    height: 24px;
  }

  .stat-value {
    font-size: 1.25rem;
  }

  .page-header {
    flex-direction: column;
    gap: 12px;
  }

  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .data-table {
    font-size: 0.8125rem;
  }

  .data-table th,
  .data-table td {
    padding: 12px;
  }

  .product-image {
    width: 50px;
    height: 50px;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .btn-action {
    padding: 6px 12px;
    font-size: 0.75rem;
  }

  .setting-input-group {
    flex-direction: column;
    align-items: stretch;
  }

  .setting-input {
    max-width: none;
  }

  .btn-save {
    width: 100%;
  }

  .setting-toggle-label {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .stats-section,
  .settings-section,
  .table-section {
    margin-bottom: 16px;
  }

  .settings-card,
  .table-card {
    padding: 16px;
  }

  .table-container {
    overflow-x: scroll;
  }

  .data-table {
    min-width: 800px;
  }
}
</style>
