<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { parseMediaList } from '@/utils/productMedia'
import BaseButton from './BaseButton.vue'
import BaseCard from './BaseCard.vue'

const props = defineProps({
  product: {
    type: Object,
    required: true,
    default: () => ({
      id: null,
      name: '',
      price: 0,
      image: '',
      thumbnail: '',
      description: ''
    })
  }
})

const emit = defineEmits(['add-to-cart'])
const router = useRouter()

const formattedPrice = computed(() => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(props.product.price)
})

const productImage = computed(() => {
  const images = parseMediaList(props.product.images)

  if (props.product.thumbnail) return props.product.thumbnail
  if (props.product.image) return props.product.image
  if (images.length > 0) return images[0]
  if (props.product.imageUrl) return props.product.imageUrl
  return null
})

const handleAddToCart = (event) => {
  if (event) {
    event.stopPropagation()
  }
  emit('add-to-cart', props.product)
}

const goToDetail = () => {
  if (props.product && props.product.id) {
    router.push(`/products/${props.product.id}`)
  }
}
</script>

<template>
  <BaseCard hoverable class="product-card" @click="goToDetail">
    <div class="product-card__image-container">
      <img
        v-if="productImage"
        :src="productImage"
        :alt="product.name"
        class="product-card__image"
      />
      <div v-else class="product-card__placeholder">
        <svg class="product-card__placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>
    </div>
    
    <div class="product-card__content">
      <h3 class="product-card__name">{{ product.name }}</h3>
      <p v-if="product.description" class="product-card__description">
        {{ product.description }}
      </p>
      <div class="product-card__footer">
        <span class="product-card__price">{{ formattedPrice }}</span>
        <BaseButton
          variant="primary"
          size="sm"
          @click.stop="handleAddToCart"
        >
          Add to Cart
        </BaseButton>
      </div>
    </div>
  </BaseCard>
</template>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 !important;
}

.product-card__image-container {
  position: relative;
  width: 100%;
  padding-top: 100%;
  background-color: #f9fafb;
  overflow: hidden;
}

.product-card__image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-card__image {
  transform: scale(1.05);
}

.product-card__placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
}

.product-card__placeholder-icon {
  width: 3rem;
  height: 3rem;
  color: #9ca3af;
}

.product-card__content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
}

.product-card__name {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-card__description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid #f3f4f6;
}

.product-card__price {
  font-size: 1.125rem;
  font-weight: 700;
  color: #A87BFF;
}
</style>
