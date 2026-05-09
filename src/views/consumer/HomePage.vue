<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'
import ProductCard from '@/components/common/ProductCard.vue'

const store = useStore()
const router = useRouter()

const products = computed(() => store.state.product.products)
const loading = computed(() => store.state.product.loading)

const currentBanner = ref(0)
const flashSaleEndTime = ref(new Date(Date.now() + 4 * 60 * 60 * 1000))
const countdown = ref({ hours: 0, minutes: 0, seconds: 0 })
let bannerInterval = null
let countdownInterval = null

const categories = [
  { id: 1, name: 'Electronics', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  { id: 2, name: 'Fashion', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
  { id: 3, name: 'Home & Living', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 4, name: 'Sports', icon: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  { id: 5, name: 'Beauty', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
  { id: 6, name: 'Books', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' }
]

const banners = [
  {
    id: 1,
    title: 'Summer Sale',
    subtitle: 'Up to 50% off on selected items',
    description: 'Discover amazing deals on electronics, fashion, and more. Limited time offer!',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&h=400&fit=crop',
    cta: 'Shop Now',
    link: '/products?sale=summer'
  },
  {
    id: 2,
    title: 'New Arrivals',
    subtitle: 'Fresh styles just landed',
    description: 'Explore the latest trends in fashion and accessories. Be the first to own them!',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=400&fit=crop',
    cta: 'Explore',
    link: '/products?filter=new'
  },
  {
    id: 3,
    title: 'Free Shipping',
    subtitle: 'On orders over $50',
    description: 'Enjoy free delivery on all orders above $50. Shop more, save more!',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=400&fit=crop',
    cta: 'Start Shopping',
    link: '/products'
  },
  {
    id: 4,
    title: 'Premium Quality',
    subtitle: 'Curated collection for you',
    description: 'Handpicked products from top brands. Quality guaranteed or your money back.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=400&fit=crop',
    cta: 'Discover',
    link: '/products?filter=premium'
  }
]

const flashSaleProducts = computed(() => {
  return products.value.slice(0, 4).map(product => ({
    ...product,
    originalPrice: product.price * 1.3,
    discount: 30
  }))
})

const recommendedProducts = computed(() => products.value.slice(0, 8))

const updateCountdown = () => {
  const now = new Date()
  const diff = flashSaleEndTime.value - now

  if (diff <= 0) {
    countdown.value = { hours: 0, minutes: 0, seconds: 0 }
    return
  }

  countdown.value = {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000)
  }
}

const nextBanner = () => {
  currentBanner.value = (currentBanner.value + 1) % banners.length
}

const prevBanner = () => {
  currentBanner.value = (currentBanner.value - 1 + banners.length) % banners.length
}

const goToBanner = (index) => {
  currentBanner.value = index
}

const handleAddToCart = (product) => {
  store.dispatch('cart/addToCart', product)
}

const navigateToCategory = (category) => {
  router.push({ path: '/products', query: { category: category.name.toLowerCase() } })
}

const navigateToProducts = () => {
  router.push('/products')
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

onMounted(async () => {
  if (products.value.length === 0) {
    await store.dispatch('product/fetchProducts')
  }

  bannerInterval = setInterval(nextBanner, 5000)
  countdownInterval = setInterval(updateCountdown, 1000)
  updateCountdown()
})

onUnmounted(() => {
  if (bannerInterval) clearInterval(bannerInterval)
  if (countdownInterval) clearInterval(countdownInterval)
})
</script>

<template>
  <div class="min-h-screen bg-white">
    <ConsumerHeader />

    <main class="pt-16">
      <section class="hero-section relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <div class="absolute inset-0 opacity-30">
          <div class="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div class="absolute top-40 right-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-1000"></div>
          <div class="absolute bottom-20 left-1/2 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-500"></div>
        </div>

        <div class="relative max-w-[1280px] mx-auto px-6 py-20 md:py-32 text-center">
          <h1 class="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Discover Amazing Products
          </h1>
          <p class="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Shop the latest trends with confidence
          </p>
          <button
            @click="navigateToProducts"
            class="inline-flex items-center px-8 py-4 text-lg font-semibold text-white rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
            style="background-color: #A87BFF;"
          >
            Shop Now
            <svg class="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </section>

      <section class="py-16 bg-white">
        <div class="max-w-[1280px] mx-auto px-6">
          <h2 class="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
            Shop by Category
          </h2>
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
            <div
              v-for="category in categories"
              :key="category.id"
              @click="navigateToCategory(category)"
              class="category-card group cursor-pointer p-6 bg-gray-50 rounded-xl text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              style="border-radius: 8px;"
            >
              <div class="w-12 h-12 mx-auto mb-4 flex items-center justify-center rounded-full transition-colors duration-300" style="background-color: rgba(168, 123, 255, 0.1);">
                <svg class="w-6 h-6 transition-colors duration-300" style="color: #A87BFF;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="category.icon" />
                </svg>
              </div>
              <h3 class="font-medium text-gray-900 group-hover:text-purple-600 transition-colors">
                {{ category.name }}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section class="py-16 bg-gray-50">
        <div class="max-w-[1280px] mx-auto px-6">
          <div class="relative overflow-hidden rounded-2xl" style="border-radius: 8px;">
            <div
              v-for="(banner, index) in banners"
              :key="banner.id"
              v-show="index === currentBanner"
              class="banner-slide relative h-64 md:h-96"
            >
              <img
                :src="banner.image"
                :alt="banner.title"
                class="absolute inset-0 w-full h-full object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
              <div class="relative h-full flex flex-col justify-center px-8 md:px-16 max-w-xl">
                <span class="text-purple-300 text-sm font-medium mb-2">{{ banner.subtitle }}</span>
                <h3 class="text-2xl md:text-4xl font-bold text-white mb-4">{{ banner.title }}</h3>
                <p class="text-gray-200 mb-6 hidden md:block">{{ banner.description }}</p>
                <button
                  @click="router.push(banner.link)"
                  class="inline-flex items-center px-6 py-3 text-white font-semibold rounded-full transition-all duration-300 hover:shadow-lg w-fit"
                  style="background-color: #A87BFF; border-radius: 8px;"
                >
                  {{ banner.cta }}
                  <svg class="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            <button
              @click="prevBanner"
              class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
            >
              <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              @click="nextBanner"
              class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
            >
              <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              <button
                v-for="(_, index) in banners"
                :key="index"
                @click="goToBanner(index)"
                class="w-2 h-2 rounded-full transition-all duration-300"
                :class="index === currentBanner ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/75'"
              ></button>
            </div>
          </div>
        </div>
      </section>

      <section class="py-16 bg-white">
        <div class="max-w-[1280px] mx-auto px-6">
          <div class="flex items-center justify-between mb-8">
            <h2 class="text-2xl md:text-3xl font-bold text-gray-900">
              Recommended for You
            </h2>
            <router-link
              to="/products"
              class="text-sm font-medium hover:underline"
              style="color: #A87BFF;"
            >
              View All
            </router-link>
          </div>

          <div v-if="loading" class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <div v-for="i in 8" :key="i" class="animate-pulse">
              <div class="bg-gray-200 aspect-square rounded-lg mb-4"></div>
              <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div class="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>

          <div v-else-if="recommendedProducts.length > 0" class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <ProductCard
              v-for="product in recommendedProducts"
              :key="product.id"
              :product="product"
              @add-to-cart="handleAddToCart"
            />
          </div>

          <div v-else class="text-center py-12">
            <svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p class="text-gray-500">No products available at the moment</p>
          </div>
        </div>
      </section>

      <section class="py-16 bg-gradient-to-r from-purple-50 to-pink-50">
        <div class="max-w-[1280px] mx-auto px-6">
          <div class="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
            <div>
              <h2 class="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                Flash Sale
              </h2>
              <p class="text-gray-600">Limited time offers - Don't miss out!</p>
            </div>
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2 text-sm font-medium text-gray-600">
                <span>Ends in:</span>
                <div class="flex gap-1">
                  <span class="px-2 py-1 bg-white rounded font-mono font-bold" style="color: #A87BFF;">
                    {{ String(countdown.hours).padStart(2, '0') }}
                  </span>
                  <span class="font-bold" style="color: #A87BFF;">:</span>
                  <span class="px-2 py-1 bg-white rounded font-mono font-bold" style="color: #A87BFF;">
                    {{ String(countdown.minutes).padStart(2, '0') }}
                  </span>
                  <span class="font-bold" style="color: #A87BFF;">:</span>
                  <span class="px-2 py-1 bg-white rounded font-mono font-bold" style="color: #A87BFF;">
                    {{ String(countdown.seconds).padStart(2, '0') }}
                  </span>
                </div>
              </div>
              <router-link
                to="/flash-sale"
                class="text-sm font-medium hover:underline"
                style="color: #A87BFF;"
              >
                View All
              </router-link>
            </div>
          </div>

          <div v-if="flashSaleProducts.length > 0" class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <div
              v-for="product in flashSaleProducts"
              :key="product.id"
              class="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
              style="border-radius: 8px;"
            >
              <div class="relative">
                <img
                  v-if="product.image"
                  :src="product.image"
                  :alt="product.name"
                  class="w-full aspect-square object-cover"
                />
                <div v-else class="w-full aspect-square bg-gray-100 flex items-center justify-center">
                  <svg class="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                </div>
                <span
                  class="absolute top-2 left-2 px-2 py-1 text-xs font-bold text-white rounded"
                  style="background-color: #A87BFF; border-radius: 4px;"
                >
                  -{{ product.discount }}%
                </span>
              </div>
              <div class="p-4">
                <h3 class="font-medium text-gray-900 truncate mb-2">{{ product.name }}</h3>
                <div class="flex items-center gap-2">
                  <span class="font-bold" style="color: #A87BFF;">{{ formatPrice(product.price) }}</span>
                  <span class="text-sm text-gray-400 line-through">{{ formatPrice(product.originalPrice) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-12">
            <p class="text-gray-500">No flash sale products available</p>
          </div>
        </div>
      </section>
    </main>

    <ConsumerFooter />
  </div>
</template>

<style scoped>
.hero-section {
  min-height: 60vh;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.delay-500 {
  animation-delay: 500ms;
}

.delay-1000 {
  animation-delay: 1000ms;
}

.category-card:hover > div:first-child {
  background-color: #A87BFF;
}

.category-card:hover > div:first-child svg {
  color: white;
}

.banner-slide {
  transition: opacity 0.5s ease-in-out;
}
</style>
