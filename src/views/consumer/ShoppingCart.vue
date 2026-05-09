<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

const selectedItems = ref([])
const couponCode = ref('')

const FREE_SHIPPING_THRESHOLD = 50
const BASE_SHIPPING_COST = 5.99

const cartItems = computed(() => store.getters['cart/cartItems'])
const appliedCoupon = computed(() => store.getters['cart/appliedCoupon'])
const couponError = computed(() => store.getters['cart/couponError'])

const totalItems = computed(() => {
  return cartItems.value
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((total, item) => total + item.quantity, 0)
})

const subtotal = computed(() => {
  return cartItems.value
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((total, item) => total + item.price * item.quantity, 0)
})

const discountAmount = computed(() => {
  if (!appliedCoupon.value?.discountAmount) return 0
  return Number(appliedCoupon.value.discountAmount) || 0
})

const shippingCost = computed(() => {
  if (subtotal.value >= FREE_SHIPPING_THRESHOLD) return 0
  return BASE_SHIPPING_COST
})

const total = computed(() => {
  return Math.max(0, subtotal.value + shippingCost.value - discountAmount.value)
})

const allSelected = computed(() => {
  return cartItems.value.length > 0 && selectedItems.value.length === cartItems.value.length
})

const freeShippingThreshold = computed(() => FREE_SHIPPING_THRESHOLD)
const remainingForFreeShipping = computed(() => {
  return Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal.value)
})
const freeShippingProgress = computed(() => {
  return (subtotal.value / FREE_SHIPPING_THRESHOLD) * 100
})

const formatPrice = (price) => {
  return Number(price || 0).toFixed(2)
}

const clearCouponState = () => {
  store.dispatch('cart/clearAppliedCoupon')
}

const toggleSelectAll = () => {
  clearCouponState()
  if (allSelected.value) {
    selectedItems.value = []
  } else {
    selectedItems.value = cartItems.value.map(item => item.id)
  }
}

const toggleItemSelection = (itemId) => {
  clearCouponState()
  const index = selectedItems.value.indexOf(itemId)
  if (index > -1) {
    selectedItems.value.splice(index, 1)
  } else {
    selectedItems.value.push(itemId)
  }
}

const updateQuantity = (productId, quantity) => {
  if (quantity < 1) return
  clearCouponState()
  store.dispatch('cart/updateQuantity', { productId, quantity })
}

const handleQuantityInput = (productId, event) => {
  let quantity = parseInt(event.target.value)
  if (isNaN(quantity) || quantity < 1) quantity = 1
  if (quantity > 99) quantity = 99
  updateQuantity(productId, quantity)
}

const removeItem = (productId) => {
  clearCouponState()
  store.dispatch('cart/removeFromCart', productId)
  selectedItems.value = selectedItems.value.filter(id => id !== productId)
}

const deleteSelected = () => {
  clearCouponState()
  selectedItems.value.forEach(id => {
    store.dispatch('cart/removeFromCart', id)
  })
  selectedItems.value = []
}

const saveForLater = (item) => {
  console.log('Save for later:', item.productName || item.name)
}

const applyCoupon = async () => {
  const code = couponCode.value.toUpperCase().trim()

  if (!code) {
    store.dispatch('cart/setCouponError', 'Please enter a coupon code')
    return
  }

  if (!selectedItems.value.length) {
    store.dispatch('cart/setCouponError', 'Please select at least one cart item')
    return
  }

  const result = await store.dispatch('cart/validateCoupon', {
    code,
    cartItemIds: selectedItems.value
  })

  if (result.success) {
    couponCode.value = ''
  }
}

const removeCoupon = () => {
  clearCouponState()
}

const proceedToCheckout = () => {
  if (!selectedItems.value.length) return
  const query = { items: selectedItems.value.join(',') }
  if (appliedCoupon.value?.code) {
    query.coupon = appliedCoupon.value.code
  }
  router.push({ path: '/checkout', query })
}

onMounted(() => {
  selectedItems.value = cartItems.value.map(item => item.id)
})

watch(
  cartItems,
  (items) => {
    const itemIds = items.map(item => item.id)
    if (!itemIds.length) {
      selectedItems.value = []
      return
    }

    if (!selectedItems.value.length) {
      selectedItems.value = itemIds
      return
    }

    selectedItems.value = selectedItems.value.filter(id => itemIds.includes(id))
  },
  { immediate: true }
)
</script>

<template>
  <div class="shopping-cart-page">
    <h1 class="page-title">Shopping Cart</h1>
    
    <div v-if="cartItems.length === 0" class="empty-cart">
      <div class="empty-cart-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      </div>
      <h2 class="empty-cart-title">Your cart is empty</h2>
      <p class="empty-cart-text">Looks like you haven't added anything to your cart yet.</p>
      <router-link to="/products" class="start-shopping-btn">
        Start Shopping
      </router-link>
    </div>
    
    <div v-else class="cart-content">
      <div class="cart-items-section">
        <div class="bulk-actions">
          <label class="select-all">
            <input 
              type="checkbox" 
              :checked="allSelected" 
              @change="toggleSelectAll"
            />
            <span class="checkmark"></span>
            <span class="select-all-text">Select All ({{ cartItems.length }} items)</span>
          </label>
          <button 
            v-if="selectedItems.length > 0" 
            class="delete-selected-btn"
            @click="deleteSelected"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6" />
            </svg>
            Delete Selected ({{ selectedItems.length }})
          </button>
        </div>
        
        <div class="cart-items-list">
          <div 
            v-for="item in cartItems" 
            :key="item.id" 
            class="cart-item-card"
            :class="{ 'item-selected': selectedItems.includes(item.id) }"
          >
            <label class="item-checkbox">
              <input 
                type="checkbox" 
                :checked="selectedItems.includes(item.id)"
                @change="toggleItemSelection(item.id)"
              />
              <span class="checkmark"></span>
            </label>
            
            <div class="item-image">
              <img :src="item.image || '/placeholder-product.png'" :alt="item.productName || item.name" />
            </div>
            
            <div class="item-details">
              <router-link :to="`/products/${item.productId || item.id}`" class="item-name">
                {{ item.productName || item.name }}
              </router-link>
              
              <div class="item-variant" v-if="item.variant">
                <span v-if="item.variant.color">Color: {{ item.variant.color }}</span>
                <span v-if="item.variant.size">Size: {{ item.variant.size }}</span>
              </div>
              
              <div class="item-price">${{ formatPrice(item.price) }}</div>
            </div>
            
            <div class="item-quantity">
              <button 
                class="qty-btn" 
                :disabled="item.quantity <= 1"
                @click="updateQuantity(item.id, item.quantity - 1)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <input 
                type="number" 
                :value="item.quantity"
                min="1"
                max="99"
                class="qty-input"
                @change="handleQuantityInput(item.id, $event)"
              />
              <button 
                class="qty-btn" 
                :disabled="item.quantity >= 99"
                @click="updateQuantity(item.id, item.quantity + 1)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
            
            <div class="item-subtotal">
              ${{ formatPrice(item.price * item.quantity) }}
            </div>
            
            <div class="item-actions">
              <button class="action-btn save-later-btn" @click="saveForLater(item)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
                <span>Save for Later</span>
              </button>
              <button class="action-btn remove-btn" @click="removeItem(item.id)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="cart-summary-section">
        <div class="cart-summary">
          <h3 class="summary-title">Order Summary</h3>
          
          <div class="price-breakdown">
            <div class="price-row">
              <span>Subtotal ({{ totalItems }} items)</span>
              <span>${{ formatPrice(subtotal) }}</span>
            </div>
            <div class="price-row">
              <span>Shipping</span>
              <span v-if="shippingCost === 0" class="free-shipping">Free Shipping</span>
              <span v-else>${{ formatPrice(shippingCost) }}</span>
            </div>
            <div v-if="appliedCoupon" class="price-row discount">
              <span>
                Discount ({{ appliedCoupon.code }})
                <button class="remove-coupon-btn" @click="removeCoupon">×</button>
              </span>
              <span>-${{ formatPrice(discountAmount) }}</span>
            </div>
            <div class="price-row total">
              <span>Total</span>
              <span class="total-price">${{ formatPrice(total) }}</span>
            </div>
          </div>
          
          <div class="coupon-section">
            <div class="coupon-input-wrapper">
              <input 
                v-model="couponCode"
                type="text" 
                placeholder="Enter coupon code"
                class="coupon-input"
                :disabled="!!appliedCoupon"
              />
              <button 
                class="apply-coupon-btn"
                :disabled="!couponCode || !!appliedCoupon"
                @click="applyCoupon"
              >
                Apply
              </button>
            </div>
            <p v-if="couponError" class="coupon-error">{{ couponError }}</p>
          </div>
          
          <div v-if="freeShippingThreshold > 0" class="promotion-alert">
            <div class="promotion-text">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span v-if="remainingForFreeShipping > 0">
                Buy <strong>${{ formatPrice(remainingForFreeShipping) }}</strong> more to get free shipping!
              </span>
              <span v-else>Congratulations! You've got free shipping!</span>
            </div>
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: `${Math.min(freeShippingProgress, 100)}%` }"
              ></div>
            </div>
          </div>
          
          <button 
            class="checkout-btn"
            :disabled="selectedItems.length === 0"
            @click="proceedToCheckout"
          >
            Proceed to Checkout
          </button>
          
          <router-link to="/products" class="continue-shopping-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Continue Shopping
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shopping-cart-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 24px;
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-cart-icon {
  width: 120px;
  height: 120px;
  margin-bottom: 24px;
  color: #ddd;
}

.empty-cart-icon svg {
  width: 100%;
  height: 100%;
}

.empty-cart-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.empty-cart-text {
  font-size: 1rem;
  color: #666;
  margin-bottom: 24px;
}

.start-shopping-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 32px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.start-shopping-btn:hover {
  background: #9668e8;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
}

.cart-content {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 32px;
  align-items: start;
}

.cart-items-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bulk-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #f5f5f5;
  border-radius: 8px;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  position: relative;
  padding-left: 32px;
}

.select-all input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.checkmark {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  background: #fff;
  border: 2px solid #ddd;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.select-all input:checked ~ .checkmark {
  background: #A87BFF;
  border-color: #A87BFF;
}

.select-all input:checked ~ .checkmark::after {
  content: '';
  position: absolute;
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.select-all-text {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #333;
}

.delete-selected-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #e74c3c;
  background: transparent;
  border: 1px solid #e74c3c;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-selected-btn:hover {
  background: #fef2f2;
}

.delete-selected-btn svg {
  width: 16px;
  height: 16px;
}

.cart-items-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cart-item-card {
  display: grid;
  grid-template-columns: 32px 100px 1fr auto auto auto;
  gap: 16px;
  align-items: center;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
  border: 2px solid transparent;
  transition: all 0.2s ease;
}

.cart-item-card.item-selected {
  border-color: #A87BFF;
  background: #fdfbff;
}

.item-checkbox {
  position: relative;
  cursor: pointer;
}

.item-checkbox input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.item-checkbox .checkmark {
  position: relative;
  top: 0;
  left: 0;
  transform: none;
}

.item-image {
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-name {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  text-decoration: none;
  transition: color 0.2s;
}

.item-name:hover {
  color: #A87BFF;
}

.item-variant {
  display: flex;
  gap: 12px;
  font-size: 0.8125rem;
  color: #666;
}

.item-price {
  font-size: 0.9375rem;
  color: #333;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 0;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.qty-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #666;
  transition: all 0.2s ease;
}

.qty-btn:hover:not(:disabled) {
  background: #f5f5f5;
  color: #A87BFF;
}

.qty-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-btn svg {
  width: 16px;
  height: 16px;
}

.qty-input {
  width: 48px;
  height: 36px;
  text-align: center;
  font-size: 0.9375rem;
  font-weight: 500;
  border: none;
  background: transparent;
  outline: none;
  -moz-appearance: textfield;
}

.qty-input::-webkit-outer-spin-button,
.qty-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.item-subtotal {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
  min-width: 80px;
  text-align: right;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 120px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 0.8125rem;
  font-weight: 500;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn svg {
  width: 14px;
  height: 14px;
}

.save-later-btn {
  color: #666;
}

.save-later-btn:hover {
  background: #f0f0f0;
  color: #A87BFF;
}

.remove-btn {
  color: #999;
}

.remove-btn:hover {
  background: #fef2f2;
  color: #e74c3c;
}

.cart-summary-section {
  position: sticky;
  top: 24px;
}

.cart-summary {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 24px;
}

.summary-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e5e5;
}

.price-breakdown {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9375rem;
  color: #666;
}

.price-row.discount {
  color: #27ae60;
}

.price-row.discount span {
  display: flex;
  align-items: center;
  gap: 8px;
}

.remove-coupon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  font-size: 1rem;
  background: rgba(39, 174, 96, 0.2);
  border: none;
  border-radius: 50%;
  color: #27ae60;
  cursor: pointer;
  transition: all 0.2s ease;
}

.remove-coupon-btn:hover {
  background: #27ae60;
  color: #fff;
}

.price-row.total {
  padding-top: 16px;
  border-top: 1px solid #e5e5e5;
  margin-top: 8px;
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
}

.total-price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #A87BFF;
}

.free-shipping {
  color: #27ae60;
  font-weight: 500;
}

.coupon-section {
  margin-bottom: 20px;
}

.coupon-input-wrapper {
  display: flex;
  gap: 8px;
}

.coupon-input {
  flex: 1;
  padding: 12px 16px;
  font-size: 0.9375rem;
  border: 2px solid #e5e5e5;
  border-radius: 8px;
  background: #fff;
  outline: none;
  transition: border-color 0.2s ease;
}

.coupon-input:focus {
  border-color: #A87BFF;
}

.coupon-input:disabled {
  background: #f9f9f9;
  cursor: not-allowed;
}

.apply-coupon-btn {
  padding: 12px 20px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.apply-coupon-btn:hover:not(:disabled) {
  background: #9668e8;
}

.apply-coupon-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.coupon-error {
  margin-top: 8px;
  font-size: 0.8125rem;
  color: #e74c3c;
}

.promotion-alert {
  padding: 16px;
  background: rgba(168, 123, 255, 0.1);
  border-radius: 8px;
  margin-bottom: 20px;
}

.promotion-text {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.875rem;
  color: #A87BFF;
  margin-bottom: 12px;
}

.promotion-text svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  margin-top: 1px;
}

.promotion-text strong {
  font-weight: 700;
}

.progress-bar {
  height: 6px;
  background: rgba(168, 123, 255, 0.2);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #A87BFF;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.checkout-btn {
  width: 100%;
  padding: 16px 24px;
  font-size: 1.0625rem;
  font-weight: 700;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 16px;
}

.checkout-btn:hover:not(:disabled) {
  background: #9668e8;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
}

.checkout-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.continue-shopping-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #666;
  text-decoration: none;
  transition: color 0.2s;
}

.continue-shopping-link:hover {
  color: #A87BFF;
}

.continue-shopping-link svg {
  width: 16px;
  height: 16px;
}

@media (max-width: 1024px) {
  .cart-content {
    grid-template-columns: 1fr;
  }
  
  .cart-summary-section {
    position: static;
  }
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }
  
  .bulk-actions {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .cart-item-card {
    grid-template-columns: 32px 80px 1fr;
    grid-template-rows: auto auto;
    gap: 12px;
  }
  
  .item-image {
    width: 80px;
    height: 80px;
    grid-row: span 2;
  }
  
  .item-details {
    grid-column: 3;
  }
  
  .item-quantity {
    grid-column: 2 / 4;
    justify-self: start;
  }
  
  .item-subtotal {
    grid-column: 2 / 4;
    text-align: left;
    font-size: 1rem;
  }
  
  .item-actions {
    grid-column: 1 / 4;
    flex-direction: row;
    justify-content: flex-end;
  }
  
  .cart-summary {
    padding: 20px;
  }
  
  .total-price {
    font-size: 1.25rem;
  }
}

@media (max-width: 480px) {
  .cart-item-card {
    grid-template-columns: 24px 70px 1fr;
    padding: 16px;
  }
  
  .item-image {
    width: 70px;
    height: 70px;
  }
  
  .item-name {
    font-size: 0.9375rem;
  }
  
  .item-variant {
    flex-direction: column;
    gap: 2px;
  }
  
  .item-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-btn {
    justify-content: center;
  }
}
</style>
