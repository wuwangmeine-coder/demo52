<template>
  <div class="store-detail">
    <!-- Store Header -->
    <div v-if="storeInfo" class="store-header">
      <div class="store-banner-wrapper">
        <img :src="storeInfo.bannerUrl || 'https://picsum.photos/seed/store-banner/1200/300'" :alt="storeInfo.name" class="banner-image" />
        <div class="banner-overlay"></div>
      </div>
      <div class="store-profile-section">
        <div class="store-logo-container">
          <img :src="storeInfo.logoUrl || 'https://picsum.photos/seed/store-logo/120/120'" :alt="storeInfo.name" class="store-logo" />
        </div>
        <div class="store-info-content">
          <h1 class="store-name">{{ storeInfo.name }}</h1>
          <p class="store-description">{{ storeInfo.description || 'Welcome to our store!' }}</p>
          <div class="store-stats">
            <span class="stat-item">
              <strong>{{ products.length }}</strong> Products
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Products Section -->
    <div class="products-section">
      <div class="section-header">
        <h2 class="section-title">All Products</h2>
        <div class="view-options">
          <span class="product-count">{{ products.length }} items</span>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="products-grid">
          <div v-for="i in 8" :key="i" class="skeleton-product"></div>
        </div>
      </div>

      <div v-else-if="products.length === 0" class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        <h3>No products published yet</h3>
        <p>This store hasn't listed any products for sale.</p>
      </div>

      <div v-else class="products-grid">
        <div
          v-for="product in products"
          :key="product.id"
          class="product-card"
          @click="navigateToProduct(product.id)"
        >
          <div class="product-image-wrapper">
            <img :src="getProductImage(product)" :alt="product.name" class="product-image" />
          </div>
          <div class="product-info">
            <h4 class="product-name">{{ product.name }}</h4>
            <div class="product-footer">
              <span class="product-price">${{ product.basePrice.toFixed(2) }}</span>
              <button class="add-cart-btn" @click.stop="addToCart(product)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useMessage } from 'naive-ui'
import api from '@/api'
import { parseMediaList } from '@/utils/productMedia'

const route = useRoute()
const router = useRouter()
const store = useStore()
const message = useMessage()

const loading = ref(true)
const storeInfo = ref(null)
const products = ref([])

const storeId = computed(() => route.params.id)

const fetchStoreData = async () => {
  try {
    loading.value = true
    const [storeRes, productsRes] = await Promise.all([
      api.get(`/stores/${storeId.value}`),
      api.get(`/stores/${storeId.value}/products`)
    ])

    if (storeRes.success) {
      storeInfo.value = storeRes.data
    }
    if (productsRes.success) {
      products.value = productsRes.data
    }
  } catch (error) {
    console.error('Failed to fetch store data:', error)
    message.error('Failed to load store information')
  } finally {
    loading.value = false
  }
}

const getProductImage = (product) => {
  const thumbnail = String(product?.thumbnail || '').trim()
  const images = parseMediaList(product?.images)

  if (thumbnail) return thumbnail
  if (images.length > 0) return images[0]
  if (product?.skus?.[0]?.imageUrl) return product.skus[0].imageUrl
  return 'https://picsum.photos/seed/product/400/400'
}

const navigateToProduct = (id) => {
  router.push(`/products/${id}`)
}

const addToCart = async (product) => {
  try {
    const result = await store.dispatch('cart/addToCart', {
      productId: product.id,
      quantity: 1,
      skuId: product.skus && product.skus.length > 0 ? product.skus[0].id : null
    })
    
    if (result.success) {
      message.success('Added to cart')
    } else {
      message.error(result.message || 'Failed to add to cart')
    }
  } catch (error) {
    message.error('Error adding to cart')
  }
}

onMounted(fetchStoreData)
</script>

<style scoped>
.store-detail {
  padding: 0;
  background: #fafafa;
  min-height: 100vh;
}

.store-header {
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
}

.store-banner-wrapper {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.3));
}

.store-profile-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 48px 32px;
  display: flex;
  align-items: flex-end;
  gap: 24px;
  margin-top: -60px;
  position: relative;
  z-index: 10;
}

.store-logo-container {
  width: 120px;
  height: 120px;
  background: #fff;
  border-radius: 16px;
  padding: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.store-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
}

.store-info-content {
  flex: 1;
  padding-bottom: 8px;
}

.store-name {
  font-size: 2rem;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.store-description {
  font-size: 1rem;
  color: #666;
  max-width: 800px;
  margin-bottom: 12px;
}

.store-stats {
  display: flex;
  gap: 24px;
  color: #666;
  font-size: 0.875rem;
}

.products-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 48px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.product-count {
  font-size: 0.875rem;
  color: #999;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 24px;
}

.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
}

.product-image-wrapper {
  aspect-ratio: 1;
  overflow: hidden;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

.product-info {
  padding: 16px;
}

.product-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 1.125rem;
  font-weight: 700;
  color: #A87BFF;
}

.add-cart-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-cart-btn:hover {
  background: #A87BFF;
  color: #fff;
}

.add-cart-btn svg {
  width: 18px;
  height: 18px;
}

.loading-state, .empty-state {
  width: 100%;
}

.skeleton-product {
  aspect-ratio: 0.8;
  background: #f5f5f5;
  border-radius: 12px;
  animation: shimmer 1.5s infinite linear;
  background: linear-gradient(90deg, #f5f5f5 25%, #efefef 50%, #f5f5f5 75%);
  background-size: 200% 100%;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.empty-state {
  text-align: center;
  padding: 80px 24px;
  background: #fff;
  border-radius: 16px;
  color: #999;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .store-profile-section {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 0 24px 24px;
    margin-top: -40px;
  }
  
  .store-logo-container {
    width: 100px;
    height: 100px;
  }
  
  .store-name {
    font-size: 1.5rem;
  }
  
  .products-section {
    padding: 24px;
  }
  
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 16px;
  }
}
</style>
