<template>
  <div class="payment-settings-content">
    <div class="page-header">
      <div class="breadcrumb">
        <router-link to="/merchant/dashboard" class="breadcrumb-link">Dashboard</router-link>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-current">Payment Settings</span>
      </div>
      <h1 class="page-title">Payment Settings</h1>
      <p class="page-subtitle">Configure and manage your payment methods</p>
    </div>

    <div class="settings-grid">
      <div class="main-content">
        <section class="payment-methods-section">
          <div class="section-header">
            <h2 class="section-title">Payment Methods</h2>
            <p class="section-description">Enable and configure payment options for your customers</p>
          </div>

          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading payment methods...</p>
          </div>

          <div v-else-if="error" class="error-state">
            <p>{{ error }}</p>
            <button class="retry-btn" @click="loadPaymentMethods">Retry</button>
          </div>

          <div v-else class="payment-methods-grid">
            <div
              v-for="method in paymentMethods"
              :key="method.id"
              class="payment-method-card"
              :class="{ 'is-disabled': !method.enabled }"
            >
              <div class="card-top">
                <div class="method-logo">
                  <component :is="getPaymentIcon(method.name)" />
                </div>
                <n-switch
                  v-model:value="method.enabled"
                  class="method-toggle"
                  :loading="toggleLoading === method.id"
                  @update:value="toggleMethodStatus(method)"
                />
              </div>

              <div class="card-body">
                <h3 class="method-name">{{ method.name }}</h3>
                <p class="method-description">{{ getMethodDescription(method.name) }}</p>
                <div class="method-fee">
                  <span class="fee-label">Transaction Fee:</span>
                  <span class="fee-value">{{ getFeeDisplay(method.transactionFee) }}</span>
                </div>
              </div>

              <div class="card-footer">
                <button class="configure-btn" @click="openConfigModal(method)">
                  <svg class="config-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Configure
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div class="sidebar-content">
        <section class="payment-overview-section">
          <div class="section-header">
            <h2 class="section-title">Payment Overview</h2>
          </div>

          <div v-if="overviewLoading" class="loading-state">
            <div class="loading-spinner"></div>
          </div>

          <div v-else class="overview-cards">
            <div class="overview-card">
              <div class="overview-icon total-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div class="overview-info">
                <span class="overview-label">Total Transactions</span>
                <span class="overview-value">{{ overview.totalTransactions }}</span>
              </div>
            </div>

            <div class="overview-card">
              <div class="overview-icon volume-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div class="overview-info">
                <span class="overview-label">Total Volume</span>
                <span class="overview-value">${{ overview.totalVolume.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
              </div>
            </div>

            <div class="overview-card">
              <div class="overview-icon popular-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div class="overview-info">
                <span class="overview-label">Most Used Method</span>
                <span class="overview-value popular">{{ overview.mostUsedMethod }}</span>
              </div>
            </div>

            <div class="overview-card">
              <div class="overview-icon fee-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </div>
              <div class="overview-info">
                <span class="overview-label">Avg Transaction Fee</span>
                <span class="overview-value">{{ overview.avgFee }}%</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <n-modal
      v-model:show="showConfigModal"
      class="config-modal"
      preset="card"
      :title="`Configure ${selectedMethod?.name || 'Payment Method'}`"
      :closable="true"
      :mask-closable="false"
      @after-leave="handleModalClose"
    >
      <div v-if="selectedMethod" class="modal-content">
        <div class="form-section">
          <div class="form-group">
            <label class="form-label">Status</label>
            <div class="toggle-row">
              <n-switch v-model:value="configForm.enabled" />
              <span class="toggle-label">{{ configForm.enabled ? 'Enabled' : 'Disabled' }}</span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Display Name</label>
            <input
              type="text"
              class="form-input"
              v-model="configForm.displayName"
              placeholder="Enter display name"
            />
          </div>

          <div v-if="selectedMethod.type === 'card' || selectedMethod.type === 'digital_wallet'" class="form-group">
            <label class="form-label">
              {{ selectedMethod.name === 'PayPal' ? 'Client ID' : 'API Key' }}
              <span class="required">*</span>
            </label>
            <div class="input-with-toggle">
              <input
                type="text"
                class="form-input"
                v-model="configForm.apiKey"
                :type="showApiKey ? 'text' : 'password'"
                :placeholder="selectedMethod.name === 'PayPal' ? 'Enter Client ID' : 'Enter API Key'"
              />
              <button type="button" class="toggle-visibility-btn" @click="showApiKey = !showApiKey">
                <svg v-if="showApiKey" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div v-if="selectedMethod.type === 'card' || selectedMethod.type === 'digital_wallet'" class="form-group">
            <label class="form-label">
              {{ selectedMethod.name === 'PayPal' ? 'Client Secret' : 'API Secret' }}
              <span class="required">*</span>
            </label>
            <div class="input-with-toggle">
              <input
                type="text"
                class="form-input"
                v-model="configForm.apiSecret"
                :type="showApiSecret ? 'text' : 'password'"
                :placeholder="selectedMethod.name === 'PayPal' ? 'Enter Client Secret' : 'Enter API Secret'"
              />
              <button type="button" class="toggle-visibility-btn" @click="showApiSecret = !showApiSecret">
                <svg v-if="showApiSecret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Webhook URL</label>
            <div class="webhook-row">
              <input
                type="text"
                class="form-input webhook-input"
                v-model="configForm.webhookUrl"
                readonly
              />
              <button type="button" class="copy-btn" @click="copyWebhookUrl">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy
              </button>
            </div>
            <p class="webhook-hint">Auto-generated webhook URL for payment notifications</p>
          </div>

          <div class="form-group">
            <label class="form-label">Transaction Fee</label>
            <div class="fee-display">
              <span class="fee-percentage">{{ getFeeDisplay(selectedMethod.transactionFee) }}</span>
              <span class="fee-note">per transaction</span>
            </div>
          </div>
        </div>

        <div v-if="configError" class="form-error">
          {{ configError }}
        </div>
      </div>

      <template #footer>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showConfigModal = false">Cancel</button>
          <button class="save-btn" @click="saveConfiguration" :disabled="saving">
            {{ saving ? 'Saving...' : 'Save Configuration' }}
          </button>
        </div>
      </template>
    </n-modal>

    <n-message-provider>
      <div ref="messageContainer"></div>
    </n-message-provider>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { NModal, NSwitch, NMessageProvider } from 'naive-ui'

const store = useStore()
const router = useRouter()

const loading = ref(false)
const error = ref(null)
const overviewLoading = ref(false)
const toggleLoading = ref(null)

const showConfigModal = ref(false)
const selectedMethod = ref(null)
const saving = ref(false)
const configError = ref(null)
const showApiKey = ref(false)
const showApiSecret = ref(false)

const configForm = ref({
  enabled: false,
  displayName: '',
  apiKey: '',
  apiSecret: '',
  webhookUrl: ''
})

const overview = ref({
  totalTransactions: 0,
  totalVolume: 0,
  mostUsedMethod: '',
  avgFee: 0
})

const paymentMethods = computed(() => {
  return store.getters['payments/paymentMethodsList'] || []
})

const enabledMethods = computed(() => {
  return store.getters['payments/enabledPaymentMethods'] || []
})

const getPaymentIcon = (name) => {
  const icons = {
    'Credit Card': {
      render() {
        return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
          h('rect', { x: '1', y: '4', width: '22', height: '16', rx: '2', ry: '2' }),
          h('line', { x1: '1', y1: '10', x2: '23', y2: '10' })
        ])
      }
    },
    'PayPal': {
      render() {
        return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
          h('path', { d: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' })
        ])
      }
    },
    'Bank Transfer': {
      render() {
        return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
          h('line', { x1: '12', y1: '1', x2: '12', y2: '23' }),
          h('path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
        ])
      }
    },
    'Apple Pay': {
      render() {
        return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
          h('rect', { x: '5', y: '2', width: '14', height: '20', rx: '2', ry: '2' }),
          h('line', { x1: '12', y1: '18', x2: '12', y2: '18' })
        ])
      }
    },
    'Google Pay': {
      render() {
        return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
          h('rect', { x: '2', y: '5', width: '20', height: '14', rx: '2' }),
          h('line', { x1: '2', y1: '10', x2: '22', y2: '10' })
        ])
      }
    }
  }
  return icons[name] || icons['Credit Card']
}

const getMethodDescription = (name) => {
  const descriptions = {
    'Credit Card': 'Accept Visa, Mastercard, Amex, and Discover',
    'PayPal': 'Let customers pay with their PayPal account',
    'Bank Transfer': 'Direct bank transfer payments',
    'Apple Pay': 'Fast and secure Apple Pay checkout',
    'Google Pay': 'Quick Google Pay payments'
  }
  return descriptions[name] || 'Payment method'
}

const getFeeDisplay = (fee) => {
  if (fee.percentage === 0 && fee.fixed === 0) {
    return 'Free'
  }
  const parts = []
  if (fee.percentage > 0) {
    parts.push(`${fee.percentage}%`)
  }
  if (fee.fixed > 0) {
    parts.push(`$${fee.fixed}`)
  }
  return parts.join(' + ')
}

const loadPaymentMethods = async () => {
  loading.value = true
  error.value = null
  
  const result = await store.dispatch('payments/fetchPaymentMethods')
  
  loading.value = false
  
  if (!result.success) {
    error.value = result.message || 'Failed to load payment methods'
  }
}

const loadOverview = async () => {
  overviewLoading.value = true
  
  const methods = paymentMethods.value
  
  const totalTransactions = 1247
  const totalVolume = 125840.50
  const mostUsedMethod = 'Credit Card'
  const avgFee = 2.45
  
  overview.value = {
    totalTransactions,
    totalVolume,
    mostUsedMethod,
    avgFee
  }
  
  overviewLoading.value = false
}

const toggleMethodStatus = async (method) => {
  toggleLoading.value = method.id
  
  const result = await store.dispatch('payments/togglePaymentMethod', method.id)
  
  toggleLoading.value = null
  
  if (result.success) {
    showMessage(
      'success',
      `${method.name} ${method.enabled ? 'enabled' : 'disabled'} successfully`
    )
  } else {
    showMessage('error', result.message || 'Failed to update payment method')
    method.enabled = !method.enabled
  }
}

const openConfigModal = (method) => {
  selectedMethod.value = method
  configForm.value = {
    enabled: method.enabled,
    displayName: method.name,
    apiKey: method.configuration?.apiKey || method.configuration?.clientId || '',
    apiSecret: method.configuration?.apiSecret || method.configuration?.clientSecret || '',
    webhookUrl: method.configuration?.webhookUrl || `https://store.example.com/webhooks/${method.id.toLowerCase()}`
  }
  showConfigModal.value = true
  configError.value = null
  showApiKey.value = false
  showApiSecret.value = false
}

const handleModalClose = () => {
  selectedMethod.value = null
  configForm.value = {
    enabled: false,
    displayName: '',
    apiKey: '',
    apiSecret: '',
    webhookUrl: ''
  }
  configError.value = null
  showApiKey.value = false
  showApiSecret.value = false
}

const copyWebhookUrl = async () => {
  try {
    await navigator.clipboard.writeText(configForm.value.webhookUrl)
    showMessage('success', 'Webhook URL copied to clipboard')
  } catch (err) {
    showMessage('error', 'Failed to copy webhook URL')
  }
}

const validateConfig = () => {
  if (!configForm.value.displayName.trim()) {
    configError.value = 'Display name is required'
    return false
  }
  
  if (selectedMethod.value.type === 'card' || selectedMethod.value.type === 'digital_wallet') {
    if (!configForm.value.apiKey.trim()) {
      configError.value = 'API Key / Client ID is required'
      return false
    }
    if (!configForm.value.apiSecret.trim()) {
      configError.value = 'API Secret / Client Secret is required'
      return false
    }
  }
  
  configError.value = null
  return true
}

const saveConfiguration = async () => {
  if (!validateConfig()) {
    return
  }
  
  saving.value = true
  configError.value = null
  
  const configData = {
    enabled: configForm.value.enabled,
    configuration: {
      ...selectedMethod.value.configuration,
      webhookUrl: configForm.value.webhookUrl
    }
  }
  
  if (selectedMethod.value.type === 'card' || selectedMethod.value.type === 'digital_wallet') {
    if (selectedMethod.value.name === 'PayPal') {
      configData.configuration.clientId = configForm.value.apiKey
      configData.configuration.clientSecret = configForm.value.apiSecret
    } else {
      configData.configuration.apiKey = configForm.value.apiKey
      configData.configuration.apiSecret = configForm.value.apiSecret
    }
  }
  
  const result = await store.dispatch('payments/updatePaymentConfiguration', {
    id: selectedMethod.value.id,
    configuration: configData.configuration
  })
  
  saving.value = false
  
  if (result.success) {
    showMessage('success', 'Configuration saved successfully')
    showConfigModal.value = false
    await loadPaymentMethods()
  } else {
    configError.value = result.message || 'Failed to save configuration'
    showMessage('error', configError.value)
  }
}

const showMessage = (type, content) => {
  const messageContainer = document.querySelector('.payment-settings-content')
  if (messageContainer) {
    const message = document.createElement('div')
    message.className = `custom-message ${type}`
    message.textContent = content
    messageContainer.appendChild(message)
    
    setTimeout(() => {
      message.remove()
    }, 3000)
  }
}

onMounted(() => {
  loadPaymentMethods()
  loadOverview()
})
</script>

<style scoped>
.payment-settings-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px;
  min-height: 100%;
}

/* Main content sections with background */
.payment-methods-section,
.payment-overview-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-header {
  margin-bottom: 16px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: #999;
  margin-bottom: 12px;
}

.breadcrumb-link {
  color: #A87BFF;
  text-decoration: none;
  transition: color 0.2s ease;
}

.breadcrumb-link:hover {
  color: #9665ff;
}

.breadcrumb-separator {
  color: #ccc;
}

.breadcrumb-current {
  color: #666;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 24px;
}

.main-content {
  min-width: 0;
}

.sidebar-content {
  min-width: 0;
}

.section-header {
  margin-bottom: 20px;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.section-description {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(168, 123, 255, 0.1);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  text-align: center;
}

.error-state p {
  color: #e74c3c;
  margin: 0 0 16px 0;
}

.retry-btn {
  padding: 10px 24px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: #9665ff;
}

.payment-methods-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.payment-method-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.payment-method-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.payment-method-card.is-disabled {
  opacity: 0.7;
  background: #fafafa;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.method-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: rgba(168, 123, 255, 0.1);
  border-radius: 12px;
}

.method-logo svg {
  width: 28px;
  height: 28px;
  color: #A87BFF;
}

.method-toggle {
  --n-rail-height: 22px;
  --n-handle-size: 22px;
}

.card-body {
  margin-bottom: 20px;
}

.method-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.method-description {
  font-size: 0.8125rem;
  color: #999;
  margin: 0 0 12px 0;
  line-height: 1.5;
}

.method-fee {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
}

.fee-label {
  color: #666;
}

.fee-value {
  font-weight: 600;
  color: #A87BFF;
}

.card-footer {
  display: flex;
  gap: 12px;
}

.configure-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  padding: 12px 16px;
  background: #fff;
  color: #A87BFF;
  border: 1px solid rgba(168, 123, 255, 0.3);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.configure-btn:hover {
  background: rgba(168, 123, 255, 0.08);
  border-color: #A87BFF;
}

.config-icon {
  width: 16px;
  height: 16px;
}

.payment-overview-section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  position: sticky;
  top: 24px;
}

.overview-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.overview-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.overview-card:hover {
  background: #f5f5f5;
}

.overview-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  flex-shrink: 0;
}

.overview-icon svg {
  width: 24px;
  height: 24px;
}

.total-icon {
  background: rgba(168, 123, 255, 0.1);
}

.total-icon svg {
  color: #A87BFF;
}

.volume-icon {
  background: rgba(52, 152, 219, 0.1);
}

.volume-icon svg {
  color: #3498db;
}

.popular-icon {
  background: rgba(241, 196, 15, 0.1);
}

.popular-icon svg {
  color: #f1c40f;
}

.fee-icon {
  background: rgba(46, 204, 113, 0.1);
}

.fee-icon svg {
  color: #27ae60;
}

.overview-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.overview-label {
  font-size: 0.75rem;
  color: #999;
  text-transform: uppercase;
  font-weight: 500;
}

.overview-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #333;
}

.overview-value.popular {
  font-size: 1rem;
  color: #A87BFF;
}

.config-modal {
  width: 520px;
  max-width: 90vw;
}

.modal-content {
  max-height: 60vh;
  overflow-y: auto;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333;
}

.form-label .required {
  color: #e74c3c;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.form-input[readonly] {
  background: #f5f5f5;
  cursor: not-allowed;
}

.input-with-toggle {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-toggle .form-input {
  padding-right: 48px;
}

.toggle-visibility-btn {
  position: absolute;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  transition: color 0.2s ease;
}

.toggle-visibility-btn:hover {
  color: #A87BFF;
}

.toggle-visibility-btn svg {
  width: 18px;
  height: 18px;
}

.toggle-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-label {
  font-size: 0.875rem;
  color: #666;
}

.webhook-row {
  display: flex;
  gap: 12px;
}

.webhook-input {
  flex: 1;
}

.copy-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  background: #fff;
  color: #A87BFF;
  border: 1px solid rgba(168, 123, 255, 0.3);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.copy-btn:hover {
  background: rgba(168, 123, 255, 0.08);
  border-color: #A87BFF;
}

.copy-btn svg {
  width: 16px;
  height: 16px;
}

.webhook-hint {
  font-size: 0.75rem;
  color: #999;
  margin: 4px 0 0 0;
}

.fee-display {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 8px;
}

.fee-percentage {
  font-size: 1rem;
  font-weight: 600;
  color: #A87BFF;
}

.fee-note {
  font-size: 0.8125rem;
  color: #999;
}

.form-error {
  padding: 12px 16px;
  background: rgba(231, 76, 60, 0.08);
  border: 1px solid rgba(231, 76, 60, 0.2);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #e74c3c;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.cancel-btn {
  padding: 12px 24px;
  background: #fff;
  color: #666;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

.save-btn {
  padding: 12px 24px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-btn:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.custom-message {
  position: fixed;
  top: 24px;
  right: 24px;
  padding: 14px 24px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  z-index: 10000;
  animation: slideIn 0.3s ease;
}

.custom-message.success {
  background: #27ae60;
  color: #fff;
}

.custom-message.error {
  background: #e74c3c;
  color: #fff;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 1200px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
  
  .sidebar-content {
    order: -1;
  }
  
  .payment-overview-section {
    position: static;
  }
}

@media (max-width: 992px) {
  .payment-methods-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  }
}

@media (max-width: 768px) {
  .payment-settings-content {
    padding: 16px;
  }
  
  .page-title {
    font-size: 1.25rem;
  }
  
  .payment-methods-grid {
    grid-template-columns: 1fr;
  }
  
  .config-modal {
    width: 100%;
    max-width: 100vw;
    margin: 16px;
  }
  
  .modal-content {
    max-height: 50vh;
  }
  
  .webhook-row {
    flex-direction: column;
  }
  
  .copy-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .overview-card {
    padding: 12px;
  }
  
  .overview-icon {
    width: 40px;
    height: 40px;
  }
  
  .overview-icon svg {
    width: 20px;
    height: 20px;
  }
}
</style>
