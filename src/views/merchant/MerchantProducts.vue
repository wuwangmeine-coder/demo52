<template>
  <div class="product-list-content">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">Product List</h1>
        <span class="product-count">{{ totalProducts }} products</span>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <div class="toolbar-left">
        <router-link to="/merchant/products/new" class="btn-add-product">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add New Product
        </router-link>
      </div>
      <div class="toolbar-right">
        <div class="search-bar">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name or ID..."
            class="search-input"
            @input="handleSearch"
          />
        </div>
        <div class="filter-group">
          <select v-model="statusFilter" class="filter-select" @change="handleFilter">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="sold_out">Sold Out</option>
          </select>
          <select v-model="categoryFilter" class="filter-select" @change="handleFilter">
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Product Table -->
    <div class="table-container">
      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="skeleton-table">
          <div class="skeleton-header">
            <div class="skeleton-checkbox"></div>
            <div class="skeleton-cell" v-for="i in 8" :key="i"></div>
          </div>
          <div class="skeleton-row" v-for="i in 5" :key="i">
            <div class="skeleton-checkbox"></div>
            <div class="skeleton-cell skeleton-image"></div>
            <div class="skeleton-cell skeleton-name"></div>
            <div class="skeleton-cell"></div>
            <div class="skeleton-cell"></div>
            <div class="skeleton-cell"></div>
            <div class="skeleton-cell"></div>
            <div class="skeleton-cell skeleton-status"></div>
            <div class="skeleton-cell skeleton-actions"></div>
          </div>
        </div>
      </div>

      <!-- Table Content -->
      <table v-else class="product-table">
        <thead>
          <tr>
            <th class="col-checkbox">
              <input
                type="checkbox"
                v-model="selectAll"
                @change="handleSelectAll"
                class="checkbox"
              />
            </th>
            <th class="col-image">Image</th>
            <th class="col-name">Product Name</th>
            <th class="col-store">Store</th>
            <th class="col-price">Price</th>
            <th class="col-stock">Stock</th>
            <th class="col-sales">Sales</th>
            <th class="col-status">Status</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in paginatedProducts" :key="product.id" :class="{ selected: selectedProducts.includes(product.id) }">
            <td class="col-checkbox">
              <input
                type="checkbox"
                :checked="selectedProducts.includes(product.id)"
                @change="handleSelectProduct(product.id)"
                class="checkbox"
              />
            </td>
            <td class="col-image">
              <div class="product-media-container">
                <div class="product-thumbnails">
                  <img 
                    v-for="(img, idx) in getProductImages(product)" 
                    :key="idx"
                    :src="img" 
                    :alt="product.name" 
                    class="product-image" 
                    :class="{ 'multi-image': getProductImages(product).length > 1 }"
                  />
                </div>
                <div v-if="product.models && product.models.length > 0" class="model-badge" title="Has 3D Models">
                  <span class="model-badge-text">3D</span>
                  <span class="model-badge-count">{{ product.models.length }}</span>
                </div>
              </div>
            </td>
            <td class="col-name">
              <router-link :to="`/merchant/products/edit/${product.id}`" class="product-name-link">
                {{ product.name }}
              </router-link>
              <span class="product-id">ID: {{ product.id }}</span>
            </td>
            <td class="col-store">
              <div class="store-cell">
                <select
                  class="store-select"
                  :value="String(getResolvedStoreId(product) ?? '')"
                  :disabled="assigningProductIds.includes(product.id) || merchantStores.length === 0"
                  @change="assignStore(product, $event)"
                >
                  <option value="" disabled>Select store</option>
                  <option v-for="merchantStore in merchantStores" :key="merchantStore.id" :value="String(merchantStore.id)">
                    {{ merchantStore.name }}
                  </option>
                </select>
                <span v-if="assigningProductIds.includes(product.id)" class="store-status">Saving...</span>
                <span v-else-if="getResolvedStoreName(product)" class="store-assigned">{{ getResolvedStoreName(product) }}</span>
                <span v-else class="store-unassigned">Unassigned</span>
              </div>
            </td>
            <td class="col-price">
              <span class="price">${{ Number(product.price || 0).toFixed(2) }}</span>
            </td>
            <td class="col-stock">
              <span :class="['stock-badge', getStockClass(product.stock)]">
                {{ product.stock }}
              </span>
            </td>
            <td class="col-sales">{{ product.sales || 0 }}</td>
            <td class="col-status">
              <label class="status-toggle">
                <input
                  type="checkbox"
                  :checked="product.status === 'active' || product.status === 'on_sale'"
                  @change="toggleProductStatus(product)"
                  class="toggle-input"
                />
                <span class="toggle-slider"></span>
              </label>
              <span :class="['status-label', product.status]">{{ getStatusLabel(product.status) }}</span>
            </td>
            <td class="col-actions">
              <div class="action-buttons">
                <button
                  class="action-btn publish"
                  :class="{ done: isPublished(product) }"
                  :disabled="publishingProductIds.includes(product.id) || isPublished(product)"
                  @click="publishProduct(product.id)"
                  :title="isPublished(product) ? 'Published' : 'Publish'"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span>{{ publishingProductIds.includes(product.id) ? 'Publishing...' : (isPublished(product) ? 'Published' : 'Publish') }}</span>
                </button>
                <button class="action-btn edit" @click="editProduct(product.id)" title="Edit">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button class="action-btn view" @click="viewProduct(product.id)" title="View on Store">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
                <button class="action-btn delete" @click="deleteProduct(product.id)" title="Delete">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="filteredProducts.length === 0">
            <td colspan="9" class="empty-state">
              <div class="empty-content">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <p>No products found</p>
                <router-link to="/merchant/products/new" class="btn-add-empty">Add your first product</router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="filteredProducts.length > 0" class="pagination">
      <div class="pagination-info">
        Showing {{ startIndex + 1 }}-{{ endIndex }} of {{ filteredProducts.length }} products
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
          class="pagination-btn"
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
      <div class="pagination-size">
        <select v-model="itemsPerPage" class="size-select" @change="handlePageSizeChange">
          <option :value="10">10 / page</option>
          <option :value="20">20 / page</option>
          <option :value="50">50 / page</option>
        </select>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <transition name="modal">
      <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>Delete Product</h3>
            <button class="modal-close" @click="closeDeleteModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <p>Are you sure you want to delete this product? This action cannot be undone.</p>
          </div>
          <div class="modal-footer">
            <button class="btn-cancel" @click="closeDeleteModal">Cancel</button>
            <button class="btn-confirm-delete" @click="confirmDelete">Delete</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useMessage } from 'naive-ui'

const router = useRouter()
const store = useStore()
const message = useMessage()

// State
const loading = ref(true)
const searchQuery = ref('')
const statusFilter = ref('')
const categoryFilter = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const selectAll = ref(false)
const selectedProducts = ref([])
const showDeleteModal = ref(false)
const productToDelete = ref(null)
const assigningProductIds = ref([])
const publishingProductIds = ref([])
const selectedStoreMap = ref({})

// Mock Categories (Matching ProductForm)
const categories = ref([
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports',
  'Books'
])

// Get products from Vuex store
const products = computed(() => store.state.product.products)
const merchantStores = computed(() => store.getters['storeProfile/storeList'] || [])

// Computed
const totalProducts = computed(() => products.value.length)

const filteredProducts = computed(() => {
  let result = [...products.value].filter(p => {
    const productId = String(p.id || '')
    return productId && p.status !== 'off_sale' && p.status !== 'deleted'
  })

  const seenIds = new Set()
  result = result.filter(product => {
    const id = String(product.id)
    if (seenIds.has(id)) {
      return false
    }
    seenIds.add(id)
    return true
  })

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      p =>
        p.name.toLowerCase().includes(query) ||
        String(p.id).toLowerCase().includes(query) ||
        (p.storeName && p.storeName.toLowerCase().includes(query))
    )
  }

  // Status filter
  if (statusFilter.value) {
    result = result.filter(p => p.status === statusFilter.value)
  }

  // Category filter
  if (categoryFilter.value) {
    result = result.filter(p => p.category === categoryFilter.value)
  }

  return result
})

const totalPages = computed(() => Math.ceil(filteredProducts.value.length / itemsPerPage.value))

const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)

const endIndex = computed(() => {
  const end = startIndex.value + itemsPerPage.value
  return end > filteredProducts.value.length ? filteredProducts.value.length : end
})

const paginatedProducts = computed(() => {
  return filteredProducts.value.slice(startIndex.value, endIndex.value)
})

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 5) {
    for (let i = 1; i <= total; i++) pages.push(i)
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

// Methods
const getProductImages = (product) => {
  const images = []

  const isValidImageUrl = (url) => {
    if (!url || typeof url !== 'string') return false
    const trimmedUrl = url.trim()
    if (!trimmedUrl) return false
    if (trimmedUrl.startsWith('blob:') || trimmedUrl.startsWith('data:')) return false
    return true
  }

  if (isValidImageUrl(product.thumbnail)) {
    images.push(product.thumbnail)
  }

  if (product.images && Array.isArray(product.images)) {
    const additionalImages = product.images
      .filter(img => isValidImageUrl(img))
      .slice(0, 3 - images.length)
    images.push(...additionalImages)
  }

  if (images.length === 0) {
    return ['data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNGN0Y3RjgiLz48cGF0aCBkPSJNMzAgNDBoMjB2MkgzMHptNSA1aDEwdjEwSDM1eiIgZmlsbD0iI0RERCIvPjxjaXJjbGUgY3g9IjQwIiBjeT0iNTUiIHI9IjMiIGZpbGw9IiNEREQiLz48L3N2Zz4=']
  }

  return images
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleFilter = () => {
  currentPage.value = 1
}

const handleSelectAll = () => {
  if (selectAll.value) {
    selectedProducts.value = paginatedProducts.value.map(p => p.id)
  } else {
    selectedProducts.value = []
  }
}

const handleSelectProduct = (id) => {
  const index = selectedProducts.value.indexOf(id)
  if (index > -1) {
    selectedProducts.value.splice(index, 1)
  } else {
    selectedProducts.value.push(id)
  }
  selectAll.value = selectedProducts.value.length === paginatedProducts.value.length
}

const getStockClass = (stock) => {
  if (stock === 0) return 'out'
  if (stock < 20) return 'low'
  return 'normal'
}

const getStatusLabel = (status) => {
  const labels = {
    active: 'Active',
    draft: 'Draft',
    on_sale: 'On Sale',
    off_sale: 'Off Sale',
    sold_out: 'Sold Out'
  }
  return labels[status] || status
}

const isPublished = (product) => {
  return product.status === 'active' || product.status === 'on_sale'
}

const getCachedStoreId = (productId) => {
  const cachedValue = selectedStoreMap.value[productId]
  if (cachedValue == null || cachedValue === '') {
    return null
  }

  const parsedValue = Number(cachedValue)
  return Number.isFinite(parsedValue) ? parsedValue : null
}

const getResolvedStoreId = (product) => {
  return getCachedStoreId(product?.id) ?? product?.storeId ?? product?.store?.id ?? null
}

const getResolvedStoreName = (product) => {
  if (product?.storeName) {
    return product.storeName
  }

  const matchedStore = merchantStores.value.find(store => String(store.id) === String(getResolvedStoreId(product) ?? ''))
  return matchedStore?.name || ''
}

const syncSelectedStores = (productList = products.value) => {
  const nextMap = { ...selectedStoreMap.value }

  productList.forEach(product => {
    const resolvedStoreId = product?.storeId ?? product?.store?.id ?? null

    if (resolvedStoreId != null && resolvedStoreId !== '') {
      nextMap[product.id] = String(resolvedStoreId)
      return
    }

    if (!(product.id in nextMap)) {
      nextMap[product.id] = ''
    }
  })

  selectedStoreMap.value = nextMap
}

const toggleProductStatus = async (product) => {
  const newStatus = (product.status === 'active' || product.status === 'on_sale') ? 'draft' : 'active'
  loading.value = true
  await store.dispatch('product/updateProduct', {
    id: product.id,
    data: { ...product, status: newStatus }
  })
  loading.value = false
}

const assignStore = async (product, event) => {
  const nextStoreValue = String(event.target.value || '')
  const nextStoreId = Number(nextStoreValue)
  const targetStore = merchantStores.value.find(store => String(store.id) === nextStoreValue)
  const currentStoreId = getResolvedStoreId(product)
  const previousStoreValue = String(currentStoreId ?? '')

  selectedStoreMap.value = {
    ...selectedStoreMap.value,
    [product.id]: nextStoreValue
  }

  if (!nextStoreId || nextStoreId === currentStoreId) {
    selectedStoreMap.value = {
      ...selectedStoreMap.value,
      [product.id]: previousStoreValue
    }
    return
  }

  assigningProductIds.value.push(product.id)

  const result = await store.dispatch('product/updateProduct', {
    id: product.id,
    data: {
      ...product,
      storeId: nextStoreId,
      storeName: targetStore?.name || ''
    }
  })

  assigningProductIds.value = assigningProductIds.value.filter(id => id !== product.id)

  if (result.success) {
    const fetchResult = await store.dispatch('product/fetchMerchantProducts')
    syncSelectedStores(fetchResult?.products || [])
    message.success('Store assigned successfully')
  } else {
    selectedStoreMap.value = {
      ...selectedStoreMap.value,
      [product.id]: previousStoreValue
    }
    message.error(result.message || 'Failed to assign store')
  }
}

const editProduct = (id) => {
  router.push(`/merchant/products/edit/${id}`)
}

const publishProduct = async (id) => {
  if (publishingProductIds.value.includes(id)) {
    return
  }

  publishingProductIds.value.push(id)

  const result = await store.dispatch('product/publishProduct', id)

  publishingProductIds.value = publishingProductIds.value.filter(productId => productId !== id)

  if (result.success) {
    message.success('Product published successfully')
  } else {
    message.error(result.message || 'Failed to publish product')
  }
}

const viewProduct = (id) => {
  window.open(`/products/${id}`, '_blank')
}

const deleteProduct = (id) => {
  productToDelete.value = id
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  productToDelete.value = null
}

const confirmDelete = async () => {
  if (productToDelete.value) {
    try {
      loading.value = true
      console.log('Attempting to delete product:', productToDelete.value)
      
      const result = await store.dispatch('product/deleteProduct', productToDelete.value)
      console.log('Delete result:', result)
      
      loading.value = false
      
      if (result.success) {
        message.success('Product deleted successfully')
        closeDeleteModal()
        
        // Refresh the product list after successful deletion
        await store.dispatch('product/fetchMerchantProducts')
      } else {
        message.error(result.message || 'Failed to delete product')
        closeDeleteModal()
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      loading.value = false
      message.error(error.message || 'An error occurred while deleting the product')
      closeDeleteModal()
    }
  } else {
    console.warn('No product selected for deletion')
    closeDeleteModal()
  }
}

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    selectAll.value = false
    selectedProducts.value = []
  }
}

const handlePageSizeChange = () => {
  currentPage.value = 1
}

// Lifecycle
onMounted(async () => {
  loading.value = true
  const storeListResult = await store.dispatch('storeProfile/fetchStoreList')
  const productResult = await store.dispatch('product/fetchMerchantProducts')
  syncSelectedStores(productResult?.products || [])

  if ((!storeListResult?.success || merchantStores.value.length === 0) && productResult?.products?.length) {
    const inferredStores = productResult.products
      .filter(product => getResolvedStoreId(product) && getResolvedStoreName(product))
      .map(product => ({
        id: getResolvedStoreId(product),
        name: getResolvedStoreName(product)
      }))
      .filter((storeItem, index, list) => list.findIndex(item => String(item.id) === String(storeItem.id)) === index)

    if (inferredStores.length) {
      store.commit('storeProfile/SET_STORE_LIST', inferredStores)
    }
  }

  loading.value = false
})

watch(products, (nextProducts) => {
  syncSelectedStores(nextProducts || [])
}, { immediate: true })
</script>

<style scoped>
.product-list-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Main content sections with background */
.toolbar,
.products-table-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Page Header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.product-count {
  font-size: 0.875rem;
  color: #999;
}

/* Toolbar */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.btn-add-product {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #A87BFF;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(168, 123, 255, 0.3);
}

.btn-add-product:hover {
  background: #9668ff;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
  transform: translateY(-1px);
}

.btn-add-product svg {
  width: 18px;
  height: 18px;
}

.search-bar {
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 0 12px;
  width: 280px;
  transition: all 0.2s ease;
}

.search-bar:focus-within {
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.search-icon {
  width: 18px;
  height: 18px;
  color: #999;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  padding: 10px 12px;
  font-size: 0.875rem;
  border: none;
  outline: none;
  background: transparent;
  color: #333;
}

.search-input::placeholder {
  color: #bbb;
}

.filter-group {
  display: flex;
  gap: 12px;
}

.filter-select {
  padding: 10px 36px 10px 12px;
  font-size: 0.875rem;
  color: #333;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  outline: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  transition: all 0.2s ease;
}

.filter-select:hover {
  border-color: #A87BFF;
}

.filter-select:focus {
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

/* Table Container */
.table-container {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

/* Loading State */
.loading-state {
  padding: 0;
}

.skeleton-table {
  width: 100%;
}

.skeleton-header {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.skeleton-row {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.skeleton-checkbox {
  width: 18px;
  height: 18px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
  margin-right: 16px;
}

.skeleton-cell {
  flex: 1;
  height: 16px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
  margin-right: 16px;
}

.skeleton-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  flex: none;
}

.skeleton-name {
  width: 200px;
  flex: none;
}

.skeleton-status {
  width: 80px;
  flex: none;
}

.skeleton-actions {
  width: 120px;
  flex: none;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* Product Table */
.product-table {
  width: 100%;
  border-collapse: collapse;
}

.product-table thead {
  background: #fafafa;
}

.product-table th {
  padding: 14px 16px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.product-table td {
  padding: 16px;
  font-size: 0.875rem;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: middle;
}

.product-table tbody tr {
  transition: background 0.15s ease;
}

.product-table tbody tr:hover {
  background: #fafafa;
}

.product-table tbody tr.selected {
  background: rgba(168, 123, 255, 0.04);
}

/* Checkbox */
.checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #A87BFF;
}

/* Columns */
.col-checkbox {
  width: 50px;
}

.col-image {
  width: 180px;
}

.col-name {
  min-width: 200px;
}

.col-store {
  min-width: 160px;
}

.col-price,
.col-stock,
.col-sales {
  width: 100px;
}

.col-status {
  width: 140px;
}

.col-actions {
  width: 140px;
}

/* Product Image */
.product-media-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-thumbnails {
  display: flex;
  gap: -12px; /* Overlap slightly if multi-image */
}

.product-image {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  background: #fff;
  transition: transform 0.2s;
}

.product-image.multi-image {
  margin-right: -24px;
  box-shadow: -2px 0 8px rgba(0,0,0,0.1);
  position: relative;
  z-index: 1;
}

.product-image.multi-image:nth-child(2) { z-index: 2; }
.product-image.multi-image:nth-child(3) { z-index: 3; }

.product-image:hover {
  transform: translateY(-2px);
  z-index: 10 !important;
}

.model-badge {
  display: flex;
  align-items: center;
  background: #f0f0ff;
  border: 1px solid #d4c4ff;
  border-radius: 12px;
  padding: 2px 6px;
  font-size: 0.7rem;
  color: #A87BFF;
  font-weight: 600;
  margin-left: 24px; /* Space after overlapping images */
}

.model-badge-text {
  margin-right: 4px;
}

.model-badge-count {
  background: #A87BFF;
  color: #fff;
  border-radius: 50%;
  width: 14px;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6rem;
}

/* Product Name */
.product-name-link {
  display: block;
  font-weight: 500;
  color: #333;
  text-decoration: none;
  transition: color 0.15s ease;
}

.product-name-link:hover {
  color: #A87BFF;
}

.product-id {
  display: block;
  font-size: 0.75rem;
  color: #999;
  margin-top: 4px;
}

.store-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.store-select {
  width: 100%;
  min-width: 140px;
  padding: 8px 12px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  background: #fff;
  color: #333;
  font-size: 0.8125rem;
  outline: none;
  transition: all 0.2s ease;
}

.store-select:focus {
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.store-select:disabled {
  background: #f5f5f5;
  color: #999;
  cursor: not-allowed;
}

.store-status {
  font-size: 0.75rem;
  color: #A87BFF;
  font-weight: 600;
}

.store-assigned {
  font-size: 0.75rem;
  color: #27ae60;
  font-weight: 600;
}

.store-unassigned {
  font-size: 0.75rem;
  color: #999;
}

/* Price */
.price {
  font-weight: 600;
  color: #333;
}

/* Stock Badge */
.stock-badge {
  display: inline-block;
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 12px;
}

.stock-badge.normal {
  background: rgba(46, 204, 113, 0.1);
  color: #27ae60;
}

.stock-badge.low {
  background: rgba(241, 196, 15, 0.1);
  color: #f39c12;
}

.stock-badge.out {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

/* Status Toggle */
.status-toggle {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 22px;
  margin-right: 8px;
  vertical-align: middle;
}

.toggle-input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.3s;
  border-radius: 22px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle-input:checked + .toggle-slider {
  background-color: #A87BFF;
}

.toggle-input:checked + .toggle-slider:before {
  transform: translateX(18px);
}

.status-label {
  font-size: 0.75rem;
  font-weight: 500;
  vertical-align: middle;
}

.status-label.active,
.status-label.on_sale {
  color: #27ae60;
}

.status-label.draft,
.status-label.off_sale {
  color: #999;
}

.status-label.sold_out {
  color: #e74c3c;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-btn.publish {
  width: auto;
  padding: 0 10px;
  gap: 6px;
  background: rgba(39, 174, 96, 0.12);
  color: #27ae60;
  font-weight: 600;
}

.action-btn.publish:hover:not(:disabled) {
  background: rgba(39, 174, 96, 0.2);
}

.action-btn.publish.done {
  background: rgba(52, 152, 219, 0.12);
  color: #3498db;
}

.action-btn.publish span {
  font-size: 0.75rem;
  line-height: 1;
}

.action-btn.edit {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.action-btn.edit:hover {
  background: rgba(168, 123, 255, 0.2);
}

.action-btn.view {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.action-btn.view:hover {
  background: rgba(52, 152, 219, 0.2);
}

.action-btn.delete {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.action-btn.delete:hover {
  background: rgba(231, 76, 60, 0.2);
}

/* Empty State */
.empty-state {
  padding: 60px 20px;
  text-align: center;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-content svg {
  width: 64px;
  height: 64px;
  color: #ddd;
}

.empty-content p {
  font-size: 1rem;
  color: #999;
  margin: 0;
}

.btn-add-empty {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #A87BFF;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 24px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-add-empty:hover {
  background: #9668ff;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  flex-wrap: wrap;
  gap: 16px;
}

.pagination-info {
  font-size: 0.875rem;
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
  padding: 0 12px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #A87BFF;
  color: #A87BFF;
}

.pagination-btn.active {
  background: #A87BFF;
  border-color: #A87BFF;
  color: #fff;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn svg {
  width: 16px;
  height: 16px;
}

.pagination-size {
  display: flex;
  align-items: center;
}

.size-select {
  padding: 8px 32px 8px 12px;
  font-size: 0.875rem;
  color: #333;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  outline: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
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
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.modal-close:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-close svg {
  width: 20px;
  height: 20px;
}

.modal-body {
  padding: 24px;
}

.modal-body p {
  font-size: 0.9375rem;
  color: #666;
  margin: 0;
  line-height: 1.6;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

.btn-cancel {
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #f5f5f5;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-cancel:hover {
  background: #ebebeb;
}

.btn-confirm-delete {
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #fff;
  background: #e74c3c;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-confirm-delete:hover {
  background: #c0392b;
}

/* Modal Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95);
}

/* Responsive */
@media (max-width: 1200px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left {
    justify-content: flex-start;
  }

  .toolbar-right {
    justify-content: flex-start;
  }

  .search-bar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .toolbar-right {
    flex-direction: column;
  }

  .filter-group {
    width: 100%;
  }

  .filter-select {
    flex: 1;
  }

  .product-table {
    display: block;
    overflow-x: auto;
  }

  .pagination {
    flex-direction: column;
    align-items: center;
  }

  .col-image,
  .col-store,
  .col-price,
  .col-stock,
  .col-sales,
  .col-status,
  .col-actions {
    min-width: auto;
  }
}
</style>
