<template>
  <div class="coupons-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Product Coupons</h1>
        <p class="page-subtitle">Generate one-time coupon codes for specific products.</p>
      </div>
      <button class="primary-btn" @click="openCreateModal">Create Coupons</button>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Total Coupons</span>
        <strong class="stat-value">{{ stats.total }}</strong>
      </div>
      <div class="stat-card">
        <span class="stat-label">Active Coupons</span>
        <strong class="stat-value">{{ stats.active }}</strong>
      </div>
      <div class="stat-card">
        <span class="stat-label">Used Coupons</span>
        <strong class="stat-value">{{ stats.used }}</strong>
      </div>
    </div>

    <div class="filters-bar">
      <input
        v-model.trim="searchQuery"
        type="text"
        class="search-input"
        placeholder="Search by code or product"
      />
      <select v-model="statusFilter" class="filter-select">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="expired">Expired</option>
        <option value="used">Used</option>
      </select>
    </div>

    <div class="table-card">
      <div v-if="loading" class="table-empty">Loading coupons...</div>
      <div v-else-if="filteredCoupons.length === 0" class="table-empty">No coupons yet.</div>
      <table v-else class="coupon-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Product</th>
            <th>Discount</th>
            <th>Min Purchase</th>
            <th>Status</th>
            <th>Valid Until</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="coupon in filteredCoupons" :key="coupon.id">
            <td>
              <div class="code-cell">
                <span class="code-text">{{ coupon.code }}</span>
                <button class="icon-btn" @click="copyCode(coupon.code)">Copy</button>
              </div>
            </td>
            <td>{{ coupon.productName || 'Unknown product' }}</td>
            <td>{{ formatDiscount(coupon) }}</td>
            <td>${{ formatMoney(coupon.minPurchase) }}</td>
            <td>
              <span :class="['status-badge', resolveStatus(coupon)]">
                {{ resolveStatusLabel(coupon) }}
              </span>
            </td>
            <td>{{ formatDate(coupon.expiryDate) }}</td>
            <td>
              <div class="action-row">
                <button class="icon-btn" @click="openEditModal(coupon)" :disabled="coupon.usedCount > 0">Edit</button>
                <button class="icon-btn danger" @click="removeCoupon(coupon)" :disabled="coupon.usedCount > 0">Delete</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-card">
        <div class="modal-header">
          <h2>{{ isEditMode ? 'Edit Coupon' : 'Create Product Coupons' }}</h2>
          <button class="icon-btn" @click="closeModal">Close</button>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label>Product</label>
            <select v-model.number="form.productId" class="form-select">
              <option :value="null">Select product</option>
              <option v-for="product in merchantProductOptions" :key="product.id" :value="product.id">
                {{ product.label }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Quantity</label>
            <input
              v-model.number="form.quantity"
              type="number"
              min="1"
              class="form-input"
              :disabled="isEditMode"
            />
          </div>

          <div class="form-group">
            <label>{{ canUseCustomCode ? 'Coupon Code' : 'Code Prefix' }}</label>
            <input
              v-model.trim="codeInput"
              type="text"
              class="form-input"
              :placeholder="canUseCustomCode ? 'e.g. ROSE-20OFF' : 'e.g. ROSE'"
            />
          </div>

          <div class="form-group">
            <label>Status</label>
            <select v-model="form.status" class="form-select">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div class="form-group">
            <label>Discount Type</label>
            <select v-model="form.discountType" class="form-select">
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>

          <div class="form-group">
            <label>Discount Value</label>
            <input
              v-model.number="form.value"
              type="number"
              min="0.01"
              :max="form.discountType === 'percentage' ? 100 : undefined"
              :step="form.discountType === 'percentage' ? 1 : 0.01"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label>Minimum Purchase</label>
            <input v-model.number="form.minPurchase" type="number" min="0" step="0.01" class="form-input" />
          </div>

          <div class="form-group" v-if="form.discountType === 'percentage'">
            <label>Max Discount</label>
            <input v-model.number="form.maxDiscount" type="number" min="0" step="0.01" class="form-input" />
          </div>

          <div class="form-group">
            <label>Valid From</label>
            <input v-model="form.validFrom" type="date" class="form-input" />
          </div>

          <div class="form-group">
            <label>Valid Until</label>
            <input v-model="form.validUntil" type="date" class="form-input" />
          </div>

          <div class="form-group full-width">
            <label>Description</label>
            <textarea v-model.trim="form.description" class="form-textarea" rows="3" placeholder="Optional note"></textarea>
          </div>
        </div>

        <p v-if="formError" class="form-error">{{ formError }}</p>

        <div class="modal-footer">
          <button class="secondary-btn" @click="closeModal">Cancel</button>
          <button class="primary-btn" :disabled="submitting" @click="submitForm">
            {{ submitting ? 'Saving...' : (isEditMode ? 'Update Coupon' : 'Generate Coupons') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const showModal = ref(false)
const isEditMode = ref(false)
const editingCouponId = ref(null)
const formError = ref('')
const codeInput = ref('')

const toDateInputValue = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return ''
  }
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getDefaultValidFrom = () => toDateInputValue(new Date())

const getDefaultValidUntil = () => {
  const date = new Date()
  date.setDate(date.getDate() + 30)
  return toDateInputValue(date)
}

const defaultForm = () => ({
  productId: null,
  quantity: 1,
  discountType: 'percentage',
  value: 10,
  minPurchase: 0,
  maxDiscount: null,
  status: 'active',
  validFrom: getDefaultValidFrom(),
  validUntil: getDefaultValidUntil(),
  description: ''
})

const form = ref(defaultForm())

const coupons = computed(() => store.state.coupons.coupons || [])
const merchantProducts = computed(() => store.state.product.products || [])
const merchantProductOptions = computed(() => {
  const seen = new Set()

  return merchantProducts.value
    .filter(product => {
      const id = Number(product?.id)
      if (!Number.isFinite(id) || seen.has(id)) {
        return false
      }
      seen.add(id)
      return true
    })
    .map(product => {
      const baseName = String(product?.name || 'Unnamed product').trim()
      const price = Number(product?.price ?? product?.basePrice)
      const priceText = Number.isFinite(price) ? `$${price.toFixed(2)}` : 'No price'

      return {
        ...product,
        label: `${baseName} (#${product.id}, ${priceText})`
      }
    })
})
const canUseCustomCode = computed(() => isEditMode.value || Number(form.value.quantity || 1) === 1)

const filteredCoupons = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()
  return coupons.value.filter(coupon => {
    const status = resolveStatus(coupon)
    const matchesSearch = !keyword
      || String(coupon.code || '').toLowerCase().includes(keyword)
      || String(coupon.productName || '').toLowerCase().includes(keyword)
    const matchesStatus = !statusFilter.value || status === statusFilter.value
    return matchesSearch && matchesStatus
  })
})

const stats = computed(() => ({
  total: coupons.value.length,
  active: coupons.value.filter(coupon => resolveStatus(coupon) === 'active').length,
  used: coupons.value.filter(coupon => resolveStatus(coupon) === 'used').length
}))

const formatMoney = (value) => Number(value || 0).toFixed(2)

const formatDiscount = (coupon) => {
  if (coupon.discountType === 'percentage') {
    return `${Number(coupon.value || 0)}%`
  }
  return `$${formatMoney(coupon.value)}`
}

const formatDate = (value) => {
  if (!value) {
    return '-'
  }
  return new Date(value).toLocaleDateString()
}

const resolveStatus = (coupon) => {
  if (Number(coupon.usedCount || 0) > 0) {
    return 'used'
  }
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    return 'expired'
  }
  return String(coupon.status || 'active').toLowerCase()
}

const resolveStatusLabel = (coupon) => {
  const status = resolveStatus(coupon)
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const resetForm = () => {
  form.value = defaultForm()
  codeInput.value = ''
  editingCouponId.value = null
  isEditMode.value = false
  formError.value = ''
}

const openCreateModal = () => {
  resetForm()
  showModal.value = true
}

const openEditModal = (coupon) => {
  form.value = {
    productId: coupon.productId,
    quantity: 1,
    discountType: coupon.discountType || 'percentage',
    value: Number(coupon.value || 0),
    minPurchase: Number(coupon.minPurchase || 0),
    maxDiscount: coupon.maxDiscount != null ? Number(coupon.maxDiscount) : null,
    status: coupon.status || 'active',
    validFrom: coupon.validFrom ? String(coupon.validFrom).split('T')[0] : '',
    validUntil: coupon.expiryDate ? String(coupon.expiryDate).split('T')[0] : '',
    description: coupon.description || ''
  }
  codeInput.value = coupon.code || ''
  editingCouponId.value = coupon.id
  isEditMode.value = true
  formError.value = ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const buildDateTimeStart = (date) => (date ? `${date}T00:00:00` : null)
const buildDateTimeEnd = (date) => (date ? `${date}T23:59:59` : null)

const submitForm = async () => {
  formError.value = ''

  if (!form.value.productId) {
    formError.value = 'Please select a product.'
    return
  }
  if (!form.value.validUntil) {
    formError.value = 'Please choose an expiration date.'
    return
  }
  if (form.value.validFrom && form.value.validUntil < form.value.validFrom) {
    formError.value = 'Expiration date must be after the start date.'
    return
  }
  if (!isEditMode.value && form.value.validUntil < getDefaultValidFrom()) {
    formError.value = 'Expiration date cannot be earlier than today.'
    return
  }

  submitting.value = true
  const payload = {
    productId: Number(form.value.productId),
    quantity: Number(form.value.quantity || 1),
    code: canUseCustomCode.value ? codeInput.value : undefined,
    codePrefix: !canUseCustomCode.value ? codeInput.value : undefined,
    discountType: form.value.discountType,
    value: Number(form.value.value || 0),
    minPurchase: Number(form.value.minPurchase || 0),
    maxDiscount: form.value.discountType === 'percentage' && form.value.maxDiscount != null && form.value.maxDiscount !== ''
      ? Number(form.value.maxDiscount)
      : null,
    status: form.value.status,
    validFrom: buildDateTimeStart(form.value.validFrom),
    validUntil: buildDateTimeEnd(form.value.validUntil),
    description: form.value.description || ''
  }

  const action = isEditMode.value
    ? store.dispatch('coupons/updateCoupon', { id: editingCouponId.value, data: payload })
    : store.dispatch('coupons/createCoupon', payload)

  const result = await action
  submitting.value = false

  if (!result.success) {
    formError.value = result.message || 'Failed to save coupon.'
    return
  }

  await loadData()
  closeModal()
}

const removeCoupon = async (coupon) => {
  const confirmed = window.confirm(`Delete coupon ${coupon.code}?`)
  if (!confirmed) {
    return
  }
  const result = await store.dispatch('coupons/deleteCoupon', coupon.id)
  if (result.success) {
    await loadData()
  } else {
    window.alert(result.message || 'Failed to delete coupon.')
  }
}

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code)
  } catch (error) {
    console.error('Failed to copy coupon code:', error)
  }
}

const loadData = async () => {
  loading.value = true
  await Promise.all([
    store.dispatch('coupons/fetchCoupons'),
    store.dispatch('product/fetchMerchantProducts', { showLoading: false })
  ])
  loading.value = false
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.coupons-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header,
.filters-bar,
.modal-header,
.modal-footer,
.code-cell,
.action-row {
  display: flex;
  align-items: center;
}

.page-header,
.filters-bar,
.modal-header,
.modal-footer {
  justify-content: space-between;
}

.page-title {
  margin: 0;
  font-size: 1.75rem;
  color: #2d2d2d;
}

.page-subtitle {
  margin: 6px 0 0;
  color: #777;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.stat-card,
.table-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-label {
  color: #777;
  font-size: 0.875rem;
}

.stat-value {
  font-size: 1.75rem;
  color: #7c56d8;
}

.filters-bar {
  gap: 12px;
}

.search-input,
.filter-select,
.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 0.95rem;
  background: #fff;
}

.search-input {
  flex: 1;
}

.coupon-table {
  width: 100%;
  border-collapse: collapse;
}

.coupon-table th,
.coupon-table td {
  padding: 14px 10px;
  border-bottom: 1px solid #f0f0f0;
  text-align: left;
}

.coupon-table th {
  color: #777;
  font-size: 0.82rem;
}

.code-cell,
.action-row {
  gap: 8px;
}

.code-text {
  font-weight: 600;
}

.status-badge {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-badge.active {
  background: #eaf8ef;
  color: #1f8f4d;
}

.status-badge.inactive {
  background: #f2f2f2;
  color: #777;
}

.status-badge.expired {
  background: #fff1f0;
  color: #d14343;
}

.status-badge.used {
  background: #f4efff;
  color: #7c56d8;
}

.table-empty {
  padding: 32px 0;
  text-align: center;
  color: #777;
}

.primary-btn,
.secondary-btn,
.icon-btn {
  border: none;
  border-radius: 10px;
  cursor: pointer;
}

.primary-btn,
.secondary-btn {
  padding: 10px 16px;
  font-weight: 600;
}

.primary-btn {
  background: #a87bff;
  color: #fff;
}

.secondary-btn {
  background: #f2f2f2;
  color: #555;
}

.icon-btn {
  padding: 8px 12px;
  background: #f4efff;
  color: #7c56d8;
}

.icon-btn.danger {
  background: #fff1f0;
  color: #d14343;
}

.icon-btn:disabled,
.primary-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal-card {
  width: min(760px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: #fff;
  border-radius: 16px;
  padding: 24px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.full-width {
  grid-column: 1 / -1;
}

.form-error {
  margin: 16px 0 0;
  color: #d14343;
}

@media (max-width: 900px) {
  .stats-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .filters-bar,
  .page-header {
    flex-direction: column;
    align-items: stretch;
  }

  .coupon-table {
    display: block;
    overflow-x: auto;
  }
}
</style>
