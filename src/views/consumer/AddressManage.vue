<template>
  <div class="address-manage-page">
    <div class="content-wrapper">
      <div class="content-header">
        <h1 class="page-title">Address Management</h1>
        <button class="add-btn" @click="openAddModal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add New Address
        </button>
      </div>

      <div v-if="addresses.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <h3>No shipping addresses saved yet</h3>
        <p>Add an address to make checkout faster</p>
        <button class="add-btn primary" @click="openAddModal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add New Address
        </button>
      </div>

      <div v-else class="address-list">
        <div
          v-for="address in addresses"
          :key="address.id"
          class="address-card"
          :class="{ 'is-default': address.isDefault }"
        >
          <div class="card-header">
            <div class="recipient-info">
              <span class="recipient-name">{{ address.name }}</span>
              <span v-if="address.isDefault" class="default-badge">Default</span>
            </div>
          </div>

          <div class="card-body">
            <p class="phone-number">{{ address.phone }}</p>
            <p class="full-address">{{ getFullAddress(address) }}</p>
          </div>

          <div class="card-actions">
            <button class="action-btn edit" @click="openEditModal(address)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit
            </button>
            <button
              v-if="!address.isDefault"
              class="action-btn default"
              @click="setAsDefault(address)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              Set as Default
            </button>
            <button class="action-btn delete" @click="openDeleteConfirm(address)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ editingAddress ? 'Edit Address' : 'Add New Address' }}</h3>
          <button class="modal-close" @click="closeModal">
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
                v-model="formData.name"
                class="form-input"
                placeholder="Enter recipient name"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Phone Number *</label>
              <input
                type="tel"
                v-model="formData.phone"
                class="form-input"
                :class="{ 'has-error': phoneError }"
                placeholder="Enter phone number"
              />
              <span v-if="phoneError" class="error-text">{{ phoneError }}</span>
            </div>

            <div class="form-group">
              <label class="form-label">Country/Region *</label>
              <select v-model="formData.country" class="form-select">
                <option value="">Select country</option>
                <option v-for="country in countries" :key="country" :value="country">
                  {{ country }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Province/State *</label>
              <select
                v-model="formData.province"
                class="form-select"
                :disabled="!formData.country"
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
                v-model="formData.city"
                class="form-input"
                placeholder="Enter city"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Postal Code *</label>
              <input
                type="text"
                v-model="formData.postalCode"
                class="form-input"
                placeholder="Enter postal code"
              />
            </div>

            <div class="form-group full-width">
              <label class="form-label">Address Line 1 *</label>
              <input
                type="text"
                v-model="formData.address1"
                class="form-input"
                placeholder="Street address, P.O. box"
              />
            </div>

            <div class="form-group full-width">
              <label class="form-label">Address Line 2</label>
              <input
                type="text"
                v-model="formData.address2"
                class="form-input"
                placeholder="Apartment, suite, unit, building (optional)"
              />
            </div>
          </div>

          <label class="checkbox-label">
            <input type="checkbox" v-model="formData.isDefault" />
            <span class="checkbox-custom"></span>
            Set as default address
          </label>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">Cancel</button>
          <button
            class="btn btn-primary"
            :disabled="!isFormValid"
            @click="handleSave"
          >
            {{ editingAddress ? 'Update Address' : 'Save Address' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="closeDeleteConfirm">
      <div class="confirm-modal">
        <div class="confirm-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h3>Delete Address</h3>
        <p>Are you sure you want to delete this address? This action cannot be undone.</p>
        <div class="confirm-actions">
          <button class="btn btn-secondary" @click="closeDeleteConfirm">Cancel</button>
          <button class="btn btn-danger" @click="handleDelete">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

const currentUser = computed(() => store.getters['auth/currentUser'])
const username = computed(() => currentUser.value?.nickname || 'user')

const addresses = ref([])
const showModal = ref(false)
const showDeleteConfirm = ref(false)
const editingAddress = ref(null)
const deletingAddress = ref(null)

const formData = ref({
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

const provincesByCountry = ref({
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

const availableProvinces = computed(() => {
  return provincesByCountry.value[formData.value.country] || []
})

const phoneError = computed(() => {
  if (!formData.value.phone) return ''
  const phoneRegex = /^[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/
  return phoneRegex.test(formData.value.phone) ? '' : 'Please enter a valid phone number'
})

const isFormValid = computed(() => {
  return formData.value.name &&
    formData.value.phone &&
    !phoneError.value &&
    formData.value.country &&
    formData.value.province &&
    formData.value.city &&
    formData.value.address1 &&
    formData.value.postalCode
})

const loadAddresses = () => {
  const saved = localStorage.getItem('user_addresses')
  if (saved) {
    addresses.value = JSON.parse(saved)
  } else {
    addresses.value = [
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
    ]
    saveAddresses()
  }
}

const saveAddresses = () => {
  localStorage.setItem('user_addresses', JSON.stringify(addresses.value))
}

const openAddModal = () => {
  editingAddress.value = null
  formData.value = {
    name: '',
    phone: '',
    country: '',
    province: '',
    city: '',
    address1: '',
    address2: '',
    postalCode: '',
    isDefault: addresses.value.length === 0
  }
  showModal.value = true
}

const openEditModal = (address) => {
  editingAddress.value = address
  formData.value = { ...address }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingAddress.value = null
}

const handleSave = () => {
  if (!isFormValid.value) return

  if (formData.value.isDefault) {
    addresses.value.forEach(addr => {
      addr.isDefault = false
    })
  }

  if (editingAddress.value) {
    const index = addresses.value.findIndex(addr => addr.id === editingAddress.value.id)
    if (index > -1) {
      addresses.value[index] = { ...formData.value, id: editingAddress.value.id }
    }
  } else {
    const newId = Math.max(...addresses.value.map(a => a.id), 0) + 1
    addresses.value.push({
      ...formData.value,
      id: newId
    })
  }

  saveAddresses()
  closeModal()
}

const openDeleteConfirm = (address) => {
  deletingAddress.value = address
  showDeleteConfirm.value = true
}

const closeDeleteConfirm = () => {
  showDeleteConfirm.value = false
  deletingAddress.value = null
}

const handleDelete = () => {
  if (!deletingAddress.value) return

  const index = addresses.value.findIndex(addr => addr.id === deletingAddress.value.id)
  if (index > -1) {
    const wasDefault = addresses.value[index].isDefault
    addresses.value.splice(index, 1)

    if (wasDefault && addresses.value.length > 0) {
      addresses.value[0].isDefault = true
    }
  }

  saveAddresses()
  closeDeleteConfirm()
}

const setAsDefault = (address) => {
  addresses.value.forEach(addr => {
    addr.isDefault = addr.id === address.id
  })
  saveAddresses()
}

const getFullAddress = (address) => {
  const parts = [
    address.address1,
    address.address2,
    address.city,
    address.province,
    address.country,
    address.postalCode
  ].filter(Boolean)
  return parts.join(', ')
}

onMounted(() => {
  loadAddresses()
})
</script>

<style scoped>
.address-manage-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.content-wrapper {
  max-width: 1000px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #A87BFF;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

.add-btn svg {
  width: 18px;
  height: 18px;
}

.add-btn.primary {
  padding: 12px 24px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 50%;
  margin-bottom: 24px;
}

.empty-icon svg {
  width: 40px;
  height: 40px;
  color: #999;
}

.empty-state h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px;
}

.empty-state p {
  font-size: 0.875rem;
  color: #666;
  margin: 0 0 24px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-card {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  transition: all 0.2s ease;
}

.address-card:hover {
  border-color: #d1d5db;
}

.address-card.is-default {
  border-color: #A87BFF;
  background: rgba(168, 123, 255, 0.02);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.recipient-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.recipient-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
}

.default-badge {
  font-size: 0.75rem;
  font-weight: 600;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
  padding: 4px 10px;
  border-radius: 4px;
}

.card-body {
  margin-bottom: 16px;
}

.phone-number {
  font-size: 0.875rem;
  color: #666;
  margin: 0 0 8px;
}

.full-address {
  font-size: 0.9375rem;
  color: #4b5563;
  margin: 0;
  line-height: 1.5;
}

.card-actions {
  display: flex;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

.action-btn.edit {
  color: #4b5563;
}

.action-btn.edit:hover {
  background: #f3f4f6;
  border-color: #d1d5db;
}

.action-btn.default {
  color: #A87BFF;
  border-color: rgba(168, 123, 255, 0.3);
}

.action-btn.default:hover {
  background: rgba(168, 123, 255, 0.08);
  border-color: #A87BFF;
}

.action-btn.delete {
  color: #ef4444;
  border-color: rgba(239, 68, 68, 0.3);
}

.action-btn.delete:hover {
  background: #fef2f2;
  border-color: #ef4444;
}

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

.form-input.has-error {
  border-color: #ef4444;
}

.form-input.has-error:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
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

.error-text {
  font-size: 0.75rem;
  color: #ef4444;
}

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

.btn-primary {
  background: #A87BFF;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #9668e8;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

.confirm-modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.confirm-icon {
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fef2f2;
  border-radius: 50%;
  margin: 0 auto 20px;
}

.confirm-icon svg {
  width: 28px;
  height: 28px;
  color: #ef4444;
}

.confirm-modal h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px;
}

.confirm-modal p {
  font-size: 0.875rem;
  color: #666;
  margin: 0 0 24px;
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.confirm-actions .btn {
  flex: 1;
}

@media (max-width: 768px) {
  .content-wrapper {
    padding: 20px;
  }

  .content-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .add-btn {
    width: 100%;
    justify-content: center;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: span 1;
  }

  .card-actions {
    flex-wrap: wrap;
  }

  .action-btn {
    flex: 1;
    justify-content: center;
    min-width: 100px;
  }
}
</style>
