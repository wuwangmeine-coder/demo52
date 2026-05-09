<template>
  <div class="marketing-content">
    <!-- Page Header -->
    <div class="content-header">
      <div class="header-left">
        <h2 class="section-title">Marketing & Promotions</h2>
        <p class="section-subtitle">Manage your marketing campaigns and track performance</p>
      </div>
    </div>

    <!-- Actions & Filters Section -->
    <div class="actions-section">
      <div class="actions-left">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input 
            type="text" 
            class="search-input" 
            v-model="searchQuery"
            placeholder="Search campaigns..."
          >
        </div>

        <div class="filter-box">
          <select class="filter-select" v-model="statusFilter">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="paused">Paused</option>
          </select>
        </div>
      </div>

      <button class="btn-primary" @click="openCreateModal">
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Create Campaign
      </button>
    </div>

    <!-- Statistics Cards -->
    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-header">
            <div class="stat-icon" style="background: rgba(168, 123, 255, 0.1)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <span class="stat-label">Total Campaigns</span>
          </div>
          <div class="stat-value">{{ campaignStats.total }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <div class="stat-icon" style="background: rgba(39, 174, 96, 0.1)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <span class="stat-label">Active Campaigns</span>
          </div>
          <div class="stat-value">{{ campaignStats.active }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <div class="stat-icon" style="background: rgba(52, 152, 219, 0.1)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div class="stat-label-group">
              <span class="stat-label">Total Spent vs Budget</span>
            </div>
          </div>
          <div class="stat-value-group">
            <span class="stat-spent">${{ formatNumber(campaignStats.totalSpent) }}</span>
            <span class="stat-budget">/ ${{ formatNumber(campaignStats.totalBudget) }}</span>
          </div>
          <div class="stat-progress">
            <div 
              class="progress-bar" 
              :style="{ width: budgetUtilization + '%' }"
            ></div>
          </div>
          <span class="stat-percentage">{{ budgetUtilization }}% utilized</span>
        </div>
      </div>
    </section>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading campaigns...</p>
    </div>

    <!-- Campaign List -->
    <div v-else-if="filteredCampaigns.length === 0" class="empty-state">
      <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <h3 class="empty-title">No campaigns found</h3>
      <p class="empty-text">
        {{ searchQuery || statusFilter ? 'Try adjusting your filters' : 'Create your first marketing campaign' }}
      </p>
      <button v-if="!searchQuery && !statusFilter" class="btn-primary" @click="openCreateModal">
        Create Campaign
      </button>
    </div>

    <!-- Campaign Grid -->
    <div v-else class="campaign-grid">
      <div 
        v-for="campaign in filteredCampaigns" 
        :key="campaign.id"
        class="campaign-card"
      >
        <div class="campaign-card-header">
          <div class="campaign-info">
            <div class="campaign-type-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div class="campaign-name-section">
              <h3 class="campaign-name">{{ campaign.name }}</h3>
              <span class="campaign-type">{{ formatCampaignType(campaign.type) }}</span>
            </div>
          </div>
          <div class="status-badge" :class="campaign.status">
            {{ formatStatus(campaign.status) }}
          </div>
        </div>

        <div class="campaign-dates">
          <svg class="date-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span class="date-text">
            {{ formatDate(campaign.startDate) }} - {{ formatDate(campaign.endDate) }}
          </span>
        </div>

        <div class="campaign-budget">
          <div class="budget-header">
            <span class="budget-label">Budget vs Spent</span>
            <span class="budget-values">
              <span class="spent">${{ formatNumber(campaign.spent) }}</span>
              <span class="budget-total">/ ${{ formatNumber(campaign.budget) }}</span>
            </span>
          </div>
          <div class="budget-progress">
            <div 
              class="progress-fill" 
              :style="{ width: (campaign.spent / campaign.budget * 100) + '%' }"
              :class="getBudgetClass(campaign)"
            ></div>
          </div>
          <span class="budget-percentage">
            {{ ((campaign.spent / campaign.budget) * 100).toFixed(1) }}% used
          </span>
        </div>

        <div class="campaign-metrics">
          <div class="metric-item">
            <span class="metric-label">Impressions</span>
            <span class="metric-value">{{ formatNumber(campaign.performance.impressions) }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Clicks</span>
            <span class="metric-value">{{ formatNumber(campaign.performance.clicks) }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Conversions</span>
            <span class="metric-value">{{ formatNumber(campaign.performance.conversions) }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">CTR</span>
            <span class="metric-value">{{ campaign.performance.ctr }}%</span>
          </div>
        </div>

        <div class="campaign-actions">
          <button class="action-btn edit" @click="openEditModal(campaign)" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button 
            class="action-btn" 
            :class="campaign.status === 'active' ? 'pause' : 'resume'"
            @click="toggleCampaignStatus(campaign)"
            :title="campaign.status === 'active' ? 'Pause' : 'Resume'"
          >
            <svg v-if="campaign.status === 'active'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </button>
          <button class="action-btn delete" @click="confirmDelete(campaign)" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <n-modal
      v-model:show="showModal"
      :title="isEditing ? 'Edit Campaign' : 'Create New Campaign'"
      preset="dialog"
      :closable="true"
      :mask-closable="false"
      class="campaign-modal"
    >
      <form @submit.prevent="handleSubmit" class="campaign-form">
        <div class="form-group">
          <label class="form-label required">Campaign Name</label>
          <input 
            type="text" 
            class="form-input" 
            v-model="formData.name"
            placeholder="Enter campaign name"
            required
          >
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label required">Campaign Type</label>
            <select class="form-select" v-model="formData.type" required>
              <option value="">Select type</option>
              <option value="email">Email</option>
              <option value="social_media">Social Media</option>
              <option value="paid_search">Paid Search</option>
              <option value="display">Display</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label required">Status</label>
            <select class="form-select" v-model="formData.status" required>
              <option value="">Select status</option>
              <option value="active">Active</option>
              <option value="scheduled">Scheduled</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea 
            class="form-textarea" 
            v-model="formData.description"
            rows="4"
            placeholder="Describe your campaign goals and strategy"
          ></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label required">Budget ($)</label>
            <input 
              type="number" 
              class="form-input" 
              v-model.number="formData.budget"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            >
          </div>

          <div class="form-group">
            <label class="form-label">Target Audience</label>
            <input 
              type="text" 
              class="form-input" 
              v-model="formData.targetAudience"
              placeholder="e.g., 18-35, Tech enthusiasts"
            >
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label required">Start Date</label>
            <input 
              type="date" 
              class="form-input" 
              v-model="formData.startDate"
              required
            >
          </div>

          <div class="form-group">
            <label class="form-label required">End Date</label>
            <input 
              type="date" 
              class="form-input" 
              v-model="formData.endDate"
              :min="formData.startDate"
              required
            >
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" @click="closeModal">
            Cancel
          </button>
          <button type="submit" class="btn-primary" :disabled="submitting">
            {{ submitting ? 'Saving...' : (isEditing ? 'Update Campaign' : 'Create Campaign') }}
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

// State
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const showModal = ref(false)
const isEditing = ref(false)
const editingCampaignId = ref(null)

// Form Data
const formData = ref({
  name: '',
  type: '',
  description: '',
  budget: 0,
  startDate: '',
  endDate: '',
  targetAudience: '',
  status: ''
})

// Computed Properties
const campaigns = computed(() => store.state.marketing.campaigns)

const campaignStats = computed(() => store.getters['marketing/campaignStats'])

const filteredCampaigns = computed(() => {
  let result = campaigns.value

  if (statusFilter.value) {
    result = result.filter(c => c.status === statusFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.type.toLowerCase().includes(query)
    )
  }

  return result
})

const budgetUtilization = computed(() => {
  if (campaignStats.value.totalBudget === 0) return 0
  return ((campaignStats.value.totalSpent / campaignStats.value.totalBudget) * 100).toFixed(1)
})

// Methods
const formatNumber = (num) => {
  return num.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const formatStatus = (status) => {
  const statusMap = {
    active: 'Active',
    scheduled: 'Scheduled',
    completed: 'Completed',
    paused: 'Paused'
  }
  return statusMap[status] || status
}

const formatCampaignType = (type) => {
  const typeMap = {
    email: 'Email Campaign',
    social_media: 'Social Media',
    paid_search: 'Paid Search',
    display: 'Display Ads'
  }
  return typeMap[type] || type
}

const getBudgetClass = (campaign) => {
  const percentage = (campaign.spent / campaign.budget) * 100
  if (percentage >= 90) return 'over-budget'
  if (percentage >= 70) return 'warning'
  return 'normal'
}

const openCreateModal = () => {
  isEditing.value = false
  editingCampaignId.value = null
  formData.value = {
    name: '',
    type: '',
    description: '',
    budget: 0,
    startDate: '',
    endDate: '',
    targetAudience: '',
    status: ''
  }
  showModal.value = true
}

const openEditModal = (campaign) => {
  isEditing.value = true
  editingCampaignId.value = campaign.id
  formData.value = {
    name: campaign.name,
    type: campaign.type,
    description: campaign.description || '',
    budget: campaign.budget,
    startDate: campaign.startDate.split('T')[0],
    endDate: campaign.endDate.split('T')[0],
    targetAudience: campaign.targetAudience || '',
    status: campaign.status
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  isEditing.value = false
  editingCampaignId.value = null
}

const handleSubmit = async () => {
  submitting.value = true

  try {
    const campaignData = {
      ...formData.value,
      startDate: new Date(formData.value.startDate).toISOString(),
      endDate: new Date(formData.value.endDate).toISOString(),
      spent: isEditing.value ? campaigns.value.find(c => c.id === editingCampaignId.value)?.spent || 0 : 0
    }

    let result
    if (isEditing.value) {
      result = await store.dispatch('marketing/updateCampaign', {
        id: editingCampaignId.value,
        data: campaignData
      })
    } else {
      result = await store.dispatch('marketing/createCampaign', campaignData)
    }

    if (result.success) {
      message.success(isEditing.value ? 'Campaign updated successfully' : 'Campaign created successfully')
      closeModal()
      await loadCampaigns()
    } else {
      message.error(result.message || 'Operation failed')
    }
  } catch (error) {
    message.error(error.message || 'An error occurred')
  } finally {
    submitting.value = false
  }
}

const toggleCampaignStatus = async (campaign) => {
  const newStatus = campaign.status === 'active' ? 'paused' : 'active'
  const action = newStatus === 'active' ? 'resume' : 'pause'

  try {
    const result = await store.dispatch('marketing/updateCampaign', {
      id: campaign.id,
      data: { status: newStatus }
    })

    if (result.success) {
      message.success(`Campaign ${action}d successfully`)
      await loadCampaigns()
    } else {
      message.error(result.message || 'Operation failed')
    }
  } catch (error) {
    message.error(error.message || 'An error occurred')
  }
}

const confirmDelete = (campaign) => {
  dialog.warning({
    title: 'Delete Campaign',
    content: `Are you sure you want to delete "${campaign.name}"? This action cannot be undone.`,
    positiveText: 'Delete',
    negativeText: 'Cancel',
    onPositiveClick: async () => {
      try {
        const result = await store.dispatch('marketing/deleteCampaign', campaign.id)

        if (result.success) {
          message.success('Campaign deleted successfully')
          await loadCampaigns()
        } else {
          message.error(result.message || 'Delete failed')
        }
      } catch (error) {
        message.error(error.message || 'An error occurred')
      }
    }
  })
}

const loadCampaigns = async () => {
  loading.value = true
  try {
    await store.dispatch('marketing/fetchCampaigns')
  } catch (error) {
    message.error('Failed to load campaigns')
  } finally {
    loading.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadCampaigns()
})
</script>

<style scoped>
.marketing-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.content-header {
  margin-bottom: 8px;
}

/* Main content container with background */
.stats-section,
.campaigns-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.section-subtitle {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

.actions-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.actions-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  width: 280px;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #999;
}

.search-input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  transition: all 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.filter-box {
  min-width: 160px;
}

.filter-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(168, 123, 255, 0.2);
}

.btn-primary:hover:not(:disabled) {
  background: #9665ff;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon {
  width: 18px;
  height: 18px;
}

.stats-section {
  margin-bottom: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 10px;
}

.stat-icon svg {
  width: 24px;
  height: 24px;
  color: #A87BFF;
}

.stat-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #999;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #333333;
}

.stat-value-group {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 8px;
}

.stat-spent {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333333;
}

.stat-budget {
  font-size: 0.875rem;
  color: #999;
}

.stat-progress {
  width: 100%;
  height: 6px;
  background: #F5F5F5;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #A87BFF 0%, #9665ff 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.stat-percentage {
  font-size: 0.75rem;
  color: #999;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background: #FFFFFF;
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

.loading-text {
  font-size: 0.875rem;
  color: #999;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.empty-icon {
  width: 64px;
  height: 64px;
  color: #DDD;
  margin-bottom: 24px;
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 8px 0;
}

.empty-text {
  font-size: 0.875rem;
  color: #999;
  margin: 0 0 24px 0;
  text-align: center;
}

.campaign-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 20px;
}

.campaign-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.campaign-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.campaign-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.campaign-info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.campaign-type-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(168, 123, 255, 0.1);
  border-radius: 8px;
  flex-shrink: 0;
}

.campaign-type-icon svg {
  width: 22px;
  height: 22px;
  color: #A87BFF;
}

.campaign-name-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.campaign-name {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.campaign-type {
  font-size: 0.75rem;
  color: #999;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.scheduled {
  background: #cce5ff;
  color: #004085;
}

.status-badge.completed {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.status-badge.paused {
  background: #fff3cd;
  color: #856404;
}

.campaign-dates {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 12px;
  background: #F8F9FA;
  border-radius: 6px;
}

.date-icon {
  width: 16px;
  height: 16px;
  color: #999;
  flex-shrink: 0;
}

.date-text {
  font-size: 0.8125rem;
  color: #666;
}

.campaign-budget {
  margin-bottom: 16px;
}

.budget-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.budget-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #666;
}

.budget-values {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.spent {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
}

.budget-total {
  font-size: 0.75rem;
  color: #999;
}

.budget-progress {
  width: 100%;
  height: 8px;
  background: #F5F5F5;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-fill.normal {
  background: linear-gradient(90deg, #A87BFF 0%, #9665ff 100%);
}

.progress-fill.warning {
  background: linear-gradient(90deg, #f39c12 0%, #e67e22 100%);
}

.progress-fill.over-budget {
  background: linear-gradient(90deg, #e74c3c 0%, #c0392b 100%);
}

.budget-percentage {
  font-size: 0.75rem;
  color: #999;
}

.campaign-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding: 16px 0;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  margin-bottom: 16px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.metric-label {
  font-size: 0.6875rem;
  color: #999;
  text-transform: uppercase;
  font-weight: 500;
}

.metric-value {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
}

.campaign-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 6px;
  background: #FFFFFF;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn svg {
  width: 18px;
  height: 18px;
  color: #666;
}

.action-btn:hover {
  border-color: #A87BFF;
  background: rgba(168, 123, 255, 0.08);
}

.action-btn:hover svg {
  color: #A87BFF;
}

.action-btn.edit:hover {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.08);
}

.action-btn.edit:hover svg {
  color: #3498db;
}

.action-btn.pause:hover {
  border-color: #f39c12;
  background: rgba(243, 156, 18, 0.08);
}

.action-btn.pause:hover svg {
  color: #f39c12;
}

.action-btn.resume:hover {
  border-color: #27ae60;
  background: rgba(39, 174, 96, 0.08);
}

.action-btn.resume:hover svg {
  color: #27ae60;
}

.action-btn.delete:hover {
  border-color: #e74c3c;
  background: rgba(231, 76, 60, 0.08);
}

.action-btn.delete:hover svg {
  color: #e74c3c;
}

.campaign-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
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
  color: #333333;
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

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 8px;
}

.btn-secondary {
  padding: 12px 24px;
  background: #FFFFFF;
  color: #666666;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-card:last-child {
    grid-column: span 2;
  }
}

@media (max-width: 992px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-card:last-child {
    grid-column: span 1;
  }
  
  .campaign-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .actions-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .actions-left {
    flex-direction: column;
  }
  
  .search-box {
    width: 100%;
  }
  
  .filter-box {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .campaign-metrics {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .campaign-metrics {
    grid-template-columns: 1fr;
  }
  
  .campaign-card-header {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
