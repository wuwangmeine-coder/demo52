<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'
import ProductCard from '@/components/common/ProductCard.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import FeedbackRating from '@/components/common/FeedbackRating.vue'
import api from '@/api'

const store = useStore()
const route = useRoute()
const router = useRouter()

const SIDEBAR_WIDTH = 280
const ITEMS_PER_PAGE = 12

const isMobileFilterOpen = ref(false)
const viewMode = ref('grid')
const currentPage = ref(1)
const brandSearch = ref('')
const productSearch = ref('')

const filters = ref({
  minPrice: null,
  maxPrice: null,
  categories: [],
  brands: [],
  rating: null
})

const sortBy = ref('default')

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
  { value: 'bestselling', label: 'Best Selling' }
]

const categories = ref([])

const brands = ref([])

const priceRange = ref({
  min: 0,
  max: 1000
})

const normalizeFilterId = (value) => {
  if (value === null || value === undefined || value === '') {
    return ''
  }

  return String(value).trim()
}

const parseFilterIdList = (value) => {
  if (!value) {
    return []
  }

  const values = Array.isArray(value) ? value : String(value).split(',')
  return values
    .map(item => normalizeFilterId(item))
    .filter(Boolean)
}

const buildSelectedNameSet = (options, selectedIds) => {
  return new Set(
    options
      .filter(option => selectedIds.includes(normalizeFilterId(option?.id)))
      .map(option => String(option?.name || '').trim().toLowerCase())
      .filter(Boolean)
  )
}

const loading = computed(() => store.state.product.loading)
const allProducts = computed(() => store.state.product.products)

const filteredProducts = computed(() => {
  let products = [...allProducts.value]

  console.log('[Filter] All products:', products.length)
  console.log('[Filter] Active filters:', filters.value)

  products = products.filter(p => {
    const productId = String(p.id || '')
    return productId && p.status !== 'off_sale' && p.status !== 'deleted'
  })

  const seenIds = new Set()
  products = products.filter(product => {
    const id = String(product.id)
    if (seenIds.has(id)) {
      return false
    }
    seenIds.add(id)
    return true
  })

  console.log('[Filter] After deduplication:', products.length)

  // Some local filtering is still applied here just in case the backend doesn't support all filters
  if (filters.value.categories.length > 0) {
    const beforeFilter = products.length
    const selectedCategoryIds = filters.value.categories.map(normalizeFilterId).filter(Boolean)
    const selectedCategoryNames = buildSelectedNameSet(categories.value, selectedCategoryIds)
    products = products.filter(p => {
      const matchById = selectedCategoryIds.includes(normalizeFilterId(p.categoryId))
      const categoryName = String(p.category || '').trim().toLowerCase()
      const matchByName = categoryName ? selectedCategoryNames.has(categoryName) : false
      return matchById || matchByName
    })
    console.log(`[Filter] Category filter: ${beforeFilter} → ${products.length} products`)
    console.log('[Filter] Selected category IDs:', selectedCategoryIds)
    console.log('[Filter] Product categories:', products.map(p => ({ id: p.categoryId, name: p.category })))
  }

  if (filters.value.brands.length > 0) {
    const beforeFilter = products.length
    const selectedBrandIds = filters.value.brands.map(normalizeFilterId).filter(Boolean)
    const selectedBrandNames = buildSelectedNameSet(brands.value, selectedBrandIds)
    products = products.filter(p => {
      const matchById = selectedBrandIds.includes(normalizeFilterId(p.brandId))
      const brandName = String(p.brand || '').trim().toLowerCase()
      const matchByName = brandName ? selectedBrandNames.has(brandName) : false
      return matchById || matchByName
    })
    console.log(`[Filter] Brand filter: ${beforeFilter} → ${products.length} products`)
  }

  if (filters.value.minPrice !== null) {
    products = products.filter(p => p.price >= filters.value.minPrice)
  }

  if (filters.value.maxPrice !== null) {
    products = products.filter(p => p.price <= filters.value.maxPrice)
  }

  if (filters.value.rating !== null) {
    products = products.filter(p => p.rating >= filters.value.rating)
  }

  if (productSearch.value) {
    const s = productSearch.value.toLowerCase()
    products = products.filter(p => p.name.toLowerCase().includes(s) || p.description?.toLowerCase().includes(s))
  }

  switch (sortBy.value) {
    case 'price_asc':
      products.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      products.sort((a, b) => b.price - a.price)
      break
    case 'newest':
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      break
    case 'bestselling':
      products.sort((a, b) => (b.salesCount || b.sales || 0) - (a.salesCount || a.sales || 0))
      break
    default:
      break
  }

  return products
})

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE
  const end = start + ITEMS_PER_PAGE
  return filteredProducts.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(filteredProducts.value.length / ITEMS_PER_PAGE))

const filteredBrands = computed(() => {
  if (!brandSearch.value) return brands.value
  return brands.value.filter(b => 
    b.name.toLowerCase().includes(brandSearch.value.toLowerCase())
  )
})

const handleAddToCart = (product) => {
  store.dispatch('cart/addItem', product)
}

const toggleCategory = (categoryId) => {
  const normalizedCategoryId = normalizeFilterId(categoryId)
  const index = filters.value.categories.indexOf(normalizedCategoryId)
  if (index === -1) {
    filters.value.categories.push(normalizedCategoryId)
  } else {
    filters.value.categories.splice(index, 1)
  }
}

const toggleBrand = (brandId) => {
  const normalizedBrandId = normalizeFilterId(brandId)
  const index = filters.value.brands.indexOf(normalizedBrandId)
  if (index === -1) {
    filters.value.brands.push(normalizedBrandId)
  } else {
    filters.value.brands.splice(index, 1)
  }
}

const setRating = (rating) => {
  filters.value.rating = filters.value.rating === rating ? null : rating
}

const applyFilters = async () => {
  currentPage.value = 1
  updateUrlParams()
  isMobileFilterOpen.value = false
  await fetchFilteredProducts()
}

const clearFilters = async () => {
  filters.value = {
    minPrice: null,
    maxPrice: null,
    categories: [],
    brands: [],
    rating: null
  }
  priceRange.value = { min: 0, max: 1000 }
  brandSearch.value = ''
  productSearch.value = ''
  currentPage.value = 1
  updateUrlParams()
  await fetchFilteredProducts()
}

const fetchFilteredProducts = async () => {
  const params = {}
  
  if (filters.value.categories.length > 0) {
    params.category = filters.value.categories.join(',')
  }
  if (filters.value.brands.length > 0) {
    params.brand = filters.value.brands.join(',')
  }
  if (filters.value.minPrice !== null) {
    params.minPrice = filters.value.minPrice
  }
  if (filters.value.maxPrice !== null) {
    params.maxPrice = filters.value.maxPrice
  }
  if (productSearch.value) {
    params.search = productSearch.value
  }
  if (sortBy.value !== 'default') {
    params.sortBy = sortBy.value
  }

  await store.dispatch('product/fetchProducts', params)
}

const updateUrlParams = () => {
  const query = {}

  if (filters.value.categories.length > 0) {
    query.categories = filters.value.categories.join(',')
  }
  if (filters.value.brands.length > 0) {
    query.brands = filters.value.brands.join(',')
  }
  if (filters.value.minPrice !== null) {
    query.minPrice = filters.value.minPrice
  }
  if (filters.value.maxPrice !== null) {
    query.maxPrice = filters.value.maxPrice
  }
  if (filters.value.rating !== null) {
    query.rating = filters.value.rating
  }
  if (sortBy.value !== 'default') {
    query.sort = sortBy.value
  }
  if (productSearch.value) {
    query.q = productSearch.value
  }
  if (currentPage.value > 1) {
    query.page = currentPage.value
  }

  router.replace({ query })
}

const loadFromUrlParams = () => {
  const query = route.query

  if (query.categories) {
    filters.value.categories = parseFilterIdList(query.categories)
  }
  if (query.brands) {
    filters.value.brands = parseFilterIdList(query.brands)
  }
  if (query.minPrice) {
    filters.value.minPrice = Number(query.minPrice)
    priceRange.value.min = Number(query.minPrice)
  }
  if (query.maxPrice) {
    filters.value.maxPrice = Number(query.maxPrice)
    priceRange.value.max = Number(query.maxPrice)
  }
  if (query.rating) {
    filters.value.rating = Number(query.rating)
  }
  if (query.sort) {
    sortBy.value = query.sort
  }
  if (query.q) {
    productSearch.value = query.q
  }
  if (query.page) {
    currentPage.value = Number(query.page)
  }
}

const goToPage = (page) => {
  currentPage.value = page
  updateUrlParams()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const prevPage = () => {
  if (currentPage.value > 1) {
    goToPage(currentPage.value - 1)
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    goToPage(currentPage.value + 1)
  }
}

const getPageNumbers = () => {
  const pages = []
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    pages.push(1)
    if (current > 3) {
      pages.push('...')
    }
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      if (!pages.includes(i)) {
        pages.push(i)
      }
    }
    if (current < total - 2) {
      pages.push('...')
    }
    pages.push(total)
  }

  return pages
}

const toggleMobileFilter = () => {
  isMobileFilterOpen.value = !isMobileFilterOpen.value
}

watch(priceRange, (newVal) => {
  filters.value.minPrice = newVal.min
  filters.value.maxPrice = newVal.max
}, { deep: true })

watch(sortBy, async () => {
  currentPage.value = 1
  updateUrlParams()
  await fetchFilteredProducts()
})

onMounted(async () => {
  try {
    const response = await api.get('/filters/all')
    if (response.success && response.data) {
      categories.value = response.data.categories || []
      brands.value = response.data.brands || []
      console.log('[Filter] Loaded categories:', categories.value)
      console.log('[Filter] Loaded brands:', brands.value)
    }
  } catch (error) {
    console.error('Failed to fetch filters:', error)
  }
  
  loadFromUrlParams()
  
  if (allProducts.value.length === 0 || Object.keys(route.query).length > 0) {
    await fetchFilteredProducts()
  }
})
</script>

<template>
  <div class="product-listing">
    <ConsumerHeader />
    
    <main class="main-content">
      <div class="container">
        <div class="layout-wrapper">
          <aside class="sidebar" :class="{ 'sidebar--open': isMobileFilterOpen }">
            <div class="sidebar__header mobile-only">
              <h3>Filters</h3>
              <button class="close-btn" @click="toggleMobileFilter">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div class="filter-section">
              <h4 class="filter-section__title">Price Range</h4>
              <div class="price-inputs">
                <div class="price-input-group">
                  <label>Min</label>
                  <input 
                    type="number" 
                    v-model.number="priceRange.min"
                    min="0"
                    class="price-input"
                  />
                </div>
                <span class="price-separator">-</span>
                <div class="price-input-group">
                  <label>Max</label>
                  <input 
                    type="number" 
                    v-model.number="priceRange.max"
                    min="0"
                    class="price-input"
                  />
                </div>
              </div>
            </div>

            <div class="filter-section">
              <h4 class="filter-section__title">Categories</h4>
              <div class="checkbox-list">
                <label 
                  v-for="category in categories" 
                  :key="category.id"
                  class="checkbox-item"
                >
                  <input 
                    type="checkbox"
                    :checked="filters.categories.includes(String(category.id))"
                    @change="toggleCategory(category.id)"
                  />
                  <span class="checkbox-custom"></span>
                  <span class="checkbox-label">{{ category.name }}</span>
                  <span class="checkbox-count">({{ category.count }})</span>
                </label>
              </div>
            </div>

            <div class="filter-section filter-section--expandable">
              <h4 class="filter-section__title">Brands</h4>
              <div class="brand-search">
                <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input 
                  type="text"
                  v-model="brandSearch"
                  placeholder="Search brands..."
                  class="brand-search-input"
                />
              </div>
              <div class="checkbox-list checkbox-list--scrollable">
                <label 
                  v-for="brand in filteredBrands" 
                  :key="brand.id"
                  class="checkbox-item"
                >
                  <input 
                    type="checkbox"
                    :checked="filters.brands.includes(String(brand.id))"
                    @change="toggleBrand(brand.id)"
                  />
                  <span class="checkbox-custom"></span>
                  <span class="checkbox-label">{{ brand.name }}</span>
                </label>
              </div>
            </div>

            <div class="filter-section">
              <h4 class="filter-section__title">Rating</h4>
              <div class="rating-filters">
                <button
                  v-for="rating in [4, 3, 2, 1]"
                  :key="rating"
                  class="rating-btn"
                  :class="{ 'rating-btn--active': filters.rating === rating }"
                  @click="setRating(rating)"
                >
                  <FeedbackRating :model-value="rating" :readonly="true" size="medium" />
                </button>
              </div>
            </div>

            <div class="filter-actions">
              <BaseButton variant="primary" @click="applyFilters">
                Apply Filters
              </BaseButton>
              <BaseButton variant="secondary" @click="clearFilters">
                Clear All
              </BaseButton>
            </div>
          </aside>

          <div v-if="isMobileFilterOpen" class="sidebar-overlay" @click="toggleMobileFilter"></div>

          <div class="content">
            <div class="content-header">
              <div class="results-info">
                <span class="results-count">Showing {{ filteredProducts.length }} products</span>
              </div>

              <div class="search-bar">
                <input 
                  type="text" 
                  v-model="productSearch" 
                  placeholder="Search products..." 
                  class="product-search-input"
                  @keyup.enter="applyFilters"
                />
                <button class="search-btn" @click="applyFilters">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </div>

              <div class="header-actions">
                <div class="sort-dropdown">
                  <label>Sort by:</label>
                  <select v-model="sortBy" class="sort-select">
                    <option v-for="option in sortOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </option>
                  </select>
                </div>

                <div class="view-toggle">
                  <button 
                    class="view-btn"
                    :class="{ 'view-btn--active': viewMode === 'grid' }"
                    @click="viewMode = 'grid'"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                    </svg>
                  </button>
                  <button 
                    class="view-btn"
                    :class="{ 'view-btn--active': viewMode === 'list' }"
                    @click="viewMode = 'list'"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="8" y1="6" x2="21" y2="6" />
                      <line x1="8" y1="12" x2="21" y2="12" />
                      <line x1="8" y1="18" x2="21" y2="18" />
                      <line x1="3" y1="6" x2="3.01" y2="6" />
                      <line x1="3" y1="12" x2="3.01" y2="12" />
                      <line x1="3" y1="18" x2="3.01" y2="18" />
                    </svg>
                  </button>
                </div>

                <button class="mobile-filter-btn" @click="toggleMobileFilter">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="4" y1="21" x2="4" y2="14" />
                    <line x1="4" y1="10" x2="4" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12" y2="3" />
                    <line x1="20" y1="21" x2="20" y2="16" />
                    <line x1="20" y1="12" x2="20" y2="3" />
                    <line x1="1" y1="14" x2="7" y2="14" />
                    <line x1="9" y1="8" x2="15" y2="8" />
                    <line x1="17" y1="16" x2="23" y2="16" />
                  </svg>
                  <span>Filters</span>
                </button>
              </div>
            </div>

            <div v-if="loading" class="skeleton-grid">
              <div v-for="i in 8" :key="i" class="skeleton-card">
                <div class="skeleton-image"></div>
                <div class="skeleton-content">
                  <div class="skeleton-title"></div>
                  <div class="skeleton-text"></div>
                  <div class="skeleton-footer">
                    <div class="skeleton-price"></div>
                    <div class="skeleton-button"></div>
                  </div>
                </div>
              </div>
            </div>

            <div v-else-if="filteredProducts.length === 0" class="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <h3>No products found</h3>
              <p>Try adjusting your filters to find what you're looking for.</p>
              <BaseButton variant="primary" @click="clearFilters">Clear Filters</BaseButton>
            </div>

            <div v-else class="product-grid" :class="{ 'product-grid--list': viewMode === 'list' }">
              <ProductCard
                v-for="product in paginatedProducts"
                :key="product.id"
                :product="product"
                @add-to-cart="handleAddToCart"
              />
            </div>

            <div v-if="!loading && totalPages > 1" class="pagination">
              <button 
                class="pagination-btn"
                :disabled="currentPage === 1"
                @click="prevPage"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Previous
              </button>

              <div class="pagination-numbers">
                <button
                  v-for="(page, index) in getPageNumbers()"
                  :key="index"
                  class="page-number"
                  :class="{ 
                    'page-number--active': page === currentPage,
                    'page-number--ellipsis': page === '...'
                  }"
                  :disabled="page === '...'"
                  @click="page !== '...' && goToPage(page)"
                >
                  {{ page }}
                </button>
              </div>

              <button 
                class="pagination-btn"
                :disabled="currentPage === totalPages"
                @click="nextPage"
              >
                Next
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <ConsumerFooter />
  </div>
</template>

<style scoped>
.product-listing {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
}

.main-content {
  flex: 1;
  padding-top: 64px;
}

.container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 24px;
}

.layout-wrapper {
  display: flex;
  gap: 32px;
}

.sidebar {
  width: 320px;
  flex-shrink: 0;
  background: #F5F5F5;
  border-radius: 8px;
  padding: 20px;
}

.sidebar__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.sidebar__header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
}

.close-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #666;
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

.filter-section {
  margin-bottom: 24px;
}

.filter-section__title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 12px;
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-input-group {
  flex: 1;
}

.price-input-group label {
  display: block;
  font-size: 0.75rem;
  color: #666;
  margin-bottom: 4px;
}

.price-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s;
}

.price-input:focus {
  border-color: #A87BFF;
}

.price-separator {
  color: #999;
  margin-top: 16px;
}

.checkbox-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox-list--scrollable {
  overflow-y: visible;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 0.875rem;
  color: #333;
}

.checkbox-item input {
  display: none;
}

.checkbox-custom {
  width: 18px;
  height: 18px;
  border: 2px solid #d0d0d0;
  border-radius: 4px;
  transition: all 0.2s;
  position: relative;
}

.checkbox-item input:checked + .checkbox-custom {
  background: #A87BFF;
  border-color: #A87BFF;
}

.checkbox-item input:checked + .checkbox-custom::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 2px;
  width: 4px;
  height: 8px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.checkbox-label {
  flex: 1;
}

.checkbox-count {
  color: #999;
  font-size: 0.75rem;
}

.brand-search {
  position: relative;
  margin-bottom: 12px;
}

.brand-search .search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #999;
}

.brand-search-input {
  width: 100%;
  padding: 8px 12px 8px 32px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s;
}

.brand-search-input:focus {
  border-color: #A87BFF;
}

.rating-filters {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rating-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.rating-btn:hover {
  border-color: #A87BFF;
}

.rating-btn--active {
  background: rgba(168, 123, 255, 0.1);
  border-color: #A87BFF;
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  width: 14px;
  height: 14px;
  fill: #e0e0e0;
  stroke: #e0e0e0;
}

.star--filled {
  fill: #FFB800;
  stroke: #FFB800;
}

.rating-text {
  font-size: 0.75rem;
  color: #666;
}

.filter-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.content {
  flex: 1;
  min-width: 0;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.search-bar {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 8px;
  padding: 4px 12px;
  width: 100%;
  max-width: 320px;
  margin: 0 16px;
  border: 1px solid transparent;
  transition: all 0.2s;
}

.search-bar:focus-within {
  background: #fff;
  border-color: #A87BFF;
  box-shadow: 0 0 0 2px rgba(168, 123, 255, 0.1);
}

.product-search-input {
  flex: 1;
  border: none;
  background: transparent;
  padding: 8px 0;
  font-size: 0.875rem;
  color: #333;
  outline: none;
}

.search-btn {
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-btn svg {
  width: 16px;
  height: 16px;
}

.search-btn:hover {
  color: #A87BFF;
}

.results-count {
  font-size: 0.875rem;
  color: #666;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sort-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-dropdown label {
  font-size: 0.875rem;
  color: #666;
}

.sort-select {
  padding: 8px 32px 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.875rem;
  background: #fff;
  cursor: pointer;
  outline: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
}

.sort-select:focus {
  border-color: #A87BFF;
}

.view-toggle {
  display: flex;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.view-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.view-btn svg {
  width: 18px;
  height: 18px;
  color: #999;
}

.view-btn:hover {
  background: #f5f5f5;
}

.view-btn--active {
  background: #A87BFF;
}

.view-btn--active svg {
  color: #fff;
}

.mobile-filter-btn {
  display: none;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  font-size: 0.875rem;
  color: #333;
  cursor: pointer;
}

.mobile-filter-btn svg {
  width: 18px;
  height: 18px;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.skeleton-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.skeleton-image {
  width: 100%;
  padding-top: 100%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-content {
  padding: 16px;
}

.skeleton-title {
  height: 20px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 8px;
}

.skeleton-text {
  height: 14px;
  width: 70%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 16px;
}

.skeleton-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.skeleton-price {
  height: 20px;
  width: 60px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
}

.skeleton-button {
  height: 32px;
  width: 80px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 8px;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  color: #ccc;
  margin-bottom: 24px;
}

.empty-state h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.empty-state p {
  font-size: 0.875rem;
  color: #666;
  margin-bottom: 24px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.product-grid--list {
  grid-template-columns: 1fr;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 40px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.pagination-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  font-size: 0.875rem;
  color: #333;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #A87BFF;
  color: #A87BFF;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn svg {
  width: 16px;
  height: 16px;
}

.pagination-numbers {
  display: flex;
  gap: 4px;
}

.page-number {
  min-width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  font-size: 0.875rem;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.page-number:hover:not(:disabled) {
  background: #f5f5f5;
}

.page-number--active {
  background: #A87BFF;
  color: #fff;
  border-color: #A87BFF;
}

.page-number--ellipsis {
  cursor: default;
}

.sidebar-overlay {
  display: none;
}

.mobile-only {
  display: none;
}

@media (max-width: 1200px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .skeleton-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    max-width: 320px;
    height: 100vh;
    z-index: 1100;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
    border-radius: 0;
    overflow-y: auto;
  }

  .sidebar--open {
    transform: translateX(0);
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1050;
  }

  .mobile-only {
    display: flex;
  }

  .mobile-filter-btn {
    display: flex;
  }

  .view-toggle {
    display: none;
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .skeleton-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .container {
    padding: 16px;
  }

  .content-header {
    flex-wrap: wrap;
    gap: 12px;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .sort-dropdown {
    flex: 1;
  }

  .sort-select {
    width: 100%;
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .skeleton-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .pagination {
    flex-wrap: wrap;
    gap: 12px;
  }

  .pagination-btn {
    padding: 8px 12px;
    font-size: 0.8125rem;
  }
}

@media (max-width: 480px) {
  .product-grid {
    grid-template-columns: 1fr;
  }

  .skeleton-grid {
    grid-template-columns: 1fr;
  }
}
</style>
