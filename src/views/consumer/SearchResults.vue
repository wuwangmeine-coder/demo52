<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'
import ProductCard from '@/components/common/ProductCard.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const store = useStore()
const route = useRoute()
const router = useRouter()

const ITEMS_PER_PAGE = 12

// Search state
const searchQuery = ref('')
const isSearchFocused = ref(false)
const showSuggestions = ref(false)
const searchInputRef = ref(null)
const currentPage = ref(1)
const sortBy = ref('relevance')

// Mock search history (would typically be stored in localStorage or Vuex)
const searchHistory = ref([
  'Wireless headphones',
  'Nike running shoes',
  'MacBook Pro',
  'Summer dress',
  'Coffee maker'
])

// Mock trending keywords
const trendingKeywords = ref([
  { keyword: 'iPhone 15', count: 1250 },
  { keyword: 'Air Jordan', count: 980 },
  { keyword: 'Winter Jacket', count: 756 },
  { keyword: 'Smart Watch', count: 623 },
  { keyword: 'Gaming Laptop', count: 542 },
  { keyword: 'Skincare Set', count: 489 }
])

// Sort options
const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
  { value: 'bestselling', label: 'Best Selling' }
]

// Mock search results data
const mockSearchResults = ref([
  {
    id: 1,
    name: 'Wireless Bluetooth Headphones Pro',
    price: 149.99,
    image: 'https://picsum.photos/seed/headphones1/400/400',
    description: 'Premium wireless headphones with active noise cancellation',
    category: 'electronics',
    brand: 'SoundMax',
    rating: 4.8,
    salesCount: 1250,
    createdAt: '2024-01-15'
  },
  {
    id: 2,
    name: 'Nike Air Max Running Shoes',
    price: 189.99,
    image: 'https://picsum.photos/seed/shoes1/400/400',
    description: 'Comfortable running shoes with advanced cushioning',
    category: 'clothing',
    brand: 'Nike',
    rating: 4.6,
    salesCount: 980,
    createdAt: '2024-02-20'
  },
  {
    id: 3,
    name: 'Smart Watch Series X',
    price: 299.99,
    image: 'https://picsum.photos/seed/watch1/400/400',
    description: 'Advanced smartwatch with health monitoring features',
    category: 'electronics',
    brand: 'TechPro',
    rating: 4.7,
    salesCount: 756,
    createdAt: '2024-03-10'
  },
  {
    id: 4,
    name: 'Premium Cotton T-Shirt',
    price: 29.99,
    image: 'https://picsum.photos/seed/tshirt1/400/400',
    description: 'Soft and comfortable 100% cotton t-shirt',
    category: 'clothing',
    brand: 'BasicWear',
    rating: 4.4,
    salesCount: 2100,
    createdAt: '2024-01-05'
  },
  {
    id: 5,
    name: 'Professional Coffee Maker',
    price: 89.99,
    image: 'https://picsum.photos/seed/coffee1/400/400',
    description: '12-cup programmable coffee maker with thermal carafe',
    category: 'home',
    brand: 'BrewMaster',
    rating: 4.5,
    salesCount: 623,
    createdAt: '2024-02-28'
  },
  {
    id: 6,
    name: 'Laptop Stand Aluminum',
    price: 49.99,
    image: 'https://picsum.photos/seed/stand1/400/400',
    description: 'Ergonomic laptop stand for better posture',
    category: 'electronics',
    brand: 'ErgoTech',
    rating: 4.3,
    salesCount: 542,
    createdAt: '2024-03-15'
  },
  {
    id: 7,
    name: 'Yoga Mat Premium',
    price: 39.99,
    image: 'https://picsum.photos/seed/yoga1/400/400',
    description: 'Non-slip yoga mat with carrying strap',
    category: 'sports',
    brand: 'FitLife',
    rating: 4.6,
    salesCount: 489,
    createdAt: '2024-01-22'
  },
  {
    id: 8,
    name: 'Wireless Charging Pad',
    price: 34.99,
    image: 'https://picsum.photos/seed/charger1/400/400',
    description: 'Fast wireless charging pad compatible with all devices',
    category: 'electronics',
    brand: 'ChargeMax',
    rating: 4.2,
    salesCount: 1567,
    createdAt: '2024-02-10'
  },
  {
    id: 9,
    name: 'Leather Wallet Classic',
    price: 59.99,
    image: 'https://picsum.photos/seed/wallet1/400/400',
    description: 'Genuine leather wallet with RFID protection',
    category: 'accessories',
    brand: 'LeatherCraft',
    rating: 4.7,
    salesCount: 834,
    createdAt: '2024-03-01'
  },
  {
    id: 10,
    name: 'Bluetooth Speaker Portable',
    price: 79.99,
    image: 'https://picsum.photos/seed/speaker1/400/400',
    description: 'Waterproof portable speaker with 20h battery life',
    category: 'electronics',
    brand: 'SoundWave',
    rating: 4.5,
    salesCount: 1123,
    createdAt: '2024-01-30'
  },
  {
    id: 11,
    name: 'Running Shorts Sport',
    price: 34.99,
    image: 'https://picsum.photos/seed/shorts1/400/400',
    description: 'Lightweight breathable running shorts',
    category: 'clothing',
    brand: 'SportX',
    rating: 4.4,
    salesCount: 678,
    createdAt: '2024-02-15'
  },
  {
    id: 12,
    name: 'Desk Lamp LED',
    price: 44.99,
    image: 'https://picsum.photos/seed/lamp1/400/400',
    description: 'Adjustable LED desk lamp with multiple brightness levels',
    category: 'home',
    brand: 'LightPro',
    rating: 4.6,
    salesCount: 456,
    createdAt: '2024-03-08'
  }
])

// Loading state
const loading = ref(false)

// Computed properties
const filteredResults = computed(() => {
  let results = [...mockSearchResults.value]
  const query = searchQuery.value.toLowerCase().trim()
  
  if (query) {
    results = results.filter(product => 
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    )
  }
  
  // Sort results
  switch (sortBy.value) {
    case 'price_asc':
      results.sort((a, b) => a.price - b.price)
      break
    case 'price_desc':
      results.sort((a, b) => b.price - a.price)
      break
    case 'newest':
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      break
    case 'bestselling':
      results.sort((a, b) => b.salesCount - a.salesCount)
      break
    default:
      // Relevance - prioritize name matches
      results.sort((a, b) => {
        const aNameMatch = a.name.toLowerCase().includes(query) ? 1 : 0
        const bNameMatch = b.name.toLowerCase().includes(query) ? 1 : 0
        return bNameMatch - aNameMatch
      })
      break
  }
  
  return results
})

const paginatedResults = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE
  const end = start + ITEMS_PER_PAGE
  return filteredResults.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(filteredResults.value.length / ITEMS_PER_PAGE))

const hasResults = computed(() => filteredResults.value.length > 0)

const resultsCount = computed(() => filteredResults.value.length)

// Methods
const handleSearchFocus = () => {
  isSearchFocused.value = true
  showSuggestions.value = true
}

const handleSearchBlur = () => {
  isSearchFocused.value = false
  // Delay hiding suggestions to allow click events
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const handleSearchInput = (event) => {
  searchQuery.value = event.target.value
  currentPage.value = 1
}

const handleSearchSubmit = () => {
  if (searchQuery.value.trim()) {
    // Add to search history
    addToSearchHistory(searchQuery.value.trim())
    // Update URL
    router.push({ 
      path: '/search', 
      query: { q: searchQuery.value.trim() } 
    })
    showSuggestions.value = false
  }
}

const selectHistoryItem = (query) => {
  searchQuery.value = query
  handleSearchSubmit()
}

const selectTrendingKeyword = (keyword) => {
  searchQuery.value = keyword
  handleSearchSubmit()
}

const addToSearchHistory = (query) => {
  const index = searchHistory.value.indexOf(query)
  if (index !== -1) {
    searchHistory.value.splice(index, 1)
  }
  searchHistory.value.unshift(query)
  // Keep only last 10 searches
  if (searchHistory.value.length > 10) {
    searchHistory.value.pop()
  }
}

const clearSearchHistory = () => {
  searchHistory.value = []
}

const removeHistoryItem = (index) => {
  searchHistory.value.splice(index, 1)
}

const handleAddToCart = (product) => {
  store.dispatch('cart/addItem', product)
}

const goToPage = (page) => {
  currentPage.value = page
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

const exploreCategory = (category) => {
  router.push({ path: '/products', query: { category } })
}

// Watch for route query changes
watch(() => route.query.q, (newQuery) => {
  if (newQuery) {
    searchQuery.value = newQuery
    currentPage.value = 1
  }
}, { immediate: true })

// Watch sort changes
watch(sortBy, () => {
  currentPage.value = 1
})

// Click outside handler
const suggestionsRef = ref(null)

const handleClickOutside = (event) => {
  if (suggestionsRef.value && !suggestionsRef.value.contains(event.target)) {
    showSuggestions.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  
  // Load query from URL
  if (route.query.q) {
    searchQuery.value = route.query.q
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="search-results-page">
    <ConsumerHeader />
    
    <main class="main-content">
      <div class="container">
        <!-- Search Section -->
        <div class="search-section">
          <div class="search-wrapper" ref="suggestionsRef">
            <div class="search-box" :class="{ 'search-box--focused': isSearchFocused }">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref="searchInputRef"
                :value="searchQuery"
                type="text"
                placeholder="Search for products, brands, categories..."
                class="search-input"
                @input="handleSearchInput"
                @focus="handleSearchFocus"
                @blur="handleSearchBlur"
                @keyup.enter="handleSearchSubmit"
              />
              <button v-if="searchQuery" class="clear-btn" @click="searchQuery = ''">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
              <button class="search-btn" @click="handleSearchSubmit">
                Search
              </button>
            </div>

            <!-- Search Suggestions Dropdown -->
            <transition name="suggestions">
              <div v-if="showSuggestions" class="suggestions-dropdown">
                <!-- Search History -->
                <div v-if="searchHistory.length > 0" class="suggestions-section">
                  <div class="suggestions-header">
                    <h4>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      Search History
                    </h4>
                    <button class="clear-history-btn" @click="clearSearchHistory">
                      Clear All
                    </button>
                  </div>
                  <ul class="suggestions-list">
                    <li 
                      v-for="(item, index) in searchHistory" 
                      :key="index"
                      class="suggestion-item"
                    >
                      <button class="suggestion-btn" @click="selectHistoryItem(item)">
                        <svg class="history-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                          <path d="M3 3v5h5" />
                        </svg>
                        <span>{{ item }}</span>
                      </button>
                      <button class="remove-btn" @click.stop="removeHistoryItem(index)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </li>
                  </ul>
                </div>

                <!-- Trending Keywords -->
                <div class="suggestions-section">
                  <div class="suggestions-header">
                    <h4>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                        <polyline points="17 6 23 6 23 12" />
                      </svg>
                      Trending Searches
                    </h4>
                  </div>
                  <div class="trending-tags">
                    <button 
                      v-for="item in trendingKeywords" 
                      :key="item.keyword"
                      class="trending-tag"
                      @click="selectTrendingKeyword(item.keyword)"
                    >
                      <span class="tag-name">{{ item.keyword }}</span>
                      <span class="tag-count">{{ item.count }} searches</span>
                    </button>
                  </div>
                </div>
              </div>
            </transition>
          </div>
        </div>

        <!-- Results Header -->
        <div class="results-header">
          <div class="results-info">
            <h2 class="results-title" v-if="searchQuery">
              <span class="results-count">{{ resultsCount }}</span> 
              results found for 
              <span class="query-text">"{{ searchQuery }}"</span>
            </h2>
            <h2 class="results-title" v-else>
              All Products
            </h2>
          </div>

          <div v-if="hasResults" class="results-actions">
            <div class="sort-dropdown">
              <label>Sort by:</label>
              <select v-model="sortBy" class="sort-select">
                <option v-for="option in sortOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <!-- Loading State -->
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

        <!-- Empty State -->
        <div v-else-if="!hasResults" class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8" y1="8" x2="14" y2="14" />
              <line x1="14" y1="8" x2="8" y2="14" />
            </svg>
          </div>
          <h3>No results found for "{{ searchQuery }}"</h3>
          <p>We couldn't find any products matching your search. Try a different keyword or explore our categories.</p>
          
          <div class="empty-suggestions">
            <h4>Suggestions:</h4>
            <ul>
              <li>Check your spelling and try again</li>
              <li>Try using more general keywords</li>
              <li>Browse our categories below</li>
            </ul>
          </div>

          <div class="explore-categories">
            <h4>Explore Categories</h4>
            <div class="category-buttons">
              <BaseButton variant="outline" @click="exploreCategory('electronics')">
                Electronics
              </BaseButton>
              <BaseButton variant="outline" @click="exploreCategory('clothing')">
                Clothing
              </BaseButton>
              <BaseButton variant="outline" @click="exploreCategory('home')">
                Home & Garden
              </BaseButton>
              <BaseButton variant="outline" @click="exploreCategory('sports')">
                Sports
              </BaseButton>
            </div>
          </div>

          <BaseButton variant="primary" size="lg" @click="router.push('/products')">
            Browse All Products
          </BaseButton>
        </div>

        <!-- Results Grid -->
        <div v-else class="results-section">
          <div class="product-grid">
            <ProductCard
              v-for="product in paginatedResults"
              :key="product.id"
              :product="product"
              @add-to-cart="handleAddToCart"
            />
          </div>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="pagination">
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
    </main>

    <ConsumerFooter />
  </div>
</template>

<style scoped>
.search-results-page {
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/* Search Section */
.search-section {
  margin-bottom: 32px;
}

.search-wrapper {
  position: relative;
  max-width: 640px;
  margin: 0 auto;
}

.search-box {
  display: flex;
  align-items: center;
  background: #F5F5F5;
  border-radius: 12px;
  padding: 0 8px 0 16px;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.search-box--focused {
  background: #FFFFFF;
  border-color: #A87BFF;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.15);
}

.search-icon {
  width: 20px;
  height: 20px;
  color: #999;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  padding: 14px 12px;
  font-size: 1rem;
  border: none;
  background: transparent;
  outline: none;
  color: #333333;
}

.search-input::placeholder {
  color: #999;
}

.clear-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
  border-radius: 50%;
}

.clear-btn:hover {
  color: #666;
  background: rgba(0, 0, 0, 0.05);
}

.clear-btn svg {
  width: 18px;
  height: 18px;
}

.search-btn {
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #FFFFFF;
  background: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.search-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

/* Suggestions Dropdown */
.suggestions-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
  z-index: 100;
}

.suggestions-section {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.suggestions-section:last-child {
  border-bottom: none;
}

.suggestions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.suggestions-header h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.suggestions-header h4 svg {
  width: 16px;
  height: 16px;
  color: #A87BFF;
}

.clear-history-btn {
  font-size: 0.75rem;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}

.clear-history-btn:hover {
  color: #A87BFF;
}

.suggestions-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.suggestion-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
}

.suggestion-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  padding: 8px 12px;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s;
}

.suggestion-btn:hover {
  background: #F5F5F5;
}

.history-icon {
  width: 16px;
  height: 16px;
  color: #999;
}

.suggestion-btn span {
  font-size: 0.9375rem;
  color: #333333;
}

.remove-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  opacity: 0;
  transition: all 0.2s;
  border-radius: 4px;
}

.suggestion-item:hover .remove-btn {
  opacity: 1;
}

.remove-btn:hover {
  color: #e74c3c;
  background: rgba(231, 76, 60, 0.1);
}

.remove-btn svg {
  width: 14px;
  height: 14px;
}

.trending-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.trending-tag {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 10px 14px;
  background: #F5F5F5;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.trending-tag:hover {
  background: rgba(168, 123, 255, 0.08);
  border-color: #A87BFF;
}

.tag-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
}

.tag-count {
  font-size: 0.6875rem;
  color: #999;
  margin-top: 2px;
}

/* Suggestions Animation */
.suggestions-enter-active,
.suggestions-leave-active {
  transition: all 0.2s ease;
}

.suggestions-enter-from,
.suggestions-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Results Header */
.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.results-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.results-count {
  color: #A87BFF;
  font-weight: 700;
}

.query-text {
  color: #666;
  font-weight: 400;
}

.results-actions {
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
  background: #FFFFFF;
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

/* Skeleton Loading */
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.skeleton-card {
  background: #FFFFFF;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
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
  width: 80px;
  height: 80px;
  background: #F5F5F5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.empty-icon svg {
  width: 40px;
  height: 40px;
  color: #999;
}

.empty-state h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 12px;
}

.empty-state > p {
  font-size: 1rem;
  color: #666;
  margin: 0 0 32px;
  max-width: 480px;
}

.empty-suggestions {
  background: #F5F5F5;
  border-radius: 8px;
  padding: 20px 24px;
  margin-bottom: 32px;
  text-align: left;
  width: 100%;
  max-width: 400px;
}

.empty-suggestions h4 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 12px;
}

.empty-suggestions ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.empty-suggestions li {
  font-size: 0.875rem;
  color: #666;
  padding: 6px 0;
  padding-left: 20px;
  position: relative;
}

.empty-suggestions li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  background: #A87BFF;
  border-radius: 50%;
}

.explore-categories {
  margin-bottom: 32px;
}

.explore-categories h4 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px;
}

.category-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

/* Product Grid */
.results-section {
  margin-bottom: 40px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* Pagination */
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
  background: #FFFFFF;
  font-size: 0.875rem;
  color: #333333;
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
  background: #F5F5F5;
}

.page-number--active {
  background: #A87BFF;
  color: #FFFFFF;
  border-color: #A87BFF;
}

.page-number--ellipsis {
  cursor: default;
}

/* Responsive Styles */
@media (max-width: 1200px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .skeleton-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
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

  .results-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .results-actions {
    width: 100%;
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

  .empty-state {
    padding: 40px 16px;
  }

  .empty-state h3 {
    font-size: 1.25rem;
  }

  .search-btn {
    padding: 10px 16px;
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

  .search-box {
    padding: 0 6px 0 12px;
  }

  .search-input {
    padding: 12px 8px;
    font-size: 0.9375rem;
  }

  .search-btn {
    padding: 8px 12px;
  }

  .category-buttons {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
