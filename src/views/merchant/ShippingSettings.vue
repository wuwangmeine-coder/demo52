<template>
  <div class="shipping-settings-content">
    <div class="settings-header">
      <div class="breadcrumb">
        <router-link to="/merchant/dashboard" class="breadcrumb-link">Dashboard</router-link>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-current">Shipping Settings</span>
      </div>
      <h1 class="page-title">Shipping Settings</h1>
      <p class="page-subtitle">Configure shipping zones and methods for your store</p>
    </div>

    <div class="settings-actions">
      <button class="add-zone-btn" @click="openAddZoneModal">
        <svg class="plus-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add Shipping Zone
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading shipping settings...</p>
    </div>

    <div v-else-if="zones.length === 0" class="empty-state">
      <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
      <h3 class="empty-title">No Shipping Zones</h3>
      <p class="empty-text">Get started by creating your first shipping zone</p>
      <button class="add-first-zone-btn" @click="openAddZoneModal">
        Add Shipping Zone
      </button>
    </div>

    <div v-else class="zones-list">
      <div v-for="zone in zones" :key="zone.id" class="zone-card">
        <div class="zone-header">
          <div class="zone-info">
            <h3 class="zone-name">{{ zone.name }}</h3>
            <div class="zone-details">
              <span class="zone-detail-item">
                <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {{ zone.countries.join(', ') }}
              </span>
              <span class="zone-detail-item">
                <svg class="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                {{ zone.methods.length }} {{ zone.methods.length === 1 ? 'Method' : 'Methods' }}
              </span>
            </div>
          </div>
          <div class="zone-actions">
            <button class="action-btn edit-btn" @click="openEditZoneModal(zone)">
              <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit
            </button>
            <button class="action-btn delete-btn" @click="confirmDeleteZone(zone)">
              <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              Delete
            </button>
          </div>
        </div>

        <div class="zone-body">
          <div class="methods-header">
            <h4 class="methods-title">Shipping Methods</h4>
            <button class="add-method-btn" @click="openAddMethodModal(zone)">
              <svg class="plus-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Method
            </button>
          </div>

          <div v-if="zone.methods.length === 0" class="no-methods">
            <p>No shipping methods configured for this zone</p>
          </div>

          <table v-else class="methods-table">
            <thead>
              <tr>
                <th>Method Name</th>
                <th>Type</th>
                <th>Rate/Calculation</th>
                <th>Delivery Time</th>
                <th>Enabled</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="method in zone.methods" :key="method.id" class="method-row">
                <td class="method-name">{{ method.name }}</td>
                <td>
                  <span class="method-type" :class="getMethodTypeClass(method.type)">
                    {{ getMethodTypeLabel(method.type) }}
                  </span>
                </td>
                <td class="method-rate">{{ getMethodRateDisplay(method) }}</td>
                <td class="method-delivery">{{ method.estimatedDays || 'N/A' }}</td>
                <td>
                  <n-switch
                    v-model:value="method.enabled"
                    size="small"
                    :on-update:value="(val) => toggleMethodStatus(zone, method, val)"
                  />
                </td>
                <td>
                  <div class="method-actions">
                    <button class="icon-btn" @click="openEditMethodModal(zone, method)">
                      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button class="icon-btn delete" @click="confirmDeleteMethod(zone, method)">
                      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <n-modal v-model:show="showZoneModal" :title="isEditingZone ? 'Edit Shipping Zone' : 'Add Shipping Zone'" class="zone-modal">
      <form @submit.prevent="handleZoneSubmit" class="zone-form">
        <div class="form-group">
          <label class="form-label required">Zone Name</label>
          <input
            type="text"
            class="form-input"
            v-model="zoneForm.name"
            placeholder="e.g., North America, Europe"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label required">Countries/Regions</label>
          <input
            type="text"
            class="form-input"
            v-model="zoneForm.countriesText"
            placeholder="e.g., USA, Canada, Mexico (comma-separated)"
            required
          />
          <p class="form-hint">Enter country names separated by commas. Use "*" for all countries.</p>
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea
            class="form-textarea"
            v-model="zoneForm.description"
            rows="3"
            placeholder="Optional description for this shipping zone"
          ></textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" @click="closeZoneModal">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="zoneLoading">
            {{ zoneLoading ? 'Saving...' : (isEditingZone ? 'Update Zone' : 'Create Zone') }}
          </button>
        </div>
      </form>
    </n-modal>

    <n-modal v-model:show="showMethodModal" :title="isEditingMethod ? 'Edit Shipping Method' : 'Add Shipping Method'" class="method-modal">
      <form @submit.prevent="handleMethodSubmit" class="method-form">
        <div class="form-group">
          <label class="form-label required">Method Name</label>
          <input
            type="text"
            class="form-input"
            v-model="methodForm.name"
            placeholder="e.g., Standard Shipping, Express"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label required">Method Type</label>
          <select class="form-select" v-model="methodForm.type" required>
            <option value="">Select type</option>
            <option value="flat_rate">Flat Rate</option>
            <option value="weight_based">Weight-based</option>
            <option value="free_threshold">Free Shipping Threshold</option>
          </select>
        </div>

        <div v-if="methodForm.type === 'flat_rate'" class="rate-config">
          <div class="form-group">
            <label class="form-label required">Fixed Rate ($)</label>
            <input
              type="number"
              class="form-input"
              v-model.number="methodForm.cost"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        <div v-if="methodForm.type === 'weight_based'" class="rate-config">
          <div class="form-group">
            <label class="form-label required">Base Rate ($)</label>
            <input
              type="number"
              class="form-input"
              v-model.number="methodForm.baseRate"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label required">Rate per kg ($)</label>
            <input
              type="number"
              class="form-input"
              v-model.number="methodForm.ratePerKg"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        <div v-if="methodForm.type === 'free_threshold'" class="rate-config">
          <div class="form-group">
            <label class="form-label required">Minimum Order Amount ($)</label>
            <input
              type="number"
              class="form-input"
              v-model.number="methodForm.minOrderValue"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Estimated Delivery Time</label>
          <input
            type="text"
            class="form-input"
            v-model="methodForm.estimatedDays"
            placeholder="e.g., 5-7 business days"
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <input type="checkbox" v-model="methodForm.enabled" class="checkbox-input" />
            Enable this shipping method
          </label>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" @click="closeMethodModal">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="methodLoading">
            {{ methodLoading ? 'Saving...' : (isEditingMethod ? 'Update Method' : 'Create Method') }}
          </button>
        </div>
      </form>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { useMessage, useDialog } from 'naive-ui'

const store = useStore()
const router = useRouter()
const message = useMessage()
const dialog = useDialog()

const loading = ref(false)
const zoneLoading = ref(false)
const methodLoading = ref(false)

const showZoneModal = ref(false)
const showMethodModal = ref(false)
const isEditingZone = ref(false)
const isEditingMethod = ref(false)
const currentZoneId = ref(null)
const currentMethodId = ref(null)

const zoneForm = ref({
  name: '',
  countriesText: '',
  description: ''
})

const methodForm = ref({
  name: '',
  type: '',
  cost: 0,
  baseRate: 0,
  ratePerKg: 0,
  minOrderValue: 0,
  estimatedDays: '',
  enabled: true
})

const zones = computed(() => store.getters['shipping/shippingZones'])

onMounted(async () => {
  loading.value = true
  await store.dispatch('shipping/fetchShippingZones')
  loading.value = false
})

const openAddZoneModal = () => {
  isEditingZone.value = false
  zoneForm.value = {
    name: '',
    countriesText: '',
    description: ''
  }
  showZoneModal.value = true
}

const openEditZoneModal = (zone) => {
  isEditingZone.value = true
  currentZoneId.value = zone.id
  zoneForm.value = {
    name: zone.name,
    countriesText: zone.countries.join(', '),
    description: zone.description || ''
  }
  showZoneModal.value = true
}

const closeZoneModal = () => {
  showZoneModal.value = false
  isEditingZone.value = false
  currentZoneId.value = null
}

const handleZoneSubmit = async () => {
  zoneLoading.value = true
  
  const countries = zoneForm.value.countriesText
    .split(',')
    .map(c => c.trim())
    .filter(c => c.length > 0)

  const zoneData = {
    name: zoneForm.value.name,
    countries: countries,
    description: zoneForm.value.description,
    methods: []
  }

  let result
  if (isEditingZone.value) {
    result = await store.dispatch('shipping/updateZone', {
      id: currentZoneId.value,
      data: zoneData
    })
  } else {
    result = await store.dispatch('shipping/createZone', zoneData)
  }

  zoneLoading.value = false

  if (result.success) {
    message.success(isEditingZone.value ? 'Zone updated successfully' : 'Zone created successfully')
    closeZoneModal()
  } else {
    message.error(result.message || 'Failed to save zone')
  }
}

const openAddMethodModal = (zone) => {
  isEditingMethod.value = false
  currentZoneId.value = zone.id
  methodForm.value = {
    name: '',
    type: '',
    cost: 0,
    baseRate: 0,
    ratePerKg: 0,
    minOrderValue: 0,
    estimatedDays: '',
    enabled: true
  }
  showMethodModal.value = true
}

const openEditMethodModal = (zone, method) => {
  isEditingMethod.value = true
  currentZoneId.value = zone.id
  currentMethodId.value = method.id
  
  methodForm.value = {
    name: method.name,
    type: method.type,
    cost: method.cost || 0,
    baseRate: method.baseRate || 0,
    ratePerKg: method.ratePerKg || 0,
    minOrderValue: method.minOrderValue || 0,
    estimatedDays: method.estimatedDays || '',
    enabled: method.enabled !== false
  }
  showMethodModal.value = true
}

const closeMethodModal = () => {
  showMethodModal.value = false
  isEditingMethod.value = false
  currentZoneId.value = null
  currentMethodId.value = null
}

const handleMethodSubmit = async () => {
  methodLoading.value = true

  const methodData = {
    name: methodForm.value.name,
    type: methodForm.value.type,
    estimatedDays: methodForm.value.estimatedDays,
    enabled: methodForm.value.enabled
  }

  if (methodForm.value.type === 'flat_rate') {
    methodData.cost = methodForm.value.cost
  } else if (methodForm.value.type === 'weight_based') {
    methodData.baseRate = methodForm.value.baseRate
    methodData.ratePerKg = methodForm.value.ratePerKg
  } else if (methodForm.value.type === 'free_threshold') {
    methodData.minOrderValue = methodForm.value.minOrderValue
  }

  let result
  if (isEditingMethod.value) {
    result = await store.dispatch('shipping/updateShippingMethod', {
      zoneId: currentZoneId.value,
      methodId: currentMethodId.value,
      methodData: methodData
    })
  } else {
    result = await store.dispatch('shipping/addShippingMethod', {
      zoneId: currentZoneId.value,
      methodData: methodData
    })
  }

  methodLoading.value = false

  if (result.success) {
    message.success(isEditingMethod.value ? 'Method updated successfully' : 'Method created successfully')
    closeMethodModal()
  } else {
    message.error(result.message || 'Failed to save method')
  }
}

const confirmDeleteZone = (zone) => {
  dialog.warning({
    title: 'Delete Shipping Zone',
    content: `Are you sure you want to delete "${zone.name}"? This will also remove all shipping methods in this zone.`,
    positiveText: 'Delete',
    negativeText: 'Cancel',
    onPositiveClick: async () => {
      const result = await store.dispatch('shipping/deleteZone', zone.id)
      if (result.success) {
        message.success('Zone deleted successfully')
      } else {
        message.error(result.message || 'Failed to delete zone')
      }
    }
  })
}

const confirmDeleteMethod = (zone, method) => {
  dialog.warning({
    title: 'Delete Shipping Method',
    content: `Are you sure you want to delete "${method.name}"?`,
    positiveText: 'Delete',
    negativeText: 'Cancel',
    onPositiveClick: async () => {
      const result = await store.dispatch('shipping/deleteShippingMethod', {
        zoneId: zone.id,
        methodId: method.id
      })
      if (result.success) {
        message.success('Method deleted successfully')
      } else {
        message.error(result.message || 'Failed to delete method')
      }
    }
  })
}

const toggleMethodStatus = async (zone, method, value) => {
  const result = await store.dispatch('shipping/updateShippingMethod', {
    zoneId: zone.id,
    methodId: method.id,
    methodData: { enabled: value }
  })
  
  if (result.success) {
    message.success(`Method ${value ? 'enabled' : 'disabled'}`)
  } else {
    message.error('Failed to update method status')
    method.enabled = !value
  }
}

const getMethodTypeClass = (type) => {
  const classes = {
    flat_rate: 'type-flat-rate',
    weight_based: 'type-weight-based',
    free_threshold: 'type-free-threshold'
  }
  return classes[type] || ''
}

const getMethodTypeLabel = (type) => {
  const labels = {
    flat_rate: 'Flat Rate',
    weight_based: 'Weight-based',
    free_threshold: 'Free Threshold'
  }
  return labels[type] || type
}

const getMethodRateDisplay = (method) => {
  if (method.type === 'flat_rate') {
    return `$${method.cost?.toFixed(2) || '0.00'}`
  } else if (method.type === 'weight_based') {
    return `$${method.baseRate?.toFixed(2) || '0.00'} + $${method.ratePerKg?.toFixed(2) || '0.00'}/kg`
  } else if (method.type === 'free_threshold') {
    return `Free (orders over $${method.minOrderValue?.toFixed(2) || '0.00'})`
  }
  return 'N/A'
}
</script>

<style scoped>
.shipping-settings-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Main content sections with background */
.zones-section,
.zone-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.settings-header {
  margin-bottom: 8px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 0.875rem;
}

.breadcrumb-link {
  color: #A87BFF;
  text-decoration: none;
  font-weight: 500;
}

.breadcrumb-link:hover {
  text-decoration: underline;
}

.breadcrumb-separator {
  color: #999;
}

.breadcrumb-current {
  color: #666;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

.settings-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.add-zone-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(168, 123, 255, 0.3);
}

.add-zone-btn:hover {
  background: #9665ff;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
  transform: translateY(-1px);
}

.plus-icon {
  width: 18px;
  height: 18px;
}

.loading-state,
.empty-state {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 64px 24px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(168, 123, 255, 0.1);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p,
.empty-state p {
  color: #666;
  margin: 0;
}

.empty-icon {
  width: 64px;
  height: 64px;
  color: #ddd;
  margin: 0 auto 24px;
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.empty-text {
  color: #999;
  margin: 0 0 24px 0;
}

.add-first-zone-btn {
  padding: 12px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-first-zone-btn:hover {
  background: #9665ff;
  transform: translateY(-1px);
}

.zones-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.zone-card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.zone-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.zone-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.zone-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.zone-details {
  display: flex;
  align-items: center;
  gap: 20px;
}

.zone-detail-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
  color: #666;
}

.detail-icon {
  width: 16px;
  height: 16px;
  color: #A87BFF;
}

.zone-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.edit-btn {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.edit-btn:hover {
  background: rgba(168, 123, 255, 0.2);
}

.delete-btn {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.delete-btn:hover {
  background: rgba(231, 76, 60, 0.2);
}

.btn-icon {
  width: 16px;
  height: 16px;
}

.zone-body {
  padding: 24px;
}

.methods-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.methods-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.add-method-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(168, 123, 255, 0.08);
  color: #A87BFF;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-method-btn:hover {
  background: rgba(168, 123, 255, 0.15);
}

.no-methods {
  text-align: center;
  padding: 24px;
  color: #999;
  font-size: 0.875rem;
}

.methods-table {
  width: 100%;
  border-collapse: collapse;
}

.methods-table th {
  text-align: left;
  padding: 12px 16px;
  background: #F5F7FA;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  border-bottom: 2px solid rgba(0, 0, 0, 0.06);
}

.methods-table td {
  padding: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  font-size: 0.875rem;
  color: #333;
}

.method-row:last-child td {
  border-bottom: none;
}

.method-name {
  font-weight: 500;
}

.method-type {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.type-flat-rate {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.type-weight-based {
  background: rgba(241, 196, 15, 0.1);
  color: #f39c12;
}

.type-free-threshold {
  background: rgba(39, 174, 96, 0.1);
  color: #27ae60;
}

.method-rate {
  color: #666;
}

.method-delivery {
  color: #999;
}

.method-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-btn:hover {
  background: rgba(168, 123, 255, 0.2);
}

.icon-btn.delete {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.icon-btn.delete:hover {
  background: rgba(231, 76, 60, 0.2);
}

.icon {
  width: 16px;
  height: 16px;
}

.zone-modal,
.method-modal {
  width: 500px;
}

.zone-form,
.method-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-label.required::after {
  content: ' *';
  color: #e74c3c;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333;
  background: #FFFFFF;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.form-textarea {
  resize: vertical;
  font-family: inherit;
}

.form-hint {
  font-size: 0.75rem;
  color: #999;
  margin-top: 6px;
  margin-bottom: 0;
}

.checkbox-input {
  margin-right: 8px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.btn-primary {
  padding: 12px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 12px 24px;
  background: #FFFFFF;
  color: #666;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

@media (max-width: 992px) {
  .zone-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .zone-actions {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 768px) {
  .settings-actions {
    justify-content: center;
  }

  .methods-table {
    font-size: 0.8125rem;
  }

  .methods-table th,
  .methods-table td {
    padding: 12px 8px;
  }

  .zone-modal,
  .method-modal {
    width: 90%;
    max-width: 500px;
  }
}

@media (max-width: 480px) {
  .zone-details {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }

  .zone-actions,
  .method-actions {
    flex-direction: column;
  }

  .action-btn,
  .icon-btn {
    width: 100%;
    justify-content: center;
  }

  .methods-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .add-method-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
