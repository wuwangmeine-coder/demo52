<template>
  <div class="inventory-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">Inventory Management</h1>
    </div>

    <!-- Statistics Cards -->
    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon total">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-label">Total Products</span>
            <span class="stat-value">{{ summary.totalProducts || 0 }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon in-stock">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-label">In Stock</span>
            <span class="stat-value">{{ summary.inStock || 0 }}</span>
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
            <span class="stat-label">Low Stock</span>
            <span class="stat-value">{{ summary.lowStock || 0 }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon out-of-stock">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-label">Out of Stock</span>
            <span class="stat-value">{{ summary.outOfStock || 0 }}</span>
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
            <span class="stat-label">Total Value</span>
            <span class="stat-value">${{ formatValue(summary.totalValue || 0) }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Actions & Filters Section -->
    <div class="actions-section">
      <div class="search-bar">
        <input
          type="text"
          class="search-input"
          v-model="filters.search"
          placeholder="Search by product name or SKU..."
          @input="handleSearch"
        >
      </div>

      <div class="filters-group">
        <select class="filter-select" v-model="filters.category" @change="handleFilter">
          <option value="">All Categories</option>
          <option v-for="cat in categories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>

        <select class="filter-select" v-model="filters.stockStatus" @change="handleFilter">
          <option value="">All Stock Status</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      <button class="btn-primary" @click="handleAddNew">
        + Add New Product
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Loading inventory...</p>
    </div>

    <!-- Inventory Table -->
    <div v-else class="table-container">
      <table class="inventory-table">
        <thead>
          <tr>
            <th>Product Image</th>
            <th>Product Name</th>
            <th>SKU</th>
            <th>Category</th>
            <th>Current Stock</th>
            <th>Low Stock Threshold</th>
            <th>Status</th>
            <th>Last Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in filteredInventory" :key="product.skuId">
            <td>
              <img
                v-if="product.imageUrl"
                :src="product.imageUrl"
                :alt="product.productName"
                class="product-thumbnail"
              >
              <div v-else class="no-image">📦</div>
            </td>
            <td>
              <router-link 
                :to="`/merchant/products/edit/${product.productId}`" 
                class="product-name-link"
              >
                {{ product.productName }}
              </router-link>
            </td>
            <td>{{ product.skuCode || 'N/A' }}</td>
            <td>{{ product.categoryName || 'Uncategorized' }}</td>
            <td>
              <input
                type="number"
                class="stock-input"
                v-model.number="product.stockQuantity"
                @change="handleQuickUpdateStock(product)"
                min="0"
              >
            </td>
            <td>{{ product.lowStockThreshold || 10 }}</td>
            <td>
              <span :class="['status-tag', getStatusClass(product)]">
                {{ getStatusLabel(product) }}
              </span>
            </td>
            <td>{{ formatDate(product.lastUpdated) }}</td>
            <td>
              <div class="action-buttons">
                <button
                  class="btn-icon btn-edit"
                  @click="handleEditProduct(product.productId)"
                  title="Edit Product"
                >
                  ✏️ Edit
                </button>
                <button
                  class="btn-icon btn-view"
                  @click="handleViewProduct(product)"
                  title="View Details"
                >
                  👁️ View
                </button>
                <button
                  v-if="product.isLowStock || product.isOutOfStock"
                  class="btn-icon btn-restock"
                  @click="handleQuickRestock(product)"
                  title="Quick Restock"
                >
                  📦 Restock
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Empty State -->
      <div v-if="filteredInventory.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <p>No products found in inventory</p>
        <button class="btn-primary" @click="handleAddNew">
          Add Your First Product
        </button>
      </div>
    </div>

    <!-- Quick View Modal -->
    <div v-if="showViewModal" class="modal-overlay" @click="closeViewModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ selectedProduct.productName }}</h2>
          <button class="modal-close" @click="closeViewModal">×</button>
        </div>
        <div class="modal-body">
          <div class="product-detail-grid">
            <div class="product-images">
              <img
                v-if="selectedProduct.imageUrl"
                :src="selectedProduct.imageUrl"
                :alt="selectedProduct.productName"
                class="detail-image"
              >
              <div v-else class="no-detail-image">📦 No Image</div>
            </div>
            <div class="product-info">
              <div class="info-row">
                <span class="info-label">SKU:</span>
                <span class="info-value">{{ selectedProduct.skuCode || 'N/A' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Category:</span>
                <span class="info-value">{{ selectedProduct.categoryName || 'Uncategorized' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Price:</span>
                <span class="info-value">${{ formatPrice(selectedProduct.price) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Current Stock:</span>
                <span class="info-value" :class="{ 'stock-warning': selectedProduct.isLowStock, 'stock-error': selectedProduct.isOutOfStock }">
                  {{ selectedProduct.stockQuantity }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Low Stock Threshold:</span>
                <span class="info-value">{{ selectedProduct.lowStockThreshold || 10 }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Status:</span>
                <span :class="['status-tag', getStatusClass(selectedProduct)]">
                  {{ getStatusLabel(selectedProduct) }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Last Updated:</span>
                <span class="info-value">{{ formatDate(selectedProduct.lastUpdated) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeViewModal">Close</button>
          <button
            class="btn-primary"
            @click="handleEditProduct(selectedProduct.productId); closeViewModal()"
          >
            Edit Product
          </button>
          <button
            v-if="selectedProduct.isLowStock || selectedProduct.isOutOfStock"
            class="btn-restock"
            @click="handleQuickRestock(selectedProduct); closeViewModal()"
          >
            Quick Restock
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Restock Modal -->
    <div v-if="showRestockModal" class="modal-overlay" @click="closeRestockModal">
      <div class="modal-content restock-modal-content" @click.stop>
        <div class="modal-header">
          <h2>📦 Quick Restock</h2>
          <button class="modal-close" @click="closeRestockModal">×</button>
        </div>
        <div class="modal-body">
          <div class="restock-product-info">
            <div class="info-item">
              <span class="label">Product:</span>
              <span class="value">{{ restockProduct?.productName }}</span>
            </div>
            <div class="info-item">
              <span class="label">SKU:</span>
              <span class="value">{{ restockProduct?.skuCode }}</span>
            </div>
            <div class="info-item">
              <span class="label">Current Stock:</span>
              <span class="value stock-alert">{{ restockProduct?.stockQuantity }}</span>
            </div>
          </div>

          <div class="restock-form">
            <div class="form-group">
              <label class="form-label required">Restock Quantity *</label>
              <input 
                type="number" 
                class="form-input" 
                v-model.number="restockQuantity"
                min="1"
                placeholder="Enter quantity to add"
              >
            </div>

            <div class="form-group">
              <label class="form-label">New Stock Level (Preview)</label>
              <div class="preview-value">
                {{ (restockProduct?.stockQuantity || 0) + (restockQuantity || 0) }} units
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeRestockModal">Cancel</button>
          <button 
            class="btn-primary btn-restock-confirm" 
            @click="confirmRestock"
            :disabled="!restockQuantity || restockQuantity < 1 || restocking"
          >
            {{ restocking ? 'Restocking...' : '✅ Confirm Restock' }}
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
import { useMessage } from 'naive-ui'

const router = useRouter()
const store = useStore()
const message = useMessage()

const loading = ref(false)
const filters = ref({
  search: '',
  category: '',
  stockStatus: ''
})

const showViewModal = ref(false)
const showRestockModal = ref(false)
const selectedProduct = ref(null)
const restockProduct = ref(null)
const restockQuantity = ref(null)
const restocking = ref(false)

const summary = computed(() => store.getters['inventory/summary'])
const filteredInventory = computed(() => store.getters['inventory/filteredInventory'])

const categories = computed(() => {
  const cats = new Set(store.state.inventory.inventory.map(item => item.categoryName).filter(Boolean))
  return Array.from(cats)
})

const formatPrice = (price) => {
  if (!price) return '0.00'
  return Number(price).toFixed(2)
}

const formatValue = (value) => {
  if (!value) return '0.00'
  return Number(value).toFixed(2)
}

const getStatusClass = (product) => {
  if (product.isOutOfStock) return 'status-error'
  if (product.isLowStock) return 'status-warning'
  return 'status-success'
}

const getStatusLabel = (product) => {
  if (product.isOutOfStock) return 'Out of Stock'
  if (product.isLowStock) return 'Low Stock'
  return 'In Stock'
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

const handleSearch = () => {
  store.dispatch('inventory/setFilters', { search: filters.value.search })
}

const handleFilter = () => {
  store.dispatch('inventory/setFilters', {
    category: filters.value.category || null,
    stockStatus: filters.value.stockStatus || null
  })
}

const handleAddNew = () => {
  router.push('/merchant/products/new')
}

const handleEditProduct = (productId) => {
  router.push(`/merchant/products/edit/${productId}`)
}

const handleViewProduct = (product) => {
  selectedProduct.value = { ...product }
  showViewModal.value = true
}

const closeViewModal = () => {
  showViewModal.value = false
  selectedProduct.value = null
}

const handleQuickUpdateStock = async (product) => {
  try {
    const result = await store.dispatch('inventory/updateStock', {
      skuId: product.skuId,
      quantity: product.stockQuantity
    })

    if (result.success) {
      message.success(`Stock updated for ${product.productName}`)
    } else {
      message.error(result.message || 'Failed to update stock')
      await store.dispatch('inventory/fetchInventory')
    }
  } catch (error) {
    console.error('Error updating stock:', error)
    message.error('Failed to update stock')
    await store.dispatch('inventory/fetchInventory')
  }
}

const handleQuickRestock = (product) => {
  restockProduct.value = { ...product }
  restockQuantity.value = null
  showRestockModal.value = true
}

const closeRestockModal = () => {
  showRestockModal.value = false
  restockProduct.value = null
  restockQuantity.value = null
}

const confirmRestock = async () => {
  if (!restockQuantity.value || restockQuantity.value < 1) {
    message.warning('Please enter a valid quantity')
    return
  }

  restocking.value = true
  try {
    const newStock = restockProduct.value.stockQuantity + restockQuantity.value
    const result = await store.dispatch('inventory/updateStock', {
      skuId: restockProduct.value.skuId,
      quantity: newStock
    })

    if (result.success) {
      message.success(`Successfully restocked ${restockQuantity.value} units of ${restockProduct.value.productName}`)
      closeRestockModal()
      await store.dispatch('inventory/fetchInventorySummary')
    } else {
      message.error(result.message || 'Failed to restock product')
    }
  } catch (error) {
    console.error('Error restocking:', error)
    message.error('Failed to restock product')
  } finally {
    restocking.value = false
  }
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      store.dispatch('inventory/fetchInventory'),
      store.dispatch('inventory/fetchInventorySummary')
    ])
  } catch (error) {
    console.error('Failed to load inventory:', error)
    message.error('Failed to load inventory data')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.inventory-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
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

/* Stats Section */
.stats-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.stat-card {
  background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content:-center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  flex-shrink: 0;
}

.stat-icon svg {
  width: 24px;
  height: 24px;
}

.stat-icon.total {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.stat-icon.in-stock {
  background: rgba(39, 174, 96, 0.1);
  color: #27ae60;
}

.stat-icon.low-stock {
  background: rgba(243, 156, 18, 0.1);
  color: #f39c12;
}

.stat-icon.out-of-stock {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.stat-icon.total-value {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 0.75rem;
  color: #999999;
  font-weight: 500;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333333;
}

/* Actions & Filters */
.actions-section {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 20px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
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
  white-space: nowrap;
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

/* Loading */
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

/* Table */
.table-container {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow-x: auto;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
}

.inventory-table th {
  text-align: left;
  padding: 16px;
  background: #F5F7FA;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.inventory-table td {
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  font-size: 0.875rem;
  color: #333333;
}

.inventory-table tbody tr:hover {
  background: #FAFBFC;
}

.product-thumbnail {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.no-image {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F7FA;
  border-radius: 8px;
  font-size: 1.5rem;
}

.product-name-link {
  color: #A87BFF;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
}

.product-name-link:hover {
  color: #9665ff;
  text-decoration: underline;
}

.stock-input {
  width: 90px;
  padding: 8px 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  text-align: center;
  transition: all 0.2s ease;
}

.stock-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.status-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-success {
  background: #d4edda;
  color: #155724;
}

.status-warning {
  background: #fff3cd;
  color: #856404;
}

.status-error {
  background: #f8d7da;
  color: #721c24;
}

.action-buttons {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.btn-icon {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.btn-edit {
  background: #e3f2fd;
  color: #1976d2;
}

.btn-edit:hover {
  background: #bbdefb;
}

.btn-view {
  background: #f3e5f5;
  color: #7b1fa2;
}

.btn-view:hover {
  background: #e1bee7;
}

.btn-restock {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.btn-restock:hover {
  background: rgba(168, 123, 255, 0.2);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 64px 24px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 16px;
}

.empty-state p {
  color: #666666;
  font-size: 0.9375rem;
  margin-bottom: 24px;
}

/* Modal */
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
  max-width: 800px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.restock-modal-content {
  max-width: 500px;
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

.product-detail-grid {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 24px;
}

.product-images {
  display: flex;
  align-items: center;
  justify-content: center;
}

.detail-image {
  max-width: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.no-detail-image {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F7FA;
  border-radius: 8px;
  font-size: 3rem;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #666666;
  min-width: 120px;
}

.info-value {
  font-size: 0.875rem;
  color: #333333;
  flex: 1;
}

.stock-warning {
  color: #f39c12 !important;
  font-weight: 700;
}

.stock-error {
  color: #e74c3c !important;
  font-weight: 700;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

/* Restock Modal Specific */
.restock-product-info {
  background: #F5F7FA;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.info-item:not(:last-child) {
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.info-item .label {
  font-size: 0.875rem;
  color: #666666;
  font-weight: 500;
}

.info-item .value {
  font-size: 0.875rem;
  color: #333333;
  font-weight: 600;
}

.info-item .stock-alert {
  color: #e74c3c;
  font-weight: 700;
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
  color: #333333;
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
  color: #333333;
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.preview-value {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
  border: 1px solid #A87BFF;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 700;
  color: #A87BFF;
}

.btn-restock-confirm {
  background: linear-gradient(135deg, #27ae60 0%, #229954 100%) !important;
}

.btn-restock-confirm:hover:not(:disabled) {
  background: linear-gradient(135deg, #229954 0%, #1e8449 100%) !important;
}

/* Responsive Design */
@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 992px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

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

  .product-detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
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

  .stat-card {
    padding: 16px;
  }

  .stat-icon {
    width: 40px;
    height: 40px;
  }

  .stat-icon svg {
    width: 20px;
    height: 20px;
  }

  .stat-value {
    font-size: 1.25rem;
  }
}
</style>
