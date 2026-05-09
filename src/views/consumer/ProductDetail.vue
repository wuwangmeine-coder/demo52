<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useMessage } from 'naive-ui'
import ProductModelViewer from '@/components/product/ProductModelViewer.vue'
import CouponClaimModal from '@/components/product/CouponClaimModal.vue'
import FeedbackRating from '@/components/common/FeedbackRating.vue'
import api from '@/api'

const store = useStore()
const route = useRoute()
const router = useRouter()
const message = useMessage()

const FINISH_PALETTE = ['#ffffff', '#2c2c2c', '#d4cbb8', '#c9c1f7']
const selectedImage = ref(0)
const selectedFinish = ref('')
const quantity = ref(1)
const visibleReviews = ref(3)
const reviewImageUrls = ref([])
const reviewImagePreviews = ref([])
const isUploadingImage = ref(false)
const isSubmittingReview = ref(false)
const showModelViewer = ref(false)
const selectedModelIndex = ref(0)
const selectedSkuIndex = ref(0)

const showCouponModal = ref(false)
const availableCoupons = ref([])
const couponLoading = ref(false)
const pendingAction = ref(null)

const product = computed(() => store.state.product.currentProduct)

// Wishlist toggle
const isWishlisted = computed(() => store.getters['favorites/isFavorite'](product.value?.id))

const toggleWishlist = async () => {
  if (!product.value) return
  const result = await store.dispatch('favorites/toggleFavorite', product.value)
  if (result.success) {
    // Show a small toast/alert
  }
}
const loading = computed(() => store.state.product.loading)
const primarySku = computed(() => product.value?.skus?.[0] || null)
const selectedSku = computed(() => {
  const skus = product.value?.skus || []
  if (selectedSkuIndex.value < skus.length) {
    return skus[selectedSkuIndex.value]
  }
  return skus[0] || null
})
const availableSkus = computed(() => product.value?.skus || [])
const hasMultipleSkus = computed(() => availableSkus.value.length > 1)
const displayCategory = computed(() => product.value?.category || 'General')
const displayStoreName = computed(() => product.value?.storeName || 'Epitome')
const merchantAvatar = computed(() => product.value?.merchantAvatar || '')
const merchantName = computed(() => product.value?.merchantName || '')
const stockCount = computed(() => Number(selectedSku.value?.stockQuantity ?? primarySku.value?.stockQuantity ?? product.value?.stock ?? 0))
const maxQuantity = computed(() => {
  if (stockCount.value > 0) {
    return Math.min(stockCount.value, 99)
  }

  return 1
})
const inStock = computed(() => stockCount.value > 0)
const currentPrice = computed(() => Number(selectedSku.value?.price ?? product.value?.price ?? product.value?.basePrice ?? 0))
const formattedPrice = computed(() => formatPrice(currentPrice.value))
const displayName = computed(() => {
  if (hasMultipleSkus.value && selectedSku.value?.name) {
    return selectedSku.value.name
  }
  return product.value?.name || ''
})
const currentDescription = computed(() => {
  return selectedSku.value?.description || product.value?.description || ''
})
const descriptionParagraphs = computed(() => buildParagraphs(currentDescription.value))
const galleryItems = computed(() => {
  const items = []
  const seen = new Set()

  const appendItem = (item) => {
    const url = String(item?.url || '').trim()
    if (!url || seen.has(url)) {
      return
    }

    seen.add(url)
    items.push({
      type: 'image',
      label: '',
      skuIndex: null,
      ...item,
      url
    })
  }

  availableSkus.value.forEach((sku, index) => {
    appendItem({
      url: sku?.imageUrl,
      type: 'variant',
      label: sku?.name || `Option ${index + 1}`,
      skuIndex: index
    })
  })

  if (Array.isArray(product.value?.images)) {
    product.value.images.forEach((img, index) => {
      appendItem({
        url: img,
        type: 'detail',
        label: `Detail ${index + 1}`
      })
    })
  }

  if (!items.length) {
    appendItem({
      url: product.value?.thumbnail,
      type: 'cover',
      label: 'Cover'
    })
  }

  return items
})
const availableModels = computed(() => {
  const models = []
  
  if (selectedSku.value?.modelUrl) {
    models.push({ url: selectedSku.value.modelUrl, name: selectedSku.value.name || '3D Model' })
  }
  
  if (product.value?.modelUrl) {
    const exists = models.some(m => m.url === product.value.modelUrl)
    if (!exists) models.push({ url: product.value.modelUrl, name: '3D Model' })
  }
  
  if (Array.isArray(product.value?.models)) {
    product.value.models.forEach(model => {
      if (model?.url && !models.some(m => m.url === model.url)) models.push(model)
    })
  }
  
  return models
})
const activeModel = computed(() => {
  if (!availableModels.value.length) {
    return null
  }

  return availableModels.value[selectedModelIndex.value] || availableModels.value[0]
})

const finishOptions = computed(() => {
  const labels = product.value?.tags?.length
    ? product.value.tags.slice(0, 4)
    : ['Matte White', 'Carbon Black', 'Sand']

  return labels.map((label, index) => ({
    label,
    color: FINISH_PALETTE[index % FINISH_PALETTE.length]
  }))
})

const selectedFinishLabel = computed(() => {
  const currentOption = finishOptions.value.find(option => option.label === selectedFinish.value)
  return currentOption?.label || ''
})

// Reviews from store
const storeReviews = computed(() => store.getters['reviews/productReviews'])

const displayReviews = computed(() => {
  return store.getters['reviews/productReviews'] || []
})

const averageRating = computed(() => {
  return store.getters['reviews/averageRating'] || product.value?.rating || 0
})

const ratingBreakdown = computed(() => {
  return store.getters['reviews/ratingBreakdown'] || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
})

const visibleReviewItems = computed(() => displayReviews.value.slice(0, visibleReviews.value))
const canLoadMoreReviews = computed(() => visibleReviews.value < displayReviews.value.length)

const showReviewForm = ref(false)
const newReview = ref({
  rating: 5,
  title: '',
  content: '',
  imageUrls: []
})

const submitReview = async () => {
  const currentUser = store.getters['auth/currentUser']
  if (!currentUser) {
    message.warning('Please log in to submit a review')
    router.push('/login')
    return
  }

  if (!newReview.value.rating) {
    message.warning('Please select a rating')
    return
  }
  if (!newReview.value.title?.trim()) {
    message.warning('Please enter a review title')
    return
  }
  if (!newReview.value.content?.trim()) {
    message.warning('Please enter review content')
    return
  }

  isSubmittingReview.value = true
  try {
    const result = await store.dispatch('reviews/submitReview', {
      productId: product.value.id,
      rating: newReview.value.rating,
      title: newReview.value.title.trim(),
      content: newReview.value.content.trim(),
      imageUrls: reviewImageUrls.value
    })
    if (result.success) {
      showReviewForm.value = false
      newReview.value = { rating: 5, title: '', content: '', imageUrls: [] }
      reviewImageUrls.value = []
      reviewImagePreviews.value = []
      message.success('Review submitted successfully!')
      await store.dispatch('reviews/fetchProductReviews', product.value.id)
    } else {
      message.error(result.message || 'Failed to submit review')
    }
  } finally {
    isSubmittingReview.value = false
  }
}

const loadProduct = async () => {
  const productId = Number(route.params.id)

  if (!productId) {
    return
  }

  await store.dispatch('product/fetchProduct', productId)
  store.dispatch('reviews/fetchProductReviews', productId)
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(price || 0))
}

const buildParagraphs = (value) => {
  const text = String(value || '').trim()

  if (!text) {
    return ['A refined product page will display the merchant description here once detailed copy is added.']
  }

  return text
    .split(/\n+/)
    .map(item => item.trim())
    .filter(Boolean)
}

const getInitials = (name) => {
  return String(name || 'AN')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(item => item[0]?.toUpperCase() || '')
    .join('')
}

const formatReviewDate = (value) => {
  if (!value) {
    return 'Recent review'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(date)
}

const selectImage = (index) => {
  const targetItem = galleryItems.value[index]
  if (!targetItem) {
    return
  }

  selectedImage.value = index

  if (targetItem.skuIndex != null) {
    selectedSkuIndex.value = targetItem.skuIndex
    selectedModelIndex.value = 0
    return
  }

  if (availableModels.value[index]) {
    selectedModelIndex.value = index
  }
}

const findGalleryIndexForSku = (skuIndex) => {
  if (skuIndex == null || skuIndex < 0) {
    return 0
  }

  const galleryIndex = galleryItems.value.findIndex(item => item.skuIndex === skuIndex)
  return galleryIndex >= 0 ? galleryIndex : 0
}

const selectVariant = (index) => {
  selectedSkuIndex.value = index
  selectedImage.value = findGalleryIndexForSku(index)
  selectedModelIndex.value = 0
}

const adjustQuantity = (delta) => {
  quantity.value = Math.min(maxQuantity.value, Math.max(1, quantity.value + delta))
}

const normalizeQuantity = () => {
  if (!Number.isFinite(quantity.value)) {
    quantity.value = 1
    return
  }

  quantity.value = Math.min(maxQuantity.value, Math.max(1, Math.round(quantity.value)))
}

const fetchAvailableCoupons = async () => {
  if (!product.value?.id) return
  couponLoading.value = true
  try {
    const res = await api.get(`/consumer/coupons/product/${product.value.id}`)
    if (res.success && Array.isArray(res.data)) {
      availableCoupons.value = res.data
    } else {
      availableCoupons.value = []
    }
  } catch (e) {
    availableCoupons.value = []
  } finally {
    couponLoading.value = false
  }
}

const doAddToCart = async () => {
  if (!product.value) return false

  if (!inStock.value) {
    message.warning('This product is currently out of stock')
    return false
  }

  const targetSku = selectedSku.value || primarySku.value

  if (!targetSku?.id) {
    message.error('This product is missing SKU information and cannot be added to cart yet')
    return false
  }

  const result = await store.dispatch('cart/addToCart', {
    skuId: targetSku.id,
    quantity: quantity.value
  })

  if (result.success) {
    message.success('Added to bag')
    return true
  } else {
    message.error(result.message || 'Failed to add this product to cart')
    return false
  }
}

const handleAddToCart = async () => {
  pendingAction.value = 'add'
  await fetchAvailableCoupons()
  if (availableCoupons.value.length > 0) {
    showCouponModal.value = true
  } else {
    await doAddToCart()
  }
}

const handleBuyNow = async () => {
  pendingAction.value = 'buy'
  await fetchAvailableCoupons()
  if (availableCoupons.value.length > 0) {
    showCouponModal.value = true
  } else {
    const result = await doAddToCart()
    if (result) {
      const user = store.state.auth.user
      const username = user?.username || user?.nickname || 'user'
      router.push(user ? `/${username}/cart` : '/login')
    }
  }
}

const onCouponUse = async (coupon) => {
  try {
    const claimRes = await api.post('/consumer/coupons/claim', { couponId: coupon.couponId })
    if (claimRes.success) {
      message.success(`Coupon "${coupon.code}" claimed! It's saved in My Assets.`)
    }
  } catch (e) {
    message.info('Could not claim coupon, but you can still proceed.')
  }

  showCouponModal.value = false

  const result = await doAddToCart()

  if (result && pendingAction.value === 'buy') {
    const user = store.state.auth.user
    const username = user?.username || user?.nickname || 'user'
    router.push(user ? `/${username}/cart` : '/login')
  }

  pendingAction.value = null
}

const onCouponSkip = async () => {
  showCouponModal.value = false

  const result = await doAddToCart()

  if (result && pendingAction.value === 'buy') {
    const user = store.state.auth.user
    const username = user?.username || user?.nickname || 'user'
    router.push(user ? `/${username}/cart` : '/login')
  }

  pendingAction.value = null
}

const showReviewComposer = () => {
  const currentUser = store.getters['auth/currentUser']
  if (!currentUser) {
    message.warning('Please log in to write a review')
    router.push('/login')
    return
  }
  showReviewForm.value = !showReviewForm.value
}

const handleReviewImageUpload = async (event) => {
  const files = event.target.files
  if (!files || files.length === 0) return

  const remaining = 3 - reviewImageUrls.value.length
  if (remaining <= 0) {
    message.warning('Maximum 3 images allowed')
    return
  }

  const filesToUpload = Array.from(files).slice(0, remaining)

  isUploadingImage.value = true
  try {
    for (const file of filesToUpload) {
      if (file.size > 5 * 1024 * 1024) {
        message.warning(`Image ${file.name} exceeds 5MB limit`)
        continue
      }
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.postForm('/upload', formData)
      if (res.success && res.data) {
        reviewImageUrls.value.push(res.data)
        reviewImagePreviews.value.push(URL.createObjectURL(file))
      }
    }
  } catch (error) {
    message.error('Failed to upload image')
  } finally {
    isUploadingImage.value = false
    event.target.value = ''
  }
}

const removeReviewImage = (index) => {
  reviewImageUrls.value.splice(index, 1)
  reviewImagePreviews.value.splice(index, 1)
}

const toggleReviewLike = async (review) => {
  const currentUser = store.getters['auth/currentUser']
  if (!currentUser) {
    message.warning('Please log in to like reviews')
    router.push('/login')
    return
  }
  await store.dispatch('reviews/toggleLike', review.id)
}

const loadMoreReviews = () => {
  visibleReviews.value += 3
}

const openModelViewer = () => {
  showModelViewer.value = true
}

const closeModelViewer = () => {
  showModelViewer.value = false
}

watch(() => route.params.id, () => {
  loadProduct()
})

watch(product, (nextProduct) => {
  selectedImage.value = 0
  selectedModelIndex.value = 0
  selectedSkuIndex.value = 0
  showModelViewer.value = false
  visibleReviews.value = 3
  reviewImageUrls.value = []
  reviewImagePreviews.value = []
  quantity.value = 1
  selectedFinish.value = finishOptions.value[0]?.label || ''

  if (!nextProduct) {
    return
  }

  if (quantity.value > maxQuantity.value) {
    quantity.value = maxQuantity.value
  }
}, { immediate: true })

watch(displayName, (newName) => {
  if (newName) {
    document.title = `${newName} | Epitome`
  }
}, { immediate: true })

watch(finishOptions, (nextOptions) => {
  if (!nextOptions.some(option => option.label === selectedFinish.value)) {
    selectedFinish.value = nextOptions[0]?.label || ''
  }
}, { immediate: true })

onMounted(() => {
  loadProduct()
})

watch(product, (newProduct) => {
  if (newProduct) {
    console.log('ProductDetail - Loaded product:', newProduct)
    console.log('ProductDetail - SKUs:', newProduct?.skus)
    console.log('ProductDetail - Selected SKU:', selectedSku.value)
    console.log('ProductDetail - Gallery Items:', galleryItems.value)
    console.log('ProductDetail - Available Models:', availableModels.value)
  }
}, { immediate: true })
</script>

<template>
  <section class="product-detail-shell">
    <div v-if="loading" class="state-panel">
      <div class="loading-spinner"></div>
      <p>Loading product details...</p>
    </div>

    <div v-else-if="!product" class="state-panel">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="state-icon">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <h2>Product not found</h2>
      <p>The product may have been removed or is no longer available.</p>
      <router-link to="/products" class="state-link">Back to products</router-link>
    </div>

    <template v-else>
      <div class="hero-section">
        <div class="gallery-panel">
          <div v-if="galleryItems.length" class="gallery-layout">
            <div class="thumbnail-column">
              <button
                v-for="(item, index) in galleryItems.slice(0, 4)"
                :key="`${item.url}-${index}`"
                type="button"
                class="thumbnail-button"
                :class="{ active: selectedImage === index }"
                @click="selectImage(index)"
              >
                <img :src="item.url" :alt="`${displayName} thumbnail ${index + 1}`" class="thumbnail-image" />
              </button>
            </div>

            <button
              type="button"
              class="main-image-frame image-action"
              :class="{ clickable: availableModels.length > 0 }"
              @click="availableModels.length > 0 ? openModelViewer() : null"
            >
              <img :src="galleryItems[selectedImage]?.url || galleryItems[0]?.url" :alt="displayName" class="main-image" />
              <span v-if="availableModels.length > 0" class="model-preview-pill">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M12 2 4 6.5v11L12 22l8-4.5v-11L12 2z" />
                  <path d="M12 22v-9.5" />
                  <path d="M20 6.5 12 11 4 6.5" />
                </svg>
                <span>View 3D Model</span>
              </span>
            </button>
          </div>

          <div v-else class="main-image-frame placeholder-frame">
            <div class="placeholder-copy">
              <span class="placeholder-label">{{ displayCategory }}</span>
              <h2>{{ displayName }}</h2>
            </div>
          </div>
        </div>

        <div class="detail-panel">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <router-link to="/products">Home</router-link>
            <span>/</span>
            <span>{{ displayCategory }}</span>
            <span>/</span>
            <strong>{{ displayName }}</strong>
          </nav>

          <div class="store-kicker">
            <img v-if="merchantAvatar" :src="merchantAvatar" :alt="merchantName || displayStoreName" class="merchant-avatar" />
            <div class="store-info">
              <span>By {{ merchantName || displayStoreName }}</span>
            </div>
          </div>

          <header class="title-block">
            <h1>{{ displayName }}</h1>
            <div class="price-row">
              <span class="price">{{ formattedPrice }}</span>
            </div>
          </header>

          <div class="description-block">
            <p v-for="paragraph in descriptionParagraphs" :key="paragraph">
              {{ paragraph }}
            </p>
          </div>



          <div class="quantity-section">
            <span class="section-label">Quantity</span>
            <div class="quantity-row">
              <div class="quantity-control">
                <button type="button" class="quantity-button" :disabled="quantity <= 1" @click="adjustQuantity(-1)">-</button>
                <input v-model.number="quantity" type="number" min="1" :max="maxQuantity" class="quantity-input" @change="normalizeQuantity" />
                <button type="button" class="quantity-button" :disabled="quantity >= maxQuantity" @click="adjustQuantity(1)">+</button>
              </div>
              <span class="stock-copy" :class="{ empty: !inStock }">
                {{ inStock ? `${stockCount} in stock` : 'Out of stock' }}
              </span>
            </div>
          </div>

          <button type="button" class="primary-action" :disabled="!inStock" @click="handleAddToCart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M6 6h15l-1.5 8.5H8.5L6 3H3" />
              <circle cx="9.5" cy="19" r="1.4" />
              <circle cx="18" cy="19" r="1.4" />
            </svg>
            <span>Add to Bag</span>
          </button>

          <button type="button" class="secondary-action" :disabled="!inStock" @click="handleBuyNow">
            Buy Now
          </button>

          <div class="support-points">
            <div class="support-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M3 7h11v8H3z" />
                <path d="M14 10h3l4 4v1h-7z" />
                <circle cx="7" cy="18" r="2" />
                <circle cx="18" cy="18" r="2" />
              </svg>
              <span>Free shipping on orders over $150</span>
            </div>
            <div class="support-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 21c4.5-2.5 7-5.7 7-9.7V5.9L12 3 5 5.9v5.4c0 4 2.5 7.2 7 9.7z" />
              </svg>
              <span>Secure checkout guaranteed</span>
            </div>
            <div class="support-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M20 7v6h-6" />
                <path d="M20 13a8 8 0 1 1-2.3-5.7L20 10" />
              </svg>
              <span>30-day return policy</span>
            </div>
          </div>
        </div>
      </div>

      <section class="reviews-section">
        <div class="reviews-title-wrap">
          <h2>Customer Reviews</h2>
        </div>

        <div class="reviews-layout">
          <aside class="review-summary-card">
            <div class="summary-score">{{ averageRating }}</div>
            <FeedbackRating :model-value="Math.round(Number(averageRating))" :readonly="true" size="medium" />
            <div class="summary-caption">Based on {{ displayReviews.length }} reviews</div>

            <div class="rating-bars">
              <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="rating-bar-row">
                <span>{{ star }} stars</span>
                <div class="rating-bar-track">
                  <div class="rating-bar-fill" :style="{ width: `${displayReviews.length ? (ratingBreakdown[star] / displayReviews.length) * 100 : 0}%` }"></div>
                </div>
                <strong>{{ ratingBreakdown[star] || 0 }}</strong>
              </div>
            </div>

            <button type="button" class="outline-action" @click="showReviewComposer">
              {{ showReviewForm ? 'Cancel' : 'Write a Review' }}
            </button>

            <div v-if="showReviewForm" class="review-form">
              <h3>Write your review</h3>
              <div class="form-group">
                <label>Rating</label>
                <FeedbackRating v-model="newReview.rating" size="medium" />
              </div>
              <div class="form-group">
                <label>Title</label>
                <input v-model="newReview.title" type="text" placeholder="Summary of your experience" />
              </div>
              <div class="form-group">
                <label>Review</label>
                <textarea v-model="newReview.content" rows="4" placeholder="Tell others about your experience"></textarea>
              </div>
              <div class="form-group">
                <label>Images (max 3)</label>
                <div class="review-upload-area">
                  <div v-for="(preview, index) in reviewImagePreviews" :key="index" class="review-image-preview">
                    <img :src="preview" alt="Preview" />
                    <button type="button" class="remove-image-btn" @click="removeReviewImage(index)">&times;</button>
                  </div>
                  <label v-if="reviewImageUrls.length < 3" class="review-upload-btn">
                    <input type="file" accept="image/*" multiple style="display: none" @change="handleReviewImageUpload" />
                    <span v-if="isUploadingImage">Uploading...</span>
                    <span v-else>+</span>
                  </label>
                </div>
              </div>
              <button class="submit-review-btn primary-action" style="margin-top: 16px;" :disabled="isSubmittingReview" @click="submitReview">
                {{ isSubmittingReview ? 'Submitting...' : 'Submit Review' }}
              </button>
            </div>
          </aside>

          <div class="review-feed">
            <div class="review-feed-header">
              <h3>Recent Reviews</h3>
              <span>Most Recent</span>
            </div>

            <article v-for="review in visibleReviewItems" :key="review.id" class="review-item">
              <div class="review-item-top">
                <div class="review-author">
                  <img v-if="review.userAvatar" :src="review.userAvatar" :alt="review.userName" class="review-avatar" />
                  <div v-else class="review-avatar fallback-avatar">{{ review.userInitials || getInitials(review.userName) }}</div>
                  <div>
                    <div class="review-author-name">{{ review.userName }}</div>
                    <div class="review-author-meta">{{ formatReviewDate(review.createdAt) }}</div>
                  </div>
                </div>

                <FeedbackRating :model-value="review.rating" :readonly="true" size="small" />
              </div>

              <h4>{{ review.title }}</h4>
              <p>{{ review.content }}</p>

              <div v-if="review.images?.length" class="review-image-row">
                <img v-for="(image, index) in review.images" :key="`${review.id}-image-${index}`" :src="image" :alt="`${review.userName} review image ${index + 1}`" />
              </div>

              <div class="review-like-row">
                <button type="button" class="like-button" :class="{ liked: review.likedByCurrentUser }" @click="toggleReviewLike(review)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <span>{{ review.likeCount || 0 }}</span>
                </button>
              </div>
            </article>

            <button v-if="canLoadMoreReviews" type="button" class="load-more-button" @click="loadMoreReviews">
              Load More Reviews
            </button>
          </div>
        </div>
      </section>
    </template>

    <ProductModelViewer
      :show="showModelViewer"
      :model="activeModel"
      :product-name="product?.name || ''"
      @close="closeModelViewer"
    />

    <CouponClaimModal
      :show="showCouponModal"
      :coupons="availableCoupons"
      :loading="couponLoading"
      @use-coupon="onCouponUse"
      @skip="onCouponSkip"
    />
  </section>
</template>

<style scoped>
.product-detail-shell {
  max-width: 1280px;
  margin: 0 auto;
  padding: 40px 24px 96px;
  color: #131b2e;
}

.state-panel {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  color: #505f76;
}

.loading-spinner {
  width: 46px;
  height: 46px;
  border: 3px solid rgba(168, 123, 255, 0.16);
  border-top-color: #a87bff;
  border-radius: 999px;
  animation: spin 0.8s linear infinite;
}

.state-icon {
  width: 56px;
  height: 56px;
  color: #a87bff;
}

.state-panel h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  color: #131b2e;
}

.state-panel p {
  margin: 0;
  max-width: 440px;
}

.state-link {
  color: #7042c4;
  text-decoration: none;
  font-weight: 600;
}

.hero-section {
  display: grid;
  grid-template-columns: minmax(0, 679px) minmax(340px, 1fr);
  gap: 96px;
  align-items: start;
}

.gallery-panel {
  min-width: 0;
}

.gallery-layout {
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  gap: 24px;
}

.thumbnail-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.thumbnail-button {
  height: 96px;
  padding: 0;
  border-radius: 8px;
  border: 1px solid rgba(204, 195, 213, 0.9);
  background: #fff;
  overflow: hidden;
  cursor: pointer;
  opacity: 0.75;
  transition: border-color 0.2s ease, opacity 0.2s ease, transform 0.2s ease;
}

.thumbnail-button.active {
  border: 2px solid #a87bff;
  opacity: 1;
}

.thumbnail-button:hover {
  opacity: 1;
  transform: translateY(-1px);
}

.thumbnail-image,
.main-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.25s ease;
}

.main-image-frame {
  min-height: 728px;
  border-radius: 12px;
  border: 1px solid rgba(204, 195, 213, 0.3);
  background: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.image-action {
  position: relative;
  width: 100%;
  padding: 0;
}

.image-action.clickable {
  cursor: pointer;
}

.image-action.clickable:hover .main-image {
  transform: scale(1.02);
}

.model-preview-pill {
  position: absolute;
  right: 20px;
  bottom: 20px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(19, 27, 46, 0.72);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  backdrop-filter: blur(6px);
}

.model-preview-pill svg {
  width: 16px;
  height: 16px;
}

.placeholder-frame {
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 50% 35%, rgba(168, 123, 255, 0.18), transparent 28%),
    linear-gradient(180deg, #fdfcff 0%, #f0ebf9 100%);
}

.placeholder-copy {
  text-align: center;
  padding: 32px;
}

.placeholder-copy h2 {
  margin: 12px 0 0;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.03em;
}

.placeholder-label {
  display: inline-flex;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(168, 123, 255, 0.12);
  color: #7042c4;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.detail-panel {
  padding: 48px 0;
}

.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding-bottom: 24px;
  font-size: 12px;
  color: #505f76;
}

.breadcrumbs a {
  color: inherit;
  text-decoration: none;
}

.breadcrumbs strong {
  color: #131b2e;
  font-weight: 500;
}

.store-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  color: #7042c4;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.merchant-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
}

.store-info {
  display: flex;
  align-items: center;
}

.title-block h1 {
  margin: 0 0 8px;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.03em;
  font-weight: 600;
}

.price-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding-bottom: 24px;
}

.price {
  font-size: 30px;
  line-height: 1.2;
  font-weight: 600;
}

.review-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #505f76;
  font-size: 12px;
}

.description-block {
  padding-bottom: 32px;
}

.description-block p {
  margin: 0 0 12px;
  color: #505f76;
  line-height: 1.7;
  font-size: 16px;
}

.section-label-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.section-label {
  color: #131b2e;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.section-value {
  color: #505f76;
  font-size: 14px;
}

.finish-section {
  padding-bottom: 32px;
}

.variant-section {
  padding-bottom: 32px;
}

.variant-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 12px;
}

.variant-card-consumer {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 2px solid #e8ecf4;
  border-radius: 16px;
  background: white;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.variant-card-consumer:hover:not(:disabled) {
  border-color: #A87BFF;
  box-shadow: 0 8px 24px rgba(168, 123, 255, 0.15);
  transform: translateY(-4px);
}

.variant-card-consumer.active {
  border-color: #A87BFF;
  background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
  box-shadow: 0 8px 32px rgba(168, 123, 255, 0.25);
  transform: translateY(-4px);
}

.variant-card-consumer.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  border-color: #e0e0e0;
  background: #fafafa;
}

.variant-image-container {
  width: 100%;
  height: 160px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  background: linear-gradient(135deg, #f0ebff 0%, #ffffff 100%);
}

.variant-image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.variant-card-consumer:hover:not(:disabled) .variant-image-container img,
.variant-card-consumer.active .variant-image-container img {
  transform: scale(1.05);
}

.model-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 6px 10px;
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: white;
  font-size: 11px;
  font-weight: 800;
  border-radius: 20px;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
  z-index: 2;
}

.variant-placeholder {
  width: 100%;
  height: 160px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f8f9ff 0%, #ede7ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px dashed #c4b5fd;
}

.placeholder-icon {
  font-size: 48px;
  opacity: 0.6;
}

.variant-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 4px;
}

.variant-details .variant-name {
  font-size: 16px;
  font-weight: 700;
  color: #131b2e;
  margin: 0;
  line-height: 1.3;
}

.variant-details .variant-price {
  font-size: 18px;
  font-weight: 800;
  color: #A87BFF;
  margin: 0;
  line-height: 1.2;
}

.stock-status {
  font-size: 13px;
  font-weight: 600;
  margin: 0;
  padding: 4px 0;
}

.stock-status.in-stock {
  color: #27ae60;
}

.stock-status.out-of-stock {
  color: #e74c3c;
}

.selected-checkmark {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #27ae60 0%, #229954 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 900;
  box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4);
  z-index: 3;
  animation: popIn 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@keyframes popIn {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

.finish-options {
  display: flex;
  gap: 12px;
}

.finish-swatch {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid #ccc3d5;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.finish-swatch.light {
  box-shadow: inset 0 0 0 1px rgba(204, 195, 213, 0.9);
}

.finish-swatch.active {
  border: 2px solid #a87bff;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.14);
}

.finish-swatch:hover {
  transform: translateY(-1px);
}

.quantity-section {
  padding-bottom: 32px;
}

.model-section {
  padding-bottom: 32px;
}

.model-option-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.model-option {
  border: 1px solid rgba(168, 123, 255, 0.22);
  border-radius: 999px;
  background: rgba(168, 123, 255, 0.06);
  padding: 10px 14px;
  color: #7042c4;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.model-option.active {
  background: #a87bff;
  border-color: #a87bff;
  color: #ffffff;
}

.quantity-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.quantity-control {
  display: inline-flex;
  align-items: center;
  width: 128px;
  height: 48px;
  border: 1px solid #ccc3d5;
  border-radius: 8px;
  background: #fff;
  overflow: hidden;
}

.quantity-button {
  width: 42px;
  height: 46px;
  border: none;
  background: transparent;
  color: #131b2e;
  font-size: 24px;
  cursor: pointer;
}

.quantity-button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.quantity-input {
  flex: 1;
  width: 100%;
  border: none;
  text-align: center;
  font-size: 16px;
  color: #131b2e;
  background: transparent;
  -moz-appearance: textfield;
}

.quantity-input::-webkit-outer-spin-button,
.quantity-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.quantity-input:focus {
  outline: none;
}

.stock-copy {
  color: #505f76;
  font-size: 14px;
}

.stock-copy.empty {
  color: #d44b64;
}

.primary-action,
.secondary-action,
.outline-action,
.load-more-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.primary-action {
  height: 56px;
  border: none;
  background: #a87bff;
  color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.primary-action svg {
  width: 18px;
  height: 18px;
}

.secondary-action {
  margin-top: 12px;
  height: 48px;
  border: 1px solid rgba(168, 123, 255, 0.24);
  background: rgba(168, 123, 255, 0.08);
  color: #7042c4;
}

.outline-action {
  height: 48px;
  border: 2px solid #a87bff;
  background: #fff;
  color: #a87bff;
}

.load-more-button {
  margin-top: 16px;
  min-height: 48px;
  border: none;
  background: transparent;
  color: #7042c4;
}

.primary-action:hover:not(:disabled),
.secondary-action:hover:not(:disabled),
.outline-action:hover,
.load-more-button:hover {
  transform: translateY(-1px);
}

.primary-action:disabled,
.secondary-action:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
}

.support-points {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.support-item {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #505f76;
  font-size: 14px;
}

.support-item svg {
  width: 20px;
  height: 20px;
  color: #7042c4;
  flex-shrink: 0;
}

.reviews-section {
  margin-top: 72px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
  padding-top: 62px;
}

.reviews-title-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
}

.reviews-title-wrap h2 {
  margin: 0;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.03em;
  font-weight: 600;
}

.reviews-layout {
  display: grid;
  grid-template-columns: 290px minmax(0, 1fr);
  gap: 48px;
  align-items: start;
}

.review-summary-card {
  position: sticky;
  top: 104px;
}

.review-summary-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-score {
  font-size: 56px;
  line-height: 1;
  font-weight: 700;
  text-align: center;
}

.summary-caption {
  text-align: center;
  color: #505f76;
  font-size: 14px;
}

.stars {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.stars.centered {
  justify-content: center;
  width: 100%;
}

.star {
  width: 15px;
  height: 15px;
  fill: #d7ccef;
}

.star.small {
  width: 13px;
  height: 13px;
}

.star.filled {
  fill: #a87bff;
}

.rating-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rating-bar-row {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 12px;
  color: #505f76;
  font-size: 14px;
}

.rating-bar-track {
  height: 8px;
  border-radius: 999px;
  background: #dae2fd;
  overflow: hidden;
}

.rating-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: #a87bff;
}

.review-feed-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
}

.review-feed-header h3 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.review-feed-header span {
  color: #505f76;
  font-size: 14px;
}

.review-feed {
  min-width: 0;
}

.review-item {
  padding: 32px 0;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
}

.review-item-top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.review-author {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.review-avatar {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  object-fit: cover;
  flex-shrink: 0;
  background: #dae2fd;
}

.fallback-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #7042c4;
  font-weight: 700;
}

.review-author-name {
  color: #131b2e;
  font-size: 16px;
  font-weight: 500;
}

.review-author-meta {
  color: #505f76;
  font-size: 14px;
}

.review-item h4 {
  margin: 0 0 8px;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 600;
}

.review-item p {
  margin: 0;
  color: #505f76;
  font-size: 16px;
  line-height: 1.7;
}

.review-image-row {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.review-image-row img {
  width: 80px;
  height: 80px;
  border-radius: 6px;
  object-fit: cover;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1180px) {
  .hero-section {
    gap: 48px;
    grid-template-columns: minmax(0, 1fr);
  }

  .detail-panel {
    padding-top: 0;
  }

  .main-image-frame {
    min-height: 560px;
  }

  .reviews-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .review-summary-card {
    position: static;
    max-width: 420px;
  }
}

@media (max-width: 768px) {
  .product-detail-shell {
    padding: 24px 16px 72px;
  }

  .gallery-layout {
    grid-template-columns: 1fr;
  }

  .thumbnail-column {
    order: 2;
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .thumbnail-button {
    width: 76px;
    min-width: 76px;
  }

  .main-image-frame {
    min-height: 420px;
  }

  .title-block h1,
  .reviews-title-wrap h2 {
    font-size: 30px;
  }

  .price {
    font-size: 26px;
  }

  .reviews-section {
    margin-top: 56px;
    padding-top: 48px;
  }

  .review-item-top,
  .review-feed-header {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .main-image-frame {
    min-height: 320px;
  }

  .quantity-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .rating-bar-row {
    grid-template-columns: 48px minmax(0, 1fr) 20px;
    gap: 8px;
    font-size: 13px;
  }
}

.review-form {
  padding: 20px 0;
}

.review-form h3 {
  margin: 0 0 16px;
  font-size: 18px;
  font-weight: 600;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #131b2e;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ccc3d5;
  border-radius: 8px;
  font-size: 14px;
  color: #131b2e;
  background: #fff;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #a87bff;
}

.review-upload-area {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.review-image-preview {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #ccc3d5;
}

.review-image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-image-btn:hover {
  background: rgba(0, 0, 0, 0.7);
}

.review-upload-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  border: 2px dashed #ccc3d5;
  border-radius: 8px;
  cursor: pointer;
  font-size: 24px;
  color: #a87bff;
  transition: border-color 0.2s;
}

.review-upload-btn:hover {
  border-color: #a87bff;
}

.review-like-row {
  margin-top: 12px;
}

.like-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 1px solid #e8ecf4;
  border-radius: 20px;
  background: transparent;
  color: #505f76;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.like-button:hover {
  border-color: #a87bff;
  color: #a87bff;
}

.like-button.liked {
  border-color: #a87bff;
  background: rgba(168, 123, 255, 0.08);
  color: #a87bff;
}

.like-button.liked svg {
  fill: #a87bff;
  stroke: #a87bff;
}
</style>
