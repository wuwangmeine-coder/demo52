<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api'
import { parseMediaList } from '@/utils/productMedia'

const PAGE_SIZE = 8
const FALLBACK_STORE_NAME = 'Epitome'
const FALLBACK_CATEGORY_LABELS = ['Lighting', 'Furniture', 'Accessories']

const router = useRouter()

const loading = ref(true)
const activeCategory = ref('All Products')
const visibleCount = ref(PAGE_SIZE)
const products = ref([])

const normalizeProduct = (product) => {
  const primarySku = product?.skus?.[0] || {}
  const images = parseMediaList(product?.images)
  const thumbnail = String(product?.thumbnail || '').trim()

  return {
    id: product?.id,
    name: product?.name || 'Untitled Product',
    description: product?.description || '',
    category: product?.category?.name || 'Uncategorized',
    storeName: product?.store?.name || FALLBACK_STORE_NAME,
    price: Number(primarySku?.price ?? product?.basePrice ?? 0),
    image: thumbnail || images[0] || primarySku?.imageUrl || '',
    createdAt: product?.createdAt || '',
    status: product?.status || '',
  }
}

const categoryOptions = computed(() => {
  const dynamicCategories = Array.from(
    new Set(
      products.value
        .map(product => product.category)
        .filter(Boolean)
    )
  )

  const displayCategories = dynamicCategories.length > 0
    ? dynamicCategories.slice(0, 3)
    : FALLBACK_CATEGORY_LABELS

  return ['All Products', ...displayCategories]
})

const filteredProducts = computed(() => {
  if (activeCategory.value === 'All Products') {
    return products.value
  }

  return products.value.filter(product => product.category === activeCategory.value)
})

const visibleProducts = computed(() => filteredProducts.value.slice(0, visibleCount.value))
const canLoadMore = computed(() => visibleCount.value < filteredProducts.value.length)

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price || 0)
}

const getStoreBadge = (storeName) => `BY ${(storeName || FALLBACK_STORE_NAME).toUpperCase()}`

const openProduct = (productId) => {
  router.push(`/products/${productId}`)
}

const loadProducts = async () => {
  loading.value = true

  try {
    const response = await api.get('/products?limit=100')
    const rawProducts = Array.isArray(response.data)
      ? response.data
      : (response.data?.items || [])

    products.value = rawProducts.map(normalizeProduct)
  } catch (error) {
    products.value = []
    console.error('Failed to load public products:', error)
  } finally {
    loading.value = false
  }
}

const selectCategory = (category) => {
  activeCategory.value = category
}

const loadMore = () => {
  visibleCount.value += PAGE_SIZE
}

watch(activeCategory, () => {
  visibleCount.value = PAGE_SIZE
})

onMounted(() => {
  loadProducts()
})
</script>

<template>
  <section class="explore-page">
    <div class="explore-shell">
      <header class="explore-header">
        <h1 class="explore-title">Curated Collections</h1>
        <p class="explore-subtitle">
          Explore our meticulously crafted selection of merchant-published pieces,
          designed to elevate your shopping experience.
        </p>
      </header>

      <div class="category-pills" role="tablist" aria-label="Product categories">
        <button
          v-for="category in categoryOptions"
          :key="category"
          type="button"
          class="category-pill"
          :class="{ active: activeCategory === category }"
          @click="selectCategory(category)"
        >
          {{ category }}
        </button>
      </div>

      <div v-if="loading" class="product-grid">
        <article v-for="index in PAGE_SIZE" :key="index" class="product-card skeleton-card">
          <div class="product-visual skeleton-block"></div>
          <div class="product-copy">
            <div class="product-row">
              <div class="skeleton-line skeleton-line-title"></div>
              <div class="skeleton-line skeleton-line-price"></div>
            </div>
            <div class="skeleton-line skeleton-line-category"></div>
          </div>
        </article>
      </div>

      <div v-else-if="visibleProducts.length" class="product-grid">
        <article
          v-for="product in visibleProducts"
          :key="product.id"
          class="product-card"
          @click="openProduct(product.id)"
        >
          <div class="product-visual">
            <img
              v-if="product.image"
              :src="product.image"
              :alt="product.name"
              class="product-image"
            />
            <div v-else class="product-placeholder">
              <span>{{ product.category }}</span>
            </div>

            <span class="store-badge">
              {{ getStoreBadge(product.storeName) }}
            </span>
          </div>

          <div class="product-copy">
            <div class="product-row">
              <h2 class="product-name">{{ product.name }}</h2>
              <span class="product-price">{{ formatPrice(product.price) }}</span>
            </div>
            <p class="product-category">{{ product.category }}</p>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <h2>No published products yet</h2>
        <p>Published items from merchant stores will appear here once they go live.</p>
      </div>

      <div v-if="!loading && canLoadMore" class="load-more-wrap">
        <button type="button" class="load-more-button" @click="loadMore">
          Load More
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.explore-page {
  width: 100%;
  min-height: calc(100vh - 64px);
  background: #f4f2f7;
}

.explore-shell {
  max-width: 1280px;
  margin: 0 auto;
  padding: 72px 48px 56px;
}

.explore-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  text-align: center;
}

.explore-title {
  margin: 0;
  color: #131b2e;
  font-size: 3rem;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.04em;
}

.explore-subtitle {
  max-width: 640px;
  margin: 0;
  color: #505f76;
  font-size: 1.125rem;
  line-height: 1.7;
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 40px;
}

.category-pill {
  border: 0;
  border-radius: 999px;
  background: #eceaf6;
  color: #131b2e;
  padding: 10px 24px;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: all 0.2s ease;
}

.category-pill:hover {
  background: #dfdaf1;
}

.category-pill.active {
  background: #a87bff;
  color: #3b0085;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px 16px;
}

.product-card {
  cursor: pointer;
}

.product-visual {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(204, 195, 213, 0.3);
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.08);
  aspect-ratio: 276 / 346;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image {
  transform: scale(1.03);
}

.product-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at top left, rgba(168, 123, 255, 0.18), transparent 45%),
    linear-gradient(135deg, #f9f7fc, #ece8f4);
  color: #505f76;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.store-badge {
  position: absolute;
  right: 12px;
  bottom: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(6px);
  padding: 5px 10px;
  color: #131b2e;
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.product-copy {
  padding: 12px 4px 0;
}

.product-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.product-name {
  margin: 0;
  color: #131b2e;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.product-price {
  flex-shrink: 0;
  color: #a87bff;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.product-category {
  margin: 4px 0 0;
  color: #505f76;
  font-size: 0.875rem;
  line-height: 1.5;
}

.load-more-wrap {
  display: flex;
  justify-content: center;
  padding: 48px 0 24px;
}

.load-more-button {
  border: 1px solid #7b7484;
  border-radius: 8px;
  background: transparent;
  padding: 11px 31px;
  color: #131b2e;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.load-more-button:hover {
  background: rgba(255, 255, 255, 0.55);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 320px;
  text-align: center;
}

.empty-state h2 {
  margin: 0;
  color: #131b2e;
  font-size: 1.5rem;
  font-weight: 700;
}

.empty-state p {
  margin: 0;
  color: #505f76;
  font-size: 1rem;
  line-height: 1.6;
}

.skeleton-card {
  cursor: default;
}

.skeleton-block,
.skeleton-line {
  background: linear-gradient(90deg, #ece8f4 25%, #f7f4fb 50%, #ece8f4 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
}

.skeleton-block {
  width: 100%;
  height: 100%;
}

.skeleton-line {
  border-radius: 999px;
}

.skeleton-line-title {
  width: 58%;
  height: 14px;
}

.skeleton-line-price {
  width: 22%;
  height: 14px;
}

.skeleton-line-category {
  width: 34%;
  height: 12px;
  margin-top: 8px;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }

  100% {
    background-position: 200% 0;
  }
}

@media (max-width: 1200px) {
  .explore-shell {
    padding-right: 32px;
    padding-left: 32px;
  }

  .product-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .explore-shell {
    padding-top: 48px;
    padding-right: 24px;
    padding-left: 24px;
  }

  .explore-title {
    font-size: 2.5rem;
  }

  .explore-subtitle {
    font-size: 1rem;
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .explore-shell {
    padding-top: 36px;
    padding-right: 16px;
    padding-left: 16px;
  }

  .explore-header {
    margin-bottom: 24px;
  }

  .explore-title {
    font-size: 2rem;
  }

  .category-pills {
    margin-bottom: 28px;
  }

  .product-grid {
    grid-template-columns: 1fr;
  }
}
</style>
