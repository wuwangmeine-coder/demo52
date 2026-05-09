<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'

const store = useStore()
const router = useRouter()
const route = useRoute()
const message = useMessage()

const activeTab = ref(route.query.tab || 'basic')
const loading = ref(true)
const saving = ref(false)

const tabs = [
  { id: 'stores', label: 'Store List', icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' },
  { id: 'basic', label: 'Basic Info', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { id: 'shipping', label: 'Shipping', icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4' },
  { id: 'payment', label: 'Payment', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  { id: 'financial', label: 'Financial', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
]

const storeInfo = computed(() => store.getters['storeProfile/storeInformation'])
const storeList = computed(() => store.getters['storeProfile/storeList'] || [])
const storeCount = computed(() => store.getters['storeProfile/storeCount'] || 0)
const selectedStoreId = computed(() => {
  if (!route.query.storeId) return null
  const parsed = Number(route.query.storeId)
  return Number.isNaN(parsed) ? null : parsed
})
const selectedStore = computed(() => {
  const activeStoreId = selectedStoreId.value || storeInfo.value?.id
  return storeList.value.find(item => item.id === activeStoreId) || storeInfo.value || null
})

const shopInfo = ref({
  name: '',
  description: '',
  logo: '',
  phone: '',
  email: '',
  address: ''
})

// Sync shopInfo with storeInfo from Vuex
watch(storeInfo, (newInfo) => {
  if (newInfo) {
    shopInfo.value = {
      name: newInfo.name || '',
      description: newInfo.description || '',
      logo: newInfo.logoUrl || '',
      phone: newInfo.phone || '',
      email: newInfo.email || '',
      address: newInfo.address ? `${newInfo.address.street || ''}, ${newInfo.address.city || ''}, ${newInfo.address.state || ''} ${newInfo.address.zip || ''}, ${newInfo.address.country || ''}`.replace(/^, /, '').trim() : ''
    }
  }
}, { immediate: true })

const fetchStoreData = async () => {
  loading.value = true
  try {
    const listResult = await store.dispatch('storeProfile/fetchStoreList')
    if (!listResult.success) {
      throw new Error(listResult.message || 'Failed to load store list')
    }

    const stores = listResult.stores || []
    const targetStoreId = selectedStoreId.value || stores[0]?.id

    if (targetStoreId) {
      await store.dispatch('storeProfile/fetchStoreProfile', targetStoreId)
    } else {
      await store.dispatch('storeProfile/fetchStoreProfile')
    }
  } catch (error) {
    message.error('Failed to load store information')
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStoreData()
})

watch(
  () => route.query.tab,
  (tab) => {
    activeTab.value = tab || 'basic'
  }
)

watch(
  () => route.query.storeId,
  async (newStoreId, oldStoreId) => {
    if (newStoreId === oldStoreId) return
    await fetchStoreData()
  }
)

const shippingTemplates = ref([
  { id: 1, name: 'Standard Shipping', method: 'flat', rate: 5.99, freeThreshold: 50, regions: ['US'] },
  { id: 2, name: 'Express Shipping', method: 'flat', rate: 12.99, freeThreshold: 100, regions: ['US'] },
  { id: 3, name: 'International', method: 'weight', baseRate: 15.99, perKg: 2.50, regions: ['EU', 'ASIA', 'OTHER'] }
])

const paymentGateways = ref([
  { id: 'stripe', name: 'Stripe', icon: '💳', enabled: true, configured: true },
  { id: 'paypal', name: 'PayPal', icon: '🅿️', enabled: true, configured: true },
  { id: 'alipay', name: 'Alipay', icon: '🔵', enabled: false, configured: false },
  { id: 'wechat', name: 'WeChat Pay', icon: '💚', enabled: false, configured: false }
])

const financialData = ref({
  balance: 12580.50,
  pendingSettlement: 2340.00,
  totalWithdrawn: 45000.00,
  bankAccount: {
    bankName: 'Chase Bank',
    accountName: 'Tech Gadgets LLC',
    accountNumber: '****4567'
  }
})

const withdrawalForm = ref({
  amount: '',
  account: ''
})

const transactionHistory = ref([
  { id: 1, date: '2024-10-28', type: 'Order Payment', orderId: 'ORD-2024-001', amount: 156.80, status: 'completed' },
  { id: 2, date: '2024-10-27', type: 'Order Payment', orderId: 'ORD-2024-002', amount: 89.99, status: 'completed' },
  { id: 3, date: '2024-10-26', type: 'Withdrawal', orderId: '-', amount: -5000.00, status: 'completed' },
  { id: 4, date: '2024-10-25', type: 'Refund', orderId: 'ORD-2024-003', amount: -45.00, status: 'completed' },
  { id: 5, date: '2024-10-24', type: 'Order Payment', orderId: 'ORD-2024-004', amount: 245.50, status: 'completed' }
])

const showAddShippingModal = ref(false)
const showWithdrawModal = ref(false)
const showDeleteModal = ref(false)
const deleting = ref(false)

const confirmDeleteStore = async () => {
  if (!selectedStoreId.value && !storeInfo.value?.id) {
    message.error('Please select a store first')
    return
  }

  deleting.value = true
  try {
    const storeIdToDelete = selectedStoreId.value || storeInfo.value?.id
    const result = await store.dispatch('storeProfile/deleteStoreProfile', storeIdToDelete)
    if (result.success) {
      message.success('Store deleted successfully')
      showDeleteModal.value = false
      await fetchStoreData()

      const remainingStores = store.getters['storeProfile/storeList'] || []
      if (remainingStores.length === 0) {
        router.replace({ path: '/merchant/settings', query: {} })
      } else {
        router.replace({
          path: '/merchant/settings',
          query: { tab: 'stores', storeId: String(remainingStores[0].id) }
        })
      }
    } else {
      message.error(result.message || 'Failed to delete store')
    }
  } catch (error) {
    message.error('An error occurred while deleting the store')
    console.error(error)
  } finally {
    deleting.value = false
  }
}

const newShippingTemplate = ref({
  name: '',
  method: 'flat',
  rate: '',
  freeThreshold: '',
  regions: []
})

const saveBasicInfo = async () => {
  if (!storeInfo.value?.id) {
    message.error('Please select a store first')
    return
  }

  saving.value = true
  try {
    // Note: Since address is a complex object in the backend, we only update simple fields here
    // or we'd need to parse the address string back.
    // For simplicity and consistency, we use the same update logic as StoreProfile
    const updateData = {
      ...storeInfo.value,
      name: shopInfo.value.name,
      description: shopInfo.value.description,
      email: shopInfo.value.email,
      phone: shopInfo.value.phone
    }
    
    const result = await store.dispatch('storeProfile/updateStoreProfile', {
      storeId: storeInfo.value.id,
      data: updateData
    })
    if (result.success) {
      message.success('Basic information updated successfully')
    } else {
      message.error(result.message || 'Failed to update basic information')
    }
  } catch (error) {
    message.error('An error occurred while saving')
    console.error(error)
  } finally {
    saving.value = false
  }
}

const togglePaymentGateway = (gateway) => {
  gateway.enabled = !gateway.enabled
}

const configurePaymentGateway = (gateway) => {
  console.log('Configure:', gateway.name)
}

const addShippingTemplate = () => {
  shippingTemplates.value.push({
    id: Date.now(),
    ...newShippingTemplate.value
  })
  newShippingTemplate.value = { name: '', method: 'flat', rate: '', freeThreshold: '', regions: [] }
  showAddShippingModal.value = false
}

const deleteShippingTemplate = (id) => {
  shippingTemplates.value = shippingTemplates.value.filter(t => t.id !== id)
}

const requestWithdrawal = () => {
  console.log('Withdrawal requested:', withdrawalForm.value)
  showWithdrawModal.value = false
  withdrawalForm.value = { amount: '', account: '' }
}

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

const formatStoreDate = (date) => {
  if (!date) return 'Recently created'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const setActiveTab = (tabId) => {
  const nextQuery = { ...route.query, tab: tabId }
  if (tabId === 'stores' && !nextQuery.storeId && storeList.value[0]?.id) {
    nextQuery.storeId = String(storeList.value[0].id)
  }
  router.push({ path: '/merchant/settings', query: nextQuery })
}

const selectStore = (storeId, tabId = activeTab.value) => {
  router.push({
    path: '/merchant/settings',
    query: {
      ...route.query,
      tab: tabId,
      storeId: String(storeId)
    }
  })
}

const manageStore = (storeId) => {
  selectStore(storeId, 'basic')
}
</script>

<template>
  <div class="settings-content">
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading shop settings...</p>
    </div>

    <!-- Empty State: No Store Created -->
    <div v-else-if="!storeInfo || !storeInfo.id" class="empty-store-container">
      <div class="empty-store-content">
        <h1 class="empty-main-title">It seems you haven't set up your store yet.</h1>
        <p class="empty-main-subtitle">Creating your store profile is the first step to listing your products and connecting with customers.</p>
        
        <div class="empty-illustration">
          <img src="/photos/house.png" alt="Store Illustration" class="house-image" />
        </div>
        
        <div class="empty-actions">
          <button class="capsule-btn primary" :disabled="saving" @click="router.push('/merchant/store-creation')">
            Create my first store
          </button>
          <button class="text-link-btn">Explore Templates</button>
        </div>
      </div>
    </div>

    <!-- Existing Settings Content -->
    <template v-else>
      <div class="page-header">
        <h1 class="page-title">Shop Settings</h1>
        <p class="page-subtitle">Manage your store configuration, shipping, and payments</p>
      </div>

      <div class="tabs-container">
        <div class="tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="tab"
            :class="{ active: activeTab === tab.id }"
            @click="setActiveTab(tab.id)"
          >
            <svg class="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="tab.icon" />
            </svg>
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="tab-content">
        <div v-if="activeTab === 'stores'" class="settings-section">
          <div class="section-card">
            <div class="section-header">
              <div>
                <h3 class="section-title">Store List</h3>
                <p class="section-description">Manage all stores created under this merchant account. Maximum 5 stores.</p>
              </div>
              <button
                class="add-btn"
                :disabled="storeCount >= 5"
                @click="router.push('/merchant/store-creation')"
              >
                {{ storeCount >= 5 ? 'Limit Reached' : 'Create Store' }}
              </button>
            </div>

            <div v-if="storeList.length" class="store-list-grid">
              <div
                v-for="merchantStore in storeList"
                :key="merchantStore.id"
                class="store-card"
                :class="{ selected: (selectedStoreId || storeInfo?.id) === merchantStore.id }"
                @click="selectStore(merchantStore.id, 'stores')"
              >
                <div class="store-card-top">
                  <div class="store-card-brand">
                    <img v-if="merchantStore.logoUrl" :src="merchantStore.logoUrl" :alt="merchantStore.name" class="store-card-logo" />
                    <div v-else class="store-card-logo placeholder">{{ merchantStore.name?.charAt(0) || 'S' }}</div>
                    <div>
                      <h4 class="store-card-title">{{ merchantStore.name }}</h4>
                      <p class="store-card-meta">{{ merchantStore.category || 'Uncategorized' }} · {{ formatStoreDate(merchantStore.createdAt) }}</p>
                    </div>
                  </div>
                  <span class="store-status-badge">{{ merchantStore.status || 'ACTIVE' }}</span>
                </div>

                <p class="store-card-description">{{ merchantStore.description || 'No description added yet.' }}</p>

                <div class="store-card-footer">
                  <span class="store-card-subdomain">{{ merchantStore.subdomain ? `${merchantStore.subdomain}.epitome.shop` : 'No subdomain yet' }}</span>
                  <button class="manage-btn" @click.stop="manageStore(merchantStore.id)">Basic Info</button>
                </div>
              </div>
            </div>

            <div v-else class="store-list-empty">
              <p>No stores created yet.</p>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'basic'" class="settings-section">
          <div class="section-card">
            <div class="section-header basic-info-header">
              <div>
                <h3 class="section-title">Basic Information</h3>
                <p class="section-description">Editing: {{ selectedStore?.name || storeInfo?.name || 'Current Store' }}</p>
              </div>
              <button class="secondary-btn" @click="setActiveTab('stores')">Back To Store List</button>
            </div>
            
            <div class="form-grid">
              <div class="form-group full-width">
                <label>Shop Name</label>
                <input v-model="shopInfo.name" type="text" placeholder="Enter shop name" />
              </div>
              
              <div class="form-group full-width">
                <label>Shop Description</label>
                <textarea v-model="shopInfo.description" rows="4" placeholder="Describe your shop..."></textarea>
              </div>
              
              <div class="form-group">
                <label>Shop Logo</label>
                <div class="logo-upload">
                  <img v-if="shopInfo.logo" :src="shopInfo.logo" alt="Shop Logo" class="logo-preview" />
                  <div v-else class="logo-preview" style="display:flex; align-items:center; justify-content:center; background:#f0f0f0; color:#999; font-size:12px;">No Logo</div>
                  <button class="upload-btn">Change Logo</button>
                </div>
              </div>
              
              <div class="form-group">
                <label>Contact Phone</label>
                <input v-model="shopInfo.phone" type="tel" placeholder="Enter phone number" />
              </div>
              
              <div class="form-group">
                <label>Contact Email</label>
                <input v-model="shopInfo.email" type="email" placeholder="Enter email" />
              </div>
              
              <div class="form-group full-width">
                <label>Business Address</label>
                <input v-model="shopInfo.address" type="text" placeholder="Enter address" />
              </div>
            </div>
            
            <div class="form-actions">
              <button class="save-btn" :disabled="saving" @click="saveBasicInfo">
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </div>
          
          <!-- Danger Zone -->
          <div class="section-card danger-zone" style="margin-top: 24px; border: 1px solid #fca5a5; background-color: #fef2f2;">
            <h3 class="section-title" style="color: #dc2626;">Danger Zone</h3>
            <p class="section-description" style="color: #991b1b; margin-bottom: 16px;">Once you delete a store, there is no going back. Please be certain.</p>
            <button class="delete-store-btn" @click="showDeleteModal = true">
              Delete Store
            </button>
          </div>
        </div>

        <div v-if="activeTab === 'shipping'" class="settings-section">
          <div class="section-card">
            <div class="section-header">
              <h3 class="section-title">Shipping Templates</h3>
              <button class="add-btn" @click="showAddShippingModal = true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Template
              </button>
            </div>
            
            <div class="shipping-list">
              <div v-for="template in shippingTemplates" :key="template.id" class="shipping-item">
                <div class="shipping-info">
                  <h4 class="shipping-name">{{ template.name }}</h4>
                  <div class="shipping-details">
                    <span class="shipping-method">{{ template.method === 'flat' ? 'Flat Rate' : 'By Weight' }}</span>
                    <span class="shipping-rate">${{ template.rate }}{{ template.method === 'weight' ? '/kg' : '' }}</span>
                    <span v-if="template.freeThreshold" class="shipping-free">Free over ${{ template.freeThreshold }}</span>
                  </div>
                </div>
                <div class="shipping-actions">
                  <button class="action-btn edit">Edit</button>
                  <button class="action-btn delete" @click="deleteShippingTemplate(template.id)">Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'payment'" class="settings-section">
          <div class="section-card">
            <h3 class="section-title">Payment Gateways</h3>
            <p class="section-description">Enable and configure payment methods for your store</p>
            
            <div class="payment-list">
              <div v-for="gateway in paymentGateways" :key="gateway.id" class="payment-item">
                <div class="payment-info">
                  <span class="payment-icon">{{ gateway.icon }}</span>
                  <div class="payment-details">
                    <h4 class="payment-name">{{ gateway.name }}</h4>
                    <span :class="['payment-status', gateway.configured ? 'configured' : 'not-configured']">
                      {{ gateway.configured ? 'Configured' : 'Not Configured' }}
                    </span>
                  </div>
                </div>
                <div class="payment-actions">
                  <label class="toggle">
                    <input type="checkbox" :checked="gateway.enabled" @change="togglePaymentGateway(gateway)" />
                    <span class="toggle-slider"></span>
                  </label>
                  <button class="config-btn" @click="configurePaymentGateway(gateway)">
                    Configure
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'financial'" class="settings-section">
          <div class="financial-overview">
            <div class="balance-card">
              <div class="balance-label">Current Balance</div>
              <div class="balance-value">{{ formatCurrency(financialData.balance) }}</div>
              <button class="withdraw-btn" @click="showWithdrawModal = true">
                Request Withdrawal
              </button>
            </div>
            
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-label">Pending Settlement</div>
                <div class="stat-value">{{ formatCurrency(financialData.pendingSettlement) }}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Total Withdrawn</div>
                <div class="stat-value">{{ formatCurrency(financialData.totalWithdrawn) }}</div>
              </div>
            </div>
          </div>
          
          <div class="section-card">
            <h3 class="section-title">Bank Account</h3>
            <div class="bank-info">
              <div class="bank-detail">
                <span class="bank-label">Bank Name</span>
                <span class="bank-value">{{ financialData.bankAccount.bankName }}</span>
              </div>
              <div class="bank-detail">
                <span class="bank-label">Account Name</span>
                <span class="bank-value">{{ financialData.bankAccount.accountName }}</span>
              </div>
              <div class="bank-detail">
                <span class="bank-label">Account Number</span>
                <span class="bank-value">{{ financialData.bankAccount.accountNumber }}</span>
              </div>
            </div>
            <button class="manage-btn">Manage Bank Accounts</button>
          </div>
          
          <div class="section-card">
            <h3 class="section-title">Transaction History</h3>
            <div class="transaction-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Order ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="tx in transactionHistory" :key="tx.id">
                    <td>{{ tx.date }}</td>
                    <td>{{ tx.type }}</td>
                    <td>{{ tx.orderId }}</td>
                    <td :class="['amount', tx.amount >= 0 ? 'positive' : 'negative']">
                      {{ tx.amount >= 0 ? '+' : '' }}{{ formatCurrency(tx.amount) }}
                    </td>
                    <td>
                      <span class="status-badge">{{ tx.status }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div v-if="showAddShippingModal" class="modal-overlay" @click="showAddShippingModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Add Shipping Template</h3>
          <button class="close-btn" @click="showAddShippingModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Template Name</label>
            <input v-model="newShippingTemplate.name" type="text" placeholder="e.g., Standard Shipping" />
          </div>
          <div class="form-group">
            <label>Calculation Method</label>
            <select v-model="newShippingTemplate.method">
              <option value="flat">Flat Rate</option>
              <option value="weight">By Weight</option>
            </select>
          </div>
          <div class="form-group">
            <label>Rate ($)</label>
            <input v-model="newShippingTemplate.rate" type="number" placeholder="Enter rate" />
          </div>
          <div class="form-group">
            <label>Free Shipping Threshold ($)</label>
            <input v-model="newShippingTemplate.freeThreshold" type="number" placeholder="Optional" />
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showAddShippingModal = false">Cancel</button>
          <button class="submit-btn" @click="addShippingTemplate">Add Template</button>
        </div>
      </div>
    </div>

    <div v-if="showWithdrawModal" class="modal-overlay" @click="showWithdrawModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Request Withdrawal</h3>
          <button class="close-btn" @click="showWithdrawModal = false">×</button>
        </div>
        <div class="modal-body">
          <div class="available-balance">
            <span class="balance-label">Available Balance:</span>
            <span class="balance-amount">{{ formatCurrency(financialData.balance) }}</span>
          </div>
          <div class="form-group">
            <label>Withdrawal Amount</label>
            <input v-model="withdrawalForm.amount" type="number" placeholder="Enter amount" />
          </div>
          <div class="form-group">
            <label>Withdrawal Account</label>
            <select v-model="withdrawalForm.account">
              <option value="">Select account</option>
              <option value="bank">Bank Account (****4567)</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showWithdrawModal = false">Cancel</button>
          <button class="submit-btn" @click="requestWithdrawal">Submit Request</button>
        </div>
      </div>
    </div>

    <!-- Delete Store Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3 style="color: #dc2626;">Delete Store</h3>
          <button class="close-btn" @click="showDeleteModal = false">×</button>
        </div>
        <div class="modal-body">
          <p style="color: #333; line-height: 1.5;">Are you sure you want to delete your store? This action cannot be undone and all your store data will be permanently removed.</p>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showDeleteModal = false" :disabled="deleting">Cancel</button>
          <button class="submit-btn" style="background-color: #dc2626;" @click="confirmDeleteStore" :disabled="deleting">
            {{ deleting ? 'Deleting...' : 'Yes, Delete Store' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.delete-store-btn {
  padding: 10px 24px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: #dc2626;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-store-btn:hover {
  background: #b91c1c;
}
.settings-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Settings cards with background */
.settings-card,
.settings-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
}

/* Empty Store State */
.empty-store-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 600px;
  padding: 60px 20px;
  background-color: #fff;
}

.empty-store-content {
  max-width: 800px;
  width: 100%;
  text-align: center;
}

.empty-main-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 12px 0;
}

.empty-main-subtitle {
  font-size: 1.125rem;
  color: #666;
  margin: 0 0 48px 0;
}

.empty-illustration {
  margin-bottom: 40px;
}

.house-image {
  max-width: 300px;
  height: auto;
  display: block;
  margin: 0 auto;
}

.empty-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.capsule-btn {
  padding: 14px 40px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.capsule-btn.primary {
  background: #A87BFF;
  color: #fff;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
}

.capsule-btn.primary:hover:not(:disabled) {
  background: #9668e8;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(168, 123, 255, 0.4);
}

.text-link-btn {
  background: none;
  border: none;
  color: #333;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  padding: 8px 16px;
}

.text-link-btn:hover {
  color: #A87BFF;
}

.create-store-modal {
  max-width: 500px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  gap: 16px;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(168, 123, 255, 0.1);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.tabs-container {
  background: #fff;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.tabs {
  display: flex;
  gap: 4px;
}

.tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab:hover {
  background: #f5f5f5;
  color: #333;
}

.tab.active {
  background: #A87BFF;
  color: #fff;
}

.tab-icon {
  width: 18px;
  height: 18px;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.store-list-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.store-card {
  border: 1px solid #ebe5f4;
  border-radius: 12px;
  padding: 20px;
  background: #faf8ff;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: all 0.2s ease;
}

.store-card.selected {
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.12);
  background: #fff;
}

.store-card-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.store-card-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.store-card-logo {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  object-fit: cover;
  background: #f3efff;
}

.store-card-logo.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #A87BFF;
  font-size: 1.25rem;
  font-weight: 700;
}

.store-card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.store-card-meta {
  font-size: 0.8125rem;
  color: #666;
  margin: 0;
}

.store-status-badge {
  display: inline-flex;
  align-items: center;
  height: fit-content;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  font-size: 0.75rem;
  font-weight: 600;
}

.store-card-description {
  font-size: 0.875rem;
  color: #4b5563;
  margin: 0;
  min-height: 42px;
}

.store-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.store-card-subdomain {
  font-size: 0.8125rem;
  color: #7c3aed;
  word-break: break-all;
}

.store-list-empty {
  padding: 32px 0 8px;
  text-align: center;
  color: #666;
}

.section-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.basic-info-header {
  align-items: flex-start;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.section-description {
  font-size: 0.8125rem;
  color: #666;
  margin: 0 0 20px 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 12px;
  font-size: 0.875rem;
  color: #333;
  background: #fafafa;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  outline: none;
  transition: all 0.2s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #A87BFF;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.form-group textarea {
  resize: vertical;
}

.logo-upload {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-preview {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  border: 2px solid #f0f0f0;
}

.upload-btn {
  padding: 8px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.upload-btn:hover {
  background: rgba(168, 123, 255, 0.2);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.save-btn {
  padding: 10px 24px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-btn:hover:not(:disabled) {
  background: #9668e8;
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-btn:hover {
  background: #9668e8;
}

.add-btn svg {
  width: 16px;
  height: 16px;
}

.shipping-list,
.payment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.shipping-item,
.payment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.shipping-item:hover,
.payment-item:hover {
  background: #f5f5f5;
}

.shipping-info,
.payment-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.shipping-name,
.payment-name {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.shipping-details {
  display: flex;
  gap: 12px;
  font-size: 0.75rem;
  color: #666;
}

.shipping-method {
  color: #A87BFF;
}

.shipping-rate {
  font-weight: 600;
}

.shipping-free {
  color: #10b981;
}

.shipping-actions,
.payment-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  padding: 6px 12px;
  font-size: 0.75rem;
  font-weight: 500;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn.edit {
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
}

.action-btn.edit:hover {
  background: rgba(168, 123, 255, 0.2);
}

.action-btn.delete {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

.action-btn.delete:hover {
  background: rgba(239, 68, 68, 0.2);
}

.payment-info {
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.payment-icon {
  font-size: 1.5rem;
}

.payment-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.payment-status {
  font-size: 0.6875rem;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
}

.payment-status.configured {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.payment-status.not-configured {
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.1);
}

.toggle {
  position: relative;
  width: 44px;
  height: 24px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.3s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

.toggle input:checked + .toggle-slider {
  background-color: #A87BFF;
}

.toggle input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.config-btn {
  padding: 6px 12px;
  font-size: 0.75rem;
  font-weight: 500;
  color: #666;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.config-btn:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

.financial-overview {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 24px;
}

.balance-card {
  background: linear-gradient(135deg, #A87BFF 0%, #9B6BFF 100%);
  border-radius: 8px;
  padding: 24px;
  color: #fff;
}

.balance-label {
  font-size: 0.875rem;
  opacity: 0.9;
  margin-bottom: 8px;
}

.balance-value {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.withdraw-btn {
  width: 100%;
  padding: 10px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #A87BFF;
  background: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.withdraw-btn:hover {
  background: #f9f9f9;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.stat-label {
  font-size: 0.75rem;
  color: #999;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.bank-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.bank-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bank-label {
  font-size: 0.75rem;
  color: #999;
}

.bank-value {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #333;
}

.manage-btn {
  padding: 8px 16px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.manage-btn:hover {
  background: rgba(168, 123, 255, 0.2);
}

.secondary-btn {
  padding: 8px 16px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #7c3aed;
  background: #f3efff;
  border: 1px solid #e9ddff;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.secondary-btn:hover {
  background: #ede5ff;
}

.add-btn:disabled,
.manage-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.transaction-table {
  overflow-x: auto;
}

.transaction-table table {
  width: 100%;
  border-collapse: collapse;
}

.transaction-table th,
.transaction-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.transaction-table th {
  font-size: 0.75rem;
  font-weight: 600;
  color: #999;
  text-transform: uppercase;
  background: #fafafa;
}

.transaction-table td {
  font-size: 0.875rem;
  color: #333;
}

.amount.positive {
  color: #10b981;
  font-weight: 600;
}

.amount.negative {
  color: #ef4444;
  font-weight: 600;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 10px;
  text-transform: capitalize;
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
}

.modal {
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  font-size: 1.5rem;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.15s ease;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 24px;
}

.modal-body .form-group {
  margin-bottom: 16px;
}

.modal-body .form-group:last-child {
  margin-bottom: 0;
}

.available-balance {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f5f5;
  border-radius: 6px;
  margin-bottom: 16px;
}

.balance-label {
  font-size: 0.875rem;
  color: #666;
}

.balance-amount {
  font-size: 1.125rem;
  font-weight: 700;
  color: #A87BFF;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

.cancel-btn {
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #f5f5f5;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.cancel-btn:hover {
  background: #eee;
}

.submit-btn {
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.submit-btn:hover {
  background: #9668e8;
}

@media (max-width: 1024px) {
  .financial-overview {
    grid-template-columns: 1fr;
  }

  .bank-info {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .tabs {
    flex-wrap: wrap;
  }

  .tab {
    flex: 1;
    min-width: 120px;
    justify-content: center;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .shipping-item,
  .payment-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .shipping-actions,
  .payment-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
