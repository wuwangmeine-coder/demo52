<template>
  <div class="store-listing">
    <div class="page-header">
      <h1 class="page-title">Browse Stores</h1>
      <p class="page-subtitle">Discover unique products from our merchant community</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="skeleton-grid">
        <div v-for="i in 8" :key="i" class="skeleton-card"></div>
      </div>
    </div>

    <div v-else-if="stores.length === 0" class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
      <h3>No stores found</h3>
      <p>Check back later for new merchants!</p>
    </div>

    <div v-else class="stores-grid">
      <div
        v-for="store in stores"
        :key="store.id"
        class="store-card"
        @click="navigateToStore(store.id)"
      >
        <div class="store-banner">
          <img :src="store.bannerUrl || 'https://picsum.photos/seed/store-banner/800/200'" :alt="store.name" class="banner-image" />
        </div>
        <div class="store-info">
          <div class="store-logo-wrapper">
            <img :src="store.logoUrl || 'https://picsum.photos/seed/store-logo/100/100'" :alt="store.name" class="store-logo" />
          </div>
          <div class="store-details">
            <h3 class="store-name">{{ store.name }}</h3>
            <p class="store-description">{{ store.description || 'Welcome to our store!' }}</p>
          </div>
          <button class="visit-btn">
            Visit Store
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/api'

const router = useRouter()
const loading = ref(true)
const stores = ref([])

const fetchStores = async () => {
  try {
    loading.value = true
    const response = await api.get('/stores')
    if (response.success) {
      stores.value = response.data
    }
  } catch (error) {
    console.error('Failed to fetch stores:', error)
  } finally {
    loading.value = false
  }
}

const navigateToStore = (id) => {
  router.push(`/stores/${id}`)
}

onMounted(fetchStores)
</script>

<style scoped>
.store-listing {
  padding: 24px;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.page-subtitle {
  color: #666;
  font-size: 1rem;
}

.stores-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
}

.store-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.store-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
  border-color: rgba(168, 123, 255, 0.2);
}

.store-banner {
  height: 120px;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.store-info {
  padding: 0 20px 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.store-logo-wrapper {
  width: 64px;
  height: 64px;
  background: #fff;
  border-radius: 12px;
  padding: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-top: -32px;
  margin-bottom: 12px;
}

.store-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.store-details {
  margin-bottom: 16px;
}

.store-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.store-description {
  font-size: 0.875rem;
  color: #666;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.visit-btn {
  padding: 8px 24px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.store-card:hover .visit-btn {
  background: #9668e8;
}

.loading-state {
  width: 100%;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
}

.skeleton-card {
  height: 240px;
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
  padding: 64px 24px;
  color: #999;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
}
</style>
