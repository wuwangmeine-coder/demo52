<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'

const store = useStore()
const route = useRoute()
const router = useRouter()

const currentStep = ref(1)
const steps = [
  { id: 1, title: 'Shipping', icon: 'shipping' },
  { id: 2, title: 'Payment', icon: 'payment' },
  { id: 3, title: 'Review', icon: 'review' }
]

const savedAddresses = ref([
  {
    id: 1,
    name: 'John Doe',
    phone: '+1 234 567 8900',
    country: 'United States',
    province: 'California',
    city: 'Los Angeles',
    address1: '123 Main Street, Apt 4B',
    address2: '',
    postalCode: '90001',
    isDefault: true
  },
  {
    id: 2,
    name: 'Jane Smith',
    phone: '+1 987 654 3210',
    country: 'United States',
    province: 'New York',
    city: 'New York City',
    address1: '456 Broadway, Suite 100',
    address2: 'Floor 5',
    postalCode: '10012',
    isDefault: false
  }
])

const selectedAddressId = ref(1)
const showAddressForm = ref(false)
const editingAddress = ref(null)

const newAddress = ref({
  name: '',
  phone: '',
  country: '',
  province: '',
  city: '',
  address1: '',
  address2: '',
  postalCode: '',
  isDefault: false
})

const countries = ref([
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'China',
  'South Korea',
  'Singapore'
])

const provinces = ref({
  'United States': ['California', 'New York', 'Texas', 'Florida', 'Washington', 'Illinois', 'Pennsylvania', 'Ohio'],
  'Canada': ['Ontario', 'Quebec', 'British Columbia', 'Alberta', 'Manitoba', 'Saskatchewan'],
  'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  'Australia': ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'South Australia'],
  'Germany': ['Bavaria', 'Berlin', 'Hamburg', 'Hesse', 'North Rhine-Westphalia'],
  'France': ['Île-de-France', 'Provence-Alpes-Côte d\'Azur', 'Nouvelle-Aquitaine', 'Occitanie'],
  'Japan': ['Tokyo', 'Osaka', 'Kyoto', 'Hokkaido', 'Okinawa'],
  'China': ['Beijing', 'Shanghai', 'Guangdong', 'Zhejiang', 'Jiangsu'],
  'South Korea': ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon'],
  'Singapore': ['Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region']
})

const paymentMethods = ref([
  { id: 'card', name: 'Credit/Debit Card', icon: 'card', disabled: false },
  { id: 'paypal', name: 'PayPal', icon: 'paypal', disabled: false },
  { id: 'alipay', name: 'Alipay', icon: 'alipay', disabled: false },
  { id: 'wechat', name: 'WeChat Pay', icon: 'wechat', disabled: false }
])

const selectedPayment = ref('card')

const cardInfo = ref({
  number: '',
  expiry: '',
  cvv: '',
  name: '',
  saveCard: false
})

const agreeTerms = ref(false)
const isSubmitting = ref(false)
const itemsExpanded = ref(true)

const cartItems = computed(() => store.getters['cart/cartItems'])
const appliedCoupon = computed(() => store.getters['cart/appliedCoupon'])
const currentUser = computed(() => store.getters['auth/currentUser'])
const currentUsername = computed(() => {
  return currentUser.value?.username || currentUser.value?.nickname || 'user'
})
const selectedItemIds = computed(() => {
  const raw = route.query.items
  if (!raw) {
    return []
  }
  return String(raw)
    .split(',')
    .map(value => Number(value))
    .filter(value => Number.isFinite(value))
})
const activeCartItems = computed(() => {
  if (!selectedItemIds.value.length) {
    return cartItems.value
  }
  return cartItems.value.filter(item => selectedItemIds.value.includes(item.id))
})
const cartTotal = computed(() => {
  return activeCartItems.value.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 0)), 0)
})
const shipping = ref(5.99)
const discount = computed(() => Number(appliedCoupon.value?.discountAmount || 0))

const total = computed(() => {
  return cartTotal.value + shipping.value - discount.value
})

const selectedAddress = computed(() => {
  return savedAddresses.value.find(addr => addr.id === selectedAddressId.value)
})

const availableProvinces = computed(() => {
  return provinces.value[newAddress.value.country] || []
})

const formatCardNumber = (value) => {
  const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
  const matches = v.match(/\d{4,16}/g)
  const match = (matches && matches[0]) || ''
  const parts = []
  for (let i = 0, len = match.length; i < len; i += 4) {
    parts.push(match.substring(i, i + 4))
  }
  return parts.length ? parts.join(' ') : value
}

const formatExpiry = (value) => {
  const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
  if (v.length >= 2) {
    return v.substring(0, 2) + '/' + v.substring(2, 4)
  }
  return v
}

const handleCardNumberInput = (e) => {
  cardInfo.value.number = formatCardNumber(e.target.value)
}

const handleExpiryInput = (e) => {
  cardInfo.value.expiry = formatExpiry(e.target.value)
}

const openAddressForm = (address = null) => {
  if (address) {
    editingAddress.value = address
    newAddress.value = { ...address }
  } else {
    editingAddress.value = null
    newAddress.value = {
      name: '',
      phone: '',
      country: '',
      province: '',
      city: '',
      address1: '',
      address2: '',
      postalCode: '',
      isDefault: false
    }
  }
  showAddressForm.value = true
}

const saveAddress = () => {
  if (!newAddress.value.name || !newAddress.value.phone || !newAddress.value.country || 
      !newAddress.value.city || !newAddress.value.address1 || !newAddress.value.postalCode) {
    return
  }

  if (newAddress.value.isDefault) {
    savedAddresses.value.forEach(addr => {
      addr.isDefault = false
    })
  }

  if (editingAddress.value) {
    const index = savedAddresses.value.findIndex(addr => addr.id === editingAddress.value.id)
    if (index > -1) {
      savedAddresses.value[index] = { ...newAddress.value, id: editingAddress.value.id }
    }
  } else {
    const newId = Math.max(...savedAddresses.value.map(a => a.id), 0) + 1
    savedAddresses.value.push({
      ...newAddress.value,
      id: newId
    })
    if (newAddress.value.isDefault) {
      selectedAddressId.value = newId
    }
  }

  showAddressForm.value = false
}

const cancelAddressForm = () => {
  showAddressForm.value = false
  editingAddress.value = null
}

const nextStep = () => {
  if (currentStep.value < 3) {
    currentStep.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const getPaymentMethodName = () => {
  const method = paymentMethods.value.find(m => m.id === selectedPayment.value)
  return method ? method.name : ''
}

const getMaskedCardNumber = () => {
  if (cardInfo.value.number) {
    const last4 = cardInfo.value.number.replace(/\s/g, '').slice(-4)
    return `**** **** **** ${last4}`
  }
  return ''
}

const redirectToCart = () => {
  router.push({
    name: 'UserCart',
    params: { username: currentUsername.value }
  })
}

const placeOrder = async () => {
  if (!agreeTerms.value) return

  if (!activeCartItems.value || activeCartItems.value.length === 0) {
    alert('Your cart is empty. Please add items before checkout.')
    redirectToCart()
    return
  }

  isSubmitting.value = true

  const orderData = {
    items: activeCartItems.value.map(item => ({
      skuId: Number(item.skuId || item.id) || 1,
      quantity: Number(item.quantity) || 1
    })),
    addressId: Number(selectedAddressId.value) || 1,
    couponCode: appliedCoupon.value?.code || null,
    notes: '',
  }

  console.log('[Checkout] Submitting order:', JSON.stringify(orderData, null, 2))

  try {
    const result = await store.dispatch('order/createOrder', orderData)
    
    if (result.success) {
      store.dispatch('cart/clearAppliedCoupon')
      store.dispatch('cart/clearCart')
      const orderId = Array.isArray(result.order) && result.order.length > 0 
        ? result.order[0].id 
        : result.order?.id
      router.push({ name: 'OrderSuccess', query: { orderId } })
    } else {
      alert(result.message || 'Order creation failed. Please try again.')
    }
  } catch (error) {
    console.error('Order failed:', error)
    alert('An unexpected error occurred. Please try again.')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  if (!cartItems.value.length) {
    await store.dispatch('cart/fetchCart')
  }

  if (activeCartItems.value.length === 0) {
    redirectToCart()
    return
  }
  
  const defaultAddress = savedAddresses.value.find(addr => addr.isDefault)
  if (defaultAddress) {
    selectedAddressId.value = defaultAddress.id
  }
})
</script>

<template>
  <div class="checkout-page">
    <div class="checkout-header">
      <h1 class="checkout-title">Checkout</h1>
      
      <div class="progress-indicator">
        <div 
          v-for="step in steps" 
          :key="step.id"
          class="progress-step"
          :class="{ 
            'active': currentStep === step.id,
            'completed': currentStep > step.id
          }"
        >
          <div class="step-number">
            <svg v-if="currentStep > step.id" class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span v-else>{{ step.id }}</span>
          </div>
          <span class="step-title">{{ step.title }}</span>
        </div>
        <div class="progress-line">
          <div class="progress-line-fill" :style="{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }"></div>
        </div>
      </div>
    </div>

    <div class="checkout-content">
      <div class="checkout-main-content">
        
        <!-- Step 1: Shipping -->
        <div v-if="currentStep === 1" class="step-content">
          <h2 class="section-title">Shipping Information</h2>
          
          <div class="address-list">
            <label 
              v-for="address in savedAddresses" 
              :key="address.id"
              class="address-card"
              :class="{ 'selected': selectedAddressId === address.id }"
            >
              <input 
                type="radio" 
                :value="address.id" 
                v-model="selectedAddressId"
                class="address-radio"
              />
              <div class="address-content">
                <div class="address-header">
                  <span class="address-name">{{ address.name }}</span>
                  <span v-if="address.isDefault" class="default-badge">Default</span>
                </div>
                <p class="address-phone">{{ address.phone }}</p>
                <p class="address-detail">
                  {{ address.address1 }}
                  <span v-if="address.address2">, {{ address.address2 }}</span>
                </p>
                <p class="address-location">
                  {{ address.city }}, {{ address.province }}, {{ address.country }} {{ address.postalCode }}
                </p>
              </div>
              <button class="edit-address-btn" @click.prevent="openAddressForm(address)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
            </label>
          </div>

          <button class="add-address-btn" @click="openAddressForm()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add New Address
          </button>

          <!-- Address Form Modal -->
          <div v-if="showAddressForm" class="modal-overlay" @click.self="cancelAddressForm">
            <div class="modal-content">
              <div class="modal-header">
                <h3>{{ editingAddress ? 'Edit Address' : 'Add New Address' }}</h3>
                <button class="modal-close" @click="cancelAddressForm">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              
              <div class="modal-body">
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">Recipient Name *</label>
                    <input 
                      type="text" 
                      v-model="newAddress.name"
                      class="form-input"
                      placeholder="Enter recipient name"
                    />
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Phone Number *</label>
                    <input 
                      type="tel" 
                      v-model="newAddress.phone"
                      class="form-input"
                      placeholder="Enter phone number"
                    />
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Country/Region *</label>
                    <select v-model="newAddress.country" class="form-select">
                      <option value="">Select country</option>
                      <option v-for="country in countries" :key="country" :value="country">
                        {{ country }}
                      </option>
                    </select>
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Province/State *</label>
                    <select 
                      v-model="newAddress.province" 
                      class="form-select"
                      :disabled="!newAddress.country"
                    >
                      <option value="">Select province</option>
                      <option v-for="province in availableProvinces" :key="province" :value="province">
                        {{ province }}
                      </option>
                    </select>
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">City *</label>
                    <input 
                      type="text" 
                      v-model="newAddress.city"
                      class="form-input"
                      placeholder="Enter city"
                    />
                  </div>
                  
                  <div class="form-group">
                    <label class="form-label">Postal Code *</label>
                    <input 
                      type="text" 
                      v-model="newAddress.postalCode"
                      class="form-input"
                      placeholder="Enter postal code"
                    />
                  </div>
                  
                  <div class="form-group full-width">
                    <label class="form-label">Address Line 1 *</label>
                    <input 
                      type="text" 
                      v-model="newAddress.address1"
                      class="form-input"
                      placeholder="Street address, P.O. box"
                    />
                  </div>
                  
                  <div class="form-group full-width">
                    <label class="form-label">Address Line 2</label>
                    <input 
                      type="text" 
                      v-model="newAddress.address2"
                      class="form-input"
                      placeholder="Apartment, suite, unit, building (optional)"
                    />
                  </div>
                </div>
                
                <label class="checkbox-label">
                  <input type="checkbox" v-model="newAddress.isDefault" />
                  <span class="checkbox-custom"></span>
                  Set as default address
                </label>
              </div>
              
              <div class="modal-footer">
                <button class="btn btn-secondary" @click="cancelAddressForm">Cancel</button>
                <button class="btn btn-primary" @click="saveAddress">
                  {{ editingAddress ? 'Update Address' : 'Save Address' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Payment -->
        <div v-if="currentStep === 2" class="step-content">
          <h2 class="section-title">Payment Method</h2>
          
          <div class="payment-methods">
            <label 
              v-for="method in paymentMethods" 
              :key="method.id"
              class="payment-card"
              :class="{ 
                'selected': selectedPayment === method.id,
                'disabled': method.disabled
              }"
            >
              <input 
                type="radio" 
                :value="method.id" 
                v-model="selectedPayment"
                :disabled="method.disabled"
                class="payment-radio"
              />
              <div class="payment-content">
                <div class="payment-icon">
                  <!-- Card Icon -->
                  <svg v-if="method.id === 'card'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                  <!-- PayPal Icon -->
                  <svg v-else-if="method.id === 'paypal'" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .757-.629h6.724c2.226 0 3.934.593 5.08 1.763 1.146 1.17 1.534 2.793 1.156 4.828-.012.066-.026.131-.041.196-.526 2.45-1.594 4.222-3.176 5.267-1.542 1.017-3.538 1.533-5.934 1.533H7.89a.77.77 0 0 0-.76.635l-.054.322-.907 5.722z"/>
                  </svg>
                  <!-- Alipay Icon -->
                  <svg v-else-if="method.id === 'alipay'" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.422 15.358c-3.237-1.39-6.17-3.023-6.17-3.023s.858-1.547 1.35-3.39h-4.18V7.5h5.13V6.39h-5.13V3.945h-2.19c-.27 0-.39.15-.39.39V6.39H4.78v1.11h5.052v1.445H5.64v1.11h8.025c-.33 1.14-.81 2.16-1.35 3.023 0 0-3.18-1.39-5.67-1.39-2.49 0-3.9 1.26-3.9 2.67 0 1.41 1.2 2.73 3.78 2.73 2.58 0 4.86-1.53 6.57-3.33 0 0 3.18 1.71 6.33 3.03l1.998-.735z"/>
                  </svg>
                  <!-- WeChat Icon -->
                  <svg v-else-if="method.id === 'wechat'" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.269-.03-.406-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/>
                  </svg>
                </div>
                <span class="payment-name">{{ method.name }}</span>
              </div>
            </label>
          </div>

          <!-- Card Form -->
          <div v-if="selectedPayment === 'card'" class="card-form">
            <h3 class="form-title">Card Details</h3>
            
            <div class="form-grid">
              <div class="form-group full-width">
                <label class="form-label">Card Number</label>
                <div class="input-with-icon">
                  <input 
                    type="text" 
                    :value="cardInfo.number"
                    @input="handleCardNumberInput"
                    class="form-input"
                    placeholder="1234 5678 9012 3456"
                    maxlength="19"
                  />
                  <div class="card-icons">
                    <svg class="card-icon" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
                    </svg>
                  </div>
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">Expiry Date</label>
                <input 
                  type="text" 
                  :value="cardInfo.expiry"
                  @input="handleExpiryInput"
                  class="form-input"
                  placeholder="MM/YY"
                  maxlength="5"
                />
              </div>
              
              <div class="form-group">
                <label class="form-label">CVV</label>
                <input 
                  type="text" 
                  v-model="cardInfo.cvv"
                  class="form-input"
                  placeholder="123"
                  maxlength="4"
                />
              </div>
              
              <div class="form-group full-width">
                <label class="form-label">Cardholder Name</label>
                <input 
                  type="text" 
                  v-model="cardInfo.name"
                  class="form-input"
                  placeholder="Name on card"
                />
              </div>
            </div>
            
            <label class="checkbox-label">
              <input type="checkbox" v-model="cardInfo.saveCard" />
              <span class="checkbox-custom"></span>
              Save card for future purchases
            </label>
          </div>
        </div>

        <!-- Step 3: Review -->
        <div v-if="currentStep === 3" class="step-content">
          <h2 class="section-title">Order Review</h2>
          
          <div class="review-sections">
            <!-- Items Review -->
            <div class="review-section">
              <h3 class="review-title">Items</h3>
              <div class="review-items">
                <div v-for="item in activeCartItems" :key="item.id" class="review-item">
                  <img :src="item.image || '/placeholder.jpg'" :alt="item.productName || item.name" class="item-image" />
                  <div class="item-details">
                    <p class="item-name">{{ item.productName || item.name }}</p>
                    <p class="item-quantity">Qty: {{ item.quantity }}</p>
                  </div>
                  <p class="item-price">${{ (item.price * item.quantity).toFixed(2) }}</p>
                </div>
              </div>
            </div>

            <!-- Shipping Review -->
            <div class="review-section">
              <div class="review-header">
                <h3 class="review-title">Shipping Address</h3>
                <button class="edit-btn" @click="currentStep = 1">Edit</button>
              </div>
              <div class="review-content" v-if="selectedAddress">
                <p class="review-name">{{ selectedAddress.name }}</p>
                <p class="review-text">{{ selectedAddress.phone }}</p>
                <p class="review-text">
                  {{ selectedAddress.address1 }}
                  <span v-if="selectedAddress.address2">, {{ selectedAddress.address2 }}</span>
                </p>
                <p class="review-text">
                  {{ selectedAddress.city }}, {{ selectedAddress.province }}, {{ selectedAddress.country }} {{ selectedAddress.postalCode }}
                </p>
              </div>
            </div>

            <!-- Payment Review -->
            <div class="review-section">
              <div class="review-header">
                <h3 class="review-title">Payment Method</h3>
                <button class="edit-btn" @click="currentStep = 2">Edit</button>
              </div>
              <div class="review-content">
                <p class="review-name">{{ getPaymentMethodName() }}</p>
                <p v-if="selectedPayment === 'card' && cardInfo.number" class="review-text">
                  {{ getMaskedCardNumber() }}
                </p>
              </div>
            </div>
          </div>

          <!-- Terms -->
          <div class="terms-section">
            <label class="checkbox-label terms-checkbox">
              <input type="checkbox" v-model="agreeTerms" />
              <span class="checkbox-custom"></span>
              I agree to the <a href="/terms" target="_blank" class="terms-link">Terms and Conditions</a>
            </label>
          </div>
        </div>

        <!-- Navigation Buttons -->
        <div class="step-actions">
          <button v-if="currentStep > 1" class="btn btn-secondary" @click="prevStep">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back
          </button>
          
          <button 
            v-if="currentStep < 3" 
            class="btn btn-primary" 
            @click="nextStep"
          >
            Continue
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          
          <button 
            v-if="currentStep === 3" 
            class="btn btn-primary btn-place-order" 
            :disabled="!agreeTerms || isSubmitting"
            @click="placeOrder"
          >
            <span v-if="isSubmitting" class="spinner"></span>
            {{ isSubmitting ? 'Processing...' : 'Place Order' }}
          </button>
        </div>
      </div>

      <!-- Order Summary Sidebar -->
      <aside class="order-summary">
        <div class="summary-header">
          <h3>Order Summary</h3>
          <button class="toggle-btn" @click="itemsExpanded = !itemsExpanded">
            <svg 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              stroke-width="2"
              :class="{ 'rotated': itemsExpanded }"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
        
        <transition name="expand">
          <div v-show="itemsExpanded" class="summary-items">
            <div v-for="item in activeCartItems" :key="item.id" class="summary-item">
              <div class="summary-item-image">
                <img :src="item.image || '/placeholder.jpg'" :alt="item.productName || item.name" />
                <span class="summary-item-qty">{{ item.quantity }}</span>
              </div>
              <div class="summary-item-info">
                <p class="summary-item-name">{{ item.productName || item.name }}</p>
                <p class="summary-item-price">${{ item.price.toFixed(2) }}</p>
              </div>
            </div>
          </div>
        </transition>
        
        <div class="summary-totals">
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${{ cartTotal.toFixed(2) }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span>${{ shipping.toFixed(2) }}</span>
          </div>
          <div v-if="discount > 0" class="summary-row discount">
            <span>Discount <span v-if="appliedCoupon?.code">({{ appliedCoupon.code }})</span></span>
            <span>-${{ discount.toFixed(2) }}</span>
          </div>
          <div class="summary-row total">
            <span>Total</span>
            <span>${{ total.toFixed(2) }}</span>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.checkout-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8f9fa;
}

.checkout-header {
  margin-bottom: 32px;
}

.checkout-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 24px;
  text-align: center;
}

.progress-indicator {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  padding: 0 40px;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  z-index: 1;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.progress-step.active .step-number {
  background: #A87BFF;
  color: white;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
}

.progress-step.completed .step-number {
  background: #A87BFF;
  color: white;
}

.check-icon {
  width: 20px;
  height: 20px;
}

.step-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  transition: color 0.3s ease;
}

.progress-step.active .step-title,
.progress-step.completed .step-title {
  color: #A87BFF;
}

.progress-line {
  position: absolute;
  top: 20px;
  left: 120px;
  right: 120px;
  height: 2px;
  background: #e5e7eb;
  z-index: 0;
}

.progress-line-fill {
  height: 100%;
  background: #A87BFF;
  transition: width 0.3s ease;
}

.checkout-content {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 32px;
}

.checkout-main-content {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.step-content {
  min-height: 400px;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 24px;
}

/* Address Styles */
.address-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.address-card {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.address-card:hover {
  border-color: #d1d5db;
}

.address-card.selected {
  border-color: #A87BFF;
  background: rgba(168, 123, 255, 0.04);
}

.address-radio {
  width: 20px;
  height: 20px;
  accent-color: #A87BFF;
  margin-top: 2px;
  flex-shrink: 0;
}

.address-content {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.address-name {
  font-weight: 600;
  color: #1a1a1a;
}

.default-badge {
  font-size: 0.75rem;
  font-weight: 500;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
}

.address-phone {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 4px;
}

.address-detail,
.address-location {
  font-size: 0.875rem;
  color: #4b5563;
  margin: 0;
}

.edit-address-btn {
  padding: 8px;
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  transition: color 0.2s;
}

.edit-address-btn:hover {
  color: #A87BFF;
}

.edit-address-btn svg {
  width: 18px;
  height: 18px;
}

.add-address-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 16px;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  background: none;
  color: #6b7280;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-address-btn:hover {
  border-color: #A87BFF;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.04);
}

.add-address-btn svg {
  width: 20px;
  height: 20px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.modal-close {
  padding: 4px;
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #1a1a1a;
}

.modal-close svg {
  width: 24px;
  height: 24px;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
}

/* Form Styles */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full-width {
  grid-column: span 2;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}

.form-input,
.form-select {
  padding: 12px 14px;
  border: 1.5px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9375rem;
  color: #1a1a1a;
  transition: all 0.2s ease;
  background: white;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.15);
}

.form-input::placeholder {
  color: #9ca3af;
}

.form-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 40px;
}

.form-select:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

.input-with-icon {
  position: relative;
}

.input-with-icon .form-input {
  padding-right: 50px;
}

.card-icons {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 4px;
}

.card-icon {
  width: 24px;
  height: 24px;
  color: #9ca3af;
}

/* Checkbox Styles */
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 0.875rem;
  color: #4b5563;
  margin-top: 16px;
}

.checkbox-label input {
  display: none;
}

.checkbox-custom {
  width: 20px;
  height: 20px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  position: relative;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.checkbox-label input:checked + .checkbox-custom {
  background: #A87BFF;
  border-color: #A87BFF;
}

.checkbox-label input:checked + .checkbox-custom::after {
  content: '';
  position: absolute;
  left: 6px;
  top: 2px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

/* Payment Styles */
.payment-methods {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.payment-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-card:hover:not(.disabled) {
  border-color: #d1d5db;
}

.payment-card.selected {
  border-color: #A87BFF;
  background: rgba(168, 123, 255, 0.04);
}

.payment-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.payment-radio {
  width: 20px;
  height: 20px;
  accent-color: #A87BFF;
  flex-shrink: 0;
}

.payment-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.payment-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
}

.payment-icon svg {
  width: 24px;
  height: 24px;
}

.payment-name {
  font-weight: 500;
  color: #1a1a1a;
}

.card-form {
  background: #f9fafb;
  border-radius: 12px;
  padding: 24px;
}

.form-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 20px;
}

/* Review Styles */
.review-sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 24px;
}

.review-section {
  background: #f9fafb;
  border-radius: 12px;
  padding: 20px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.review-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.edit-btn {
  font-size: 0.875rem;
  font-weight: 500;
  color: #A87BFF;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  transition: color 0.2s;
}

.edit-btn:hover {
  color: #9668e8;
}

.review-content {
  font-size: 0.875rem;
}

.review-name {
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px;
}

.review-text {
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

.review-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.review-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.item-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
  background: #e5e7eb;
}

.item-details {
  flex: 1;
}

.item-name {
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 4px;
}

.item-quantity {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.item-price {
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

/* Terms */
.terms-section {
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.terms-checkbox {
  margin-top: 0;
}

.terms-link {
  color: #A87BFF;
  text-decoration: none;
}

.terms-link:hover {
  text-decoration: underline;
}

/* Step Actions */
.step-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 0.9375rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn svg {
  width: 18px;
  height: 18px;
}

.btn-primary {
  background: #A87BFF;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #9668e8;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-place-order {
  padding: 14px 32px;
  font-size: 1rem;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Order Summary Sidebar */
.order-summary {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  height: fit-content;
  position: sticky;
  top: 24px;
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.summary-header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.toggle-btn {
  padding: 4px;
  background: none;
  border: none;
  cursor: pointer;
  color: #6b7280;
}

.toggle-btn svg {
  width: 20px;
  height: 20px;
  transition: transform 0.2s ease;
}

.toggle-btn svg.rotated {
  transform: rotate(180deg);
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.summary-item {
  display: flex;
  gap: 12px;
}

.summary-item-image {
  position: relative;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
}

.summary-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
  background: #e5e7eb;
}

.summary-item-qty {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 0.7rem;
  font-weight: 600;
  color: white;
  background: #A87BFF;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.summary-item-info {
  flex: 1;
  min-width: 0;
}

.summary-item-name {
  font-size: 0.875rem;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.summary-item-price {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

.summary-totals {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9375rem;
  color: #4b5563;
}

.summary-row.discount {
  color: #10b981;
}

.summary-row.total {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  padding-top: 12px;
  margin-top: 4px;
  border-top: 1px solid #e5e7eb;
}

/* Transitions */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

.expand-enter-to,
.expand-leave-from {
  max-height: 500px;
}

/* Responsive */
@media (max-width: 900px) {
  .checkout-content {
    grid-template-columns: 1fr;
  }

  .order-summary {
    position: static;
    order: -1;
  }
}

@media (max-width: 640px) {
  .checkout-container {
    padding: 0 16px;
  }

  .checkout-main-content {
    padding: 20px;
  }

  .progress-indicator {
    padding: 0 20px;
  }

  .progress-line {
    left: 80px;
    right: 80px;
  }

  .step-title {
    font-size: 0.75rem;
  }

  .step-number {
    width: 36px;
    height: 36px;
    font-size: 0.875rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: span 1;
  }

  .payment-methods {
    grid-template-columns: 1fr;
  }

  .step-actions {
    flex-direction: column;
    gap: 12px;
  }

  .btn {
    width: 100%;
  }

  .step-actions .btn-secondary {
    order: 1;
  }

  .step-actions .btn-primary {
    order: 0;
  }
}
</style>
