<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'

const store = useStore()
const router = useRouter()

// Countdown timer state
const flashSaleEndTime = ref(new Date(Date.now() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000)) // 5h 30m from now
const countdown = ref({ hours: 0, minutes: 0, seconds: 0 })
let countdownInterval = null

// Mock flash sale products data
const flashSaleProducts = ref([
  {
    id: 1,
    name: 'Wireless Bluetooth Headphones Pro',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    originalPrice: 199.99,
    discountedPrice: 89.99,
    discount: 55,
    totalStock: 100,
    soldStock: 78,
    rating: 4.8,
    reviews: 256
  },
  {
    id: 2,
    name: 'Smart Watch Series X',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    originalPrice: 349.99,
    discountedPrice: 159.99,
    discount: 54,
    totalStock: 50,
    soldStock: 42,
    rating: 4.9,
    reviews: 189
  },
  {
    id: 3,
    name: 'Premium Leather Backpack',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    originalPrice: 129.99,
    discountedPrice: 59.99,
    discount: 54,
    totalStock: 80,
    soldStock: 65,
    rating: 4.7,
    reviews: 134
  },
  {
    id: 4,
    name: 'Portable Power Bank 20000mAh',
    image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=400&fit=crop',
    originalPrice: 79.99,
    discountedPrice: 34.99,
    discount: 56,
    totalStock: 200,
    soldStock: 156,
    rating: 4.6,
    reviews: 423
  },
  {
    id: 5,
    name: 'Mechanical Gaming Keyboard RGB',
    image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400&h=400&fit=crop',
    originalPrice: 149.99,
    discountedPrice: 74.99,
    discount: 50,
    totalStock: 60,
    soldStock: 48,
    rating: 4.8,
    reviews: 287
  },
  {
    id: 6,
    name: 'Noise Cancelling Earbuds',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop',
    originalPrice: 179.99,
    discountedPrice: 79.99,
    discount: 56,
    totalStock: 120,
    soldStock: 98,
    rating: 4.7,
    reviews: 312
  },
  {
    id: 7,
    name: 'Ultra HD Action Camera 4K',
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
    originalPrice: 299.99,
    discountedPrice: 149.99,
    discount: 50,
    totalStock: 40,
    soldStock: 35,
    rating: 4.9,
    reviews: 156
  },
  {
    id: 8,
    name: 'Wireless Charging Pad Fast',
    image: 'https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?w=400&h=400&fit=crop',
    originalPrice: 49.99,
    discountedPrice: 24.99,
    discount: 50,
    totalStock: 150,
    soldStock: 127,
    rating: 4.5,
    reviews: 534
  }
])

// Upcoming flash sales
const upcomingSales = ref([
  {
    id: 1,
    title: 'Midnight Electronics Madness',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    discount: 'Up to 70% OFF',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=300&h=200&fit=crop'
  },
  {
    id: 2,
    title: 'Fashion Friday Frenzy',
    startTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
    discount: 'Up to 60% OFF',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=300&h=200&fit=crop'
  },
  {
    id: 3,
    title: 'Home & Living Special',
    startTime: new Date(Date.now() + 72 * 60 * 60 * 1000),
    discount: 'Up to 50% OFF',
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=200&fit=crop'
  }
])

// Calculate sold percentage
const getSoldPercentage = (product) => {
  return Math.round((product.soldStock / product.totalStock) * 100)
}

// Get remaining units
const getRemainingUnits = (product) => {
  return product.totalStock - product.soldStock
}

// Update countdown timer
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

// Format price
const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(price)
}

// Format upcoming sale time
const formatUpcomingTime = (date) => {
  const now = new Date()
  const diff = date - now
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (hours < 24) {
    return `Starts in ${hours}h`
  }
  const days = Math.floor(hours / 24)
  return `Starts in ${days} day${days > 1 ? 's' : ''}`
}

// Handle grab now button
const handleGrabNow = async (product) => {
  const payload = {
    ...product,
    skuId: product.id,
    quantity: 1,
    price: product.discountedPrice
  }
  
  const result = await store.dispatch('cart/addToCart', payload)
  
  // Fallback for mock environment if API fails
  if (!result || !result.success) {
    store.commit('cart/ADD_TO_CART', payload)
  }
  
  router.push('/checkout')
}

// Add to wishlist
const addToWishlist = (product) => {
  // Implement wishlist logic
  console.log('Added to wishlist:', product.name)
}

// Lifecycle hooks
onMounted(() => {
  updateCountdown()
  countdownInterval = setInterval(updateCountdown, 1000)
})

onUnmounted(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval)
  }
})
</script>

<template>
  <div class="flash-sale-page">
    <ConsumerHeader />

    <main class="main-content">
      <!-- Hero Banner Section -->
      <section class="hero-banner">
        <div class="hero-gradient"></div>
        <div class="hero-content">
          <div class="hero-badge">Limited Time Offer</div>
          <h1 class="hero-title">Flash Sale</h1>
          <p class="hero-subtitle">Exclusive deals up to 70% off. Grab them before they're gone!</p>
          
          <!-- Prominent Countdown Timer -->
          <div class="countdown-container">
            <span class="countdown-label">Ends in:</span>
            <div class="countdown-timer">
              <div class="time-block">
                <span class="time-value">{{ String(countdown.hours).padStart(2, '0') }}</span>
                <span class="time-unit">Hours</span>
              </div>
              <span class="time-separator">:</span>
              <div class="time-block">
                <span class="time-value">{{ String(countdown.minutes).padStart(2, '0') }}</span>
                <span class="time-unit">Mins</span>
              </div>
              <span class="time-separator">:</span>
              <div class="time-block">
                <span class="time-value">{{ String(countdown.seconds).padStart(2, '0') }}</span>
                <span class="time-unit">Secs</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Decorative elements -->
        <div class="hero-decoration">
          <div class="deco-circle deco-circle-1"></div>
          <div class="deco-circle deco-circle-2"></div>
          <div class="deco-circle deco-circle-3"></div>
        </div>
      </section>

      <!-- Flash Sale Products Grid -->
      <section class="products-section">
        <div class="section-container">
          <div class="section-header">
            <h2 class="section-title">Hot Deals</h2>
            <p class="section-description">Hurry! Limited stock available</p>
          </div>

          <div class="products-grid">
            <article
              v-for="product in flashSaleProducts"
              :key="product.id"
              class="product-card"
            >
              <!-- Product Image -->
              <div class="product-image-wrapper">
                <img
                  :src="product.image"
                  :alt="product.name"
                  class="product-image"
                  loading="lazy"
                />
                <div class="discount-badge">-{{ product.discount }}%</div>
                <button
                  class="wishlist-btn"
                  @click.stop="addToWishlist(product)"
                  aria-label="Add to wishlist"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
              </div>

              <!-- Product Info -->
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                
                <!-- Rating -->
                <div class="product-rating">
                  <svg class="star-icon" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  <span class="rating-value">{{ product.rating }}</span>
                  <span class="review-count">({{ product.reviews }})</span>
                </div>

                <!-- Price -->
                <div class="price-container">
                  <span class="discounted-price">{{ formatPrice(product.discountedPrice) }}</span>
                  <span class="original-price">{{ formatPrice(product.originalPrice) }}</span>
                </div>

                <!-- Progress Bar -->
                <div class="stock-progress">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      :style="{ width: getSoldPercentage(product) + '%' }"
                    ></div>
                  </div>
                  <div class="stock-info">
                    <span class="sold-text">Sold {{ getSoldPercentage(product) }}%</span>
                    <span class="remaining-text">{{ getRemainingUnits(product) }} left</span>
                  </div>
                </div>

                <!-- Grab Now Button -->
                <button
                  class="grab-btn"
                  @click="handleGrabNow(product)"
                >
                  <span>Grab Now</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Upcoming Sales Section -->
      <section class="upcoming-section">
        <div class="section-container">
          <div class="section-header">
            <h2 class="section-title">Upcoming Flash Sales</h2>
            <p class="section-description">Mark your calendar for these amazing deals</p>
          </div>

          <div class="upcoming-grid">
            <article
              v-for="sale in upcomingSales"
              :key="sale.id"
              class="upcoming-card"
            >
              <div class="upcoming-image-wrapper">
                <img
                  :src="sale.image"
                  :alt="sale.title"
                  class="upcoming-image"
                  loading="lazy"
                />
                <div class="upcoming-overlay">
                  <span class="upcoming-discount">{{ sale.discount }}</span>
                </div>
              </div>
              <div class="upcoming-info">
                <span class="upcoming-category">{{ sale.category }}</span>
                <h3 class="upcoming-title">{{ sale.title }}</h3>
                <div class="upcoming-time">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>{{ formatUpcomingTime(sale.startTime) }}</span>
                </div>
                <button class="remind-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  <span>Remind Me</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Newsletter Section -->
      <section class="newsletter-section">
        <div class="section-container">
          <div class="newsletter-content">
            <h3 class="newsletter-title">Never Miss a Deal</h3>
            <p class="newsletter-description">Subscribe to get notified about upcoming flash sales</p>
            <form class="newsletter-form" @submit.prevent>
              <input
                type="email"
                placeholder="Enter your email"
                class="newsletter-input"
              />
              <button type="submit" class="newsletter-btn">Subscribe</button>
            </form>
          </div>
        </div>
      </section>
    </main>

    <ConsumerFooter />
  </div>
</template>

<style scoped>
/* CSS Variables */
.flash-sale-page {
  --primary-bg: #FFFFFF;
  --accent-color: #A87BFF;
  --text-primary: #333333;
  --text-secondary: #666666;
  --secondary-bg: #F5F5F5;
  --border-radius: 8px;
  --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
}

/* Base Styles */
.flash-sale-page {
  min-height: 100vh;
  background-color: var(--primary-bg);
}

.main-content {
  padding-top: 64px;
}

.section-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

/* Hero Banner */
.hero-banner {
  position: relative;
  padding: 80px 24px;
  background: linear-gradient(135deg, #A87BFF 0%, #7B4FD9 50%, #9B6BFF 100%);
  overflow: hidden;
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at top right, rgba(255, 255, 255, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at bottom left, rgba(0, 0, 0, 0.1) 0%, transparent 50%);
}

.hero-content {
  position: relative;
  max-width: 1280px;
  margin: 0 auto;
  text-align: center;
  z-index: 1;
}

.hero-badge {
  display: inline-block;
  padding: 8px 20px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  color: #FFFFFF;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
  backdrop-filter: blur(10px);
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  color: #FFFFFF;
  margin: 0 0 12px;
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.2);
}

.hero-subtitle {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 40px;
}

/* Countdown Timer */
.countdown-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.countdown-label {
  font-size: 1rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.countdown-timer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.time-value {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: var(--border-radius);
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--accent-color);
  box-shadow: var(--shadow-lg);
}

.time-unit {
  font-size: 0.75rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.time-separator {
  font-size: 2rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.9);
  margin-top: -20px;
}

/* Hero Decorations */
.hero-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.deco-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.deco-circle-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  right: -100px;
}

.deco-circle-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  left: -50px;
}

.deco-circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  left: 10%;
}

/* Section Styles */
.products-section {
  padding: 60px 0;
  background-color: var(--primary-bg);
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.section-description {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 0;
}

/* Products Grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

/* Product Card */
.product-card {
  background: var(--primary-bg);
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.product-image-wrapper {
  position: relative;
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

.discount-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 4px;
}

.wishlist-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-sm);
}

.wishlist-btn:hover {
  background: #FFFFFF;
  transform: scale(1.1);
}

.wishlist-btn svg {
  width: 18px;
  height: 18px;
  color: var(--text-secondary);
  transition: color 0.2s ease;
}

.wishlist-btn:hover svg {
  color: #e74c3c;
  fill: #e74c3c;
}

/* Product Info */
.product-info {
  padding: 16px;
}

.product-name {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}

.star-icon {
  width: 14px;
  height: 14px;
  color: #FFB800;
}

.rating-value {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.review-count {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

/* Price */
.price-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.discounted-price {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--accent-color);
}

.original-price {
  font-size: 0.875rem;
  color: #999;
  text-decoration: line-through;
}

/* Progress Bar */
.stock-progress {
  margin-bottom: 16px;
}

.progress-bar {
  height: 6px;
  background: #E8E8E8;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 6px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-color), #C49BFF);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.stock-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
}

.sold-text {
  color: var(--accent-color);
  font-weight: 600;
}

.remaining-text {
  color: var(--text-secondary);
}

/* Grab Button */
.grab-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  background: var(--accent-color);
  color: #FFFFFF;
  border: none;
  border-radius: var(--border-radius);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.grab-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

.grab-btn svg {
  width: 18px;
  height: 18px;
}

/* Upcoming Section */
.upcoming-section {
  padding: 60px 0;
  background-color: var(--secondary-bg);
}

.upcoming-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.upcoming-card {
  background: var(--primary-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.upcoming-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.upcoming-image-wrapper {
  position: relative;
  aspect-ratio: 16/9;
  overflow: hidden;
}

.upcoming-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upcoming-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6) 0%, transparent 50%);
  display: flex;
  align-items: flex-end;
  padding: 16px;
}

.upcoming-discount {
  padding: 6px 12px;
  background: var(--accent-color);
  color: #FFFFFF;
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 4px;
}

.upcoming-info {
  padding: 16px;
}

.upcoming-category {
  display: inline-block;
  padding: 4px 10px;
  background: rgba(168, 123, 255, 0.1);
  color: var(--accent-color);
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 4px;
  margin-bottom: 8px;
}

.upcoming-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 12px;
}

.upcoming-time {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 12px;
}

.upcoming-time svg {
  width: 16px;
  height: 16px;
}

.remind-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  background: transparent;
  color: var(--accent-color);
  border: 1.5px solid var(--accent-color);
  border-radius: var(--border-radius);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.remind-btn:hover {
  background: var(--accent-color);
  color: #FFFFFF;
}

.remind-btn svg {
  width: 16px;
  height: 16px;
}

/* Newsletter Section */
.newsletter-section {
  padding: 60px 0;
  background: linear-gradient(135deg, #F8F4FF 0%, #FFF5FF 100%);
}

.newsletter-content {
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
}

.newsletter-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.newsletter-description {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 0 0 24px;
}

.newsletter-form {
  display: flex;
  gap: 12px;
}

.newsletter-input {
  flex: 1;
  padding: 14px 20px;
  background: var(--primary-bg);
  border: 1px solid #E0E0E0;
  border-radius: var(--border-radius);
  font-size: 0.9375rem;
  color: var(--text-primary);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.newsletter-input:focus {
  outline: none;
  border-color: var(--accent-color);
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.newsletter-input::placeholder {
  color: #999;
}

.newsletter-btn {
  padding: 14px 28px;
  background: var(--accent-color);
  color: #FFFFFF;
  border: none;
  border-radius: var(--border-radius);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.newsletter-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

/* Responsive Styles */
@media (max-width: 1200px) {
  .products-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 992px) {
  .hero-title {
    font-size: 2.5rem;
  }

  .time-value {
    min-width: 60px;
    height: 60px;
    font-size: 1.75rem;
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .upcoming-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .hero-banner {
    padding: 60px 16px;
  }

  .hero-title {
    font-size: 2rem;
  }

  .hero-subtitle {
    font-size: 1rem;
  }

  .time-value {
    min-width: 50px;
    height: 50px;
    font-size: 1.5rem;
  }

  .time-separator {
    font-size: 1.5rem;
    margin-top: -16px;
  }

  .section-container {
    padding: 0 16px;
  }

  .products-section,
  .upcoming-section,
  .newsletter-section {
    padding: 40px 0;
  }

  .section-title {
    font-size: 1.5rem;
  }

  .upcoming-grid {
    grid-template-columns: 1fr;
  }

  .newsletter-form {
    flex-direction: column;
  }

  .newsletter-btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .products-grid {
    grid-template-columns: 1fr;
  }

  .countdown-timer {
    gap: 4px;
  }

  .time-value {
    min-width: 45px;
    height: 45px;
    font-size: 1.25rem;
  }

  .time-unit {
    font-size: 0.625rem;
  }
}
</style>
