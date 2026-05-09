<template>
  <div class="customer-groups-page">
    <!-- Page Header with Breadcrumb -->
    <div class="page-header">
      <div class="breadcrumb">
        <router-link to="/merchant/dashboard" class="breadcrumb-link">Dashboard</router-link>
        <span class="breadcrumb-separator">/</span>
        <span class="breadcrumb-current">Customer Groups</span>
      </div>
      <div class="header-actions">
        <h1 class="page-title">Customer Groups</h1>
        <button class="btn-create" @click="openCreateModal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Create Group
        </button>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon stat-icon-purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span class="stat-label">Total Groups</span>
        </div>
        <div class="stat-value">{{ stats.totalGroups }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon stat-icon-blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          </div>
          <span class="stat-label">Total Members</span>
        </div>
        <div class="stat-value">{{ stats.totalMembers.toLocaleString() }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-header">
          <div class="stat-icon stat-icon-green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <span class="stat-label">Avg Discount Rate</span>
        </div>
        <div class="stat-value">{{ stats.averageDiscount }}%</div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading customer groups...</p>
    </div>

    <!-- Customer Groups Grid -->
    <div v-else-if="groups.length > 0" class="groups-grid">
      <div v-for="group in groups" :key="group.id" class="group-card" :class="{ 'is-inactive': group.status === 'inactive' }">
        <div class="card-header">
          <div class="group-icon-wrapper">
            <div class="group-icon" :class="getGroupIconClass(group.name)">
              <svg v-if="group.name.toLowerCase().includes('vip')" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <svg v-else-if="group.name.toLowerCase().includes('wholesale')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 21h18M5 21V7l8-4 8 4v14M8 21v-4h8v4" />
              </svg>
              <svg v-else-if="group.name.toLowerCase().includes('student')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
            </div>
          </div>
          <div class="status-badge-wrapper">
            <span :class="['status-badge', group.status === 'active' ? 'status-active' : 'status-inactive']">
              {{ group.status === 'active' ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>

        <div class="card-body">
          <h3 class="group-name">{{ group.name }}</h3>
          <p class="group-description">{{ group.description }}</p>

          <div class="group-stats">
            <div class="stat-item">
              <span class="stat-label-small">Members</span>
              <span class="stat-value-small">{{ group.memberCount.toLocaleString() }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label-small">Discount</span>
              <span class="stat-value-small discount-badge">{{ group.discountRate }}%</span>
            </div>
            <div class="stat-item" v-if="group.minPurchase > 0">
              <span class="stat-label-small">Min Purchase</span>
              <span class="stat-value-small">${{ group.minPurchase.toFixed(0) }}</span>
            </div>
          </div>

          <div class="benefits-section">
            <div class="benefits-label">Benefits:</div>
            <div class="benefits-tags">
              <n-tag
                v-for="(benefit, index) in group.benefits"
                :key="index"
                size="small"
                type="info"
                :bordered="false"
                class="benefit-tag"
              >
                {{ benefit }}
              </n-tag>
            </div>
          </div>
        </div>

        <div class="card-actions">
          <button class="action-btn btn-view" @click="openMembersModal(group)" title="View Members">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            View Members
          </button>
          <button class="action-btn btn-edit" @click="openEditModal(group)" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
          <button class="action-btn btn-delete" @click="confirmDelete(group)" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-content">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <p>No customer groups found</p>
        <button class="btn-create-empty" @click="openCreateModal">Create your first group</button>
      </div>
    </div>

    <!-- Create/Edit Group Modal -->
    <transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click="closeModal">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3 class="modal-title">{{ isEditMode ? 'Edit Group' : 'Create New Group' }}</h3>
            <button class="modal-close" @click="closeModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit" class="group-form">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label required">Group Name</label>
                  <input
                    type="text"
                    class="form-input"
                    v-model="form.name"
                    placeholder="e.g., VIP, Wholesale, Student"
                    required
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">Status</label>
                  <select class="form-select" v-model="form.status">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Description</label>
                  <textarea
                    class="form-textarea"
                    v-model="form.description"
                    placeholder="Describe the purpose of this group..."
                    rows="3"
                  ></textarea>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label required">Discount Rate (%)</label>
                  <input
                    type="number"
                    class="form-input"
                    v-model.number="form.discountRate"
                    placeholder="0"
                    min="0"
                    max="100"
                    step="0.01"
                    required
                  />
                  <span class="input-hint">Enter 0-100 (e.g., 15 for 15%)</span>
                </div>
                <div class="form-group">
                  <label class="form-label">Minimum Purchase Requirement</label>
                  <input
                    type="number"
                    class="form-input"
                    v-model.number="form.minPurchase"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                  <span class="input-hint">Leave 0 for no minimum</span>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Priority Level</label>
                  <select class="form-select" v-model.number="form.priority">
                    <option :value="1">1 - Lowest</option>
                    <option :value="2">2 - Low</option>
                    <option :value="3">3 - Medium</option>
                    <option :value="4">4 - High</option>
                    <option :value="5">5 - Highest</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Benefits/Tags</label>
                  <input
                    type="text"
                    class="form-input"
                    v-model="form.benefitsInput"
                    placeholder="Free shipping, Early access, etc."
                  />
                  <span class="input-hint">Comma-separated values</span>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-cancel" @click="closeModal">Cancel</button>
            <button type="button" class="btn-submit" @click="handleSubmit" :disabled="submitting">
              <span v-if="submitting" class="loading-spinner-small"></span>
              {{ isEditMode ? 'Save Changes' : 'Create Group' }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Members Modal -->
    <transition name="modal">
      <div v-if="showMembersModal" class="modal-overlay" @click="closeMembersModal">
        <div class="modal-content modal-large" @click.stop>
          <div class="modal-header">
            <h3 class="modal-title">{{ currentGroup?.name }} - Members</h3>
            <button class="modal-close" @click="closeMembersModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="members-header">
              <div class="members-count">
                <span class="count-label">Total Members:</span>
                <span class="count-value">{{ currentGroup?.memberCount || 0 }}</span>
              </div>
              <button class="btn-add-member" @click="handleAddMember">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add Member
              </button>
            </div>

            <div v-if="membersLoading" class="members-loading">
              <div class="loading-spinner"></div>
              <p>Loading members...</p>
            </div>

            <div v-else-if="members.length > 0" class="members-table-wrapper">
              <table class="members-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Join Date</th>
                    <th>Total Spent</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="member in members" :key="member.id">
                    <td>
                      <div class="member-cell">
                        <div class="member-avatar">
                          {{ getInitials(member.name) }}
                        </div>
                        <span class="member-name">{{ member.name }}</span>
                      </div>
                    </td>
                    <td>{{ member.email }}</td>
                    <td>{{ formatDate(member.joinDate) }}</td>
                    <td>
                      <span class="member-spent">${{ member.totalSpent?.toFixed(2) || '0.00' }}</span>
                    </td>
                    <td>
                      <button class="btn-remove" @click="confirmRemoveMember(member)" title="Remove">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                        Remove
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-else class="empty-members">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              <p>No members in this group yet</p>
              <button class="btn-add-member-empty" @click="handleAddMember">Add first member</button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { NTag } from 'naive-ui'
import { h } from 'vue'

const store = useStore()
const router = useRouter()

// State
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const isEditMode = ref(false)
const showMembersModal = ref(false)
const membersLoading = ref(false)
const currentGroup = ref(null)
const members = ref([])

// Form state
const form = ref({
  id: null,
  name: '',
  description: '',
  discountRate: 0,
  minPurchase: 0,
  benefitsInput: '',
  benefits: [],
  status: 'active',
  priority: 3
})

// Computed properties
const groups = computed(() => store.getters['customerGroups/customerGroups'])
const stats = computed(() => store.getters['customerGroups/groupStats'])

// Methods
const openCreateModal = () => {
  form.value = {
    id: null,
    name: '',
    description: '',
    discountRate: 0,
    minPurchase: 0,
    benefitsInput: '',
    benefits: [],
    status: 'active',
    priority: 3
  }
  isEditMode.value = false
  showModal.value = true
}

const openEditModal = (group) => {
  form.value = {
    id: group.id,
    name: group.name,
    description: group.description || '',
    discountRate: group.discountRate,
    minPurchase: group.minPurchase || 0,
    benefitsInput: group.benefits?.join(', ') || '',
    benefits: group.benefits || [],
    status: group.status || 'active',
    priority: group.priority || 3
  }
  isEditMode.value = true
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  form.value = {
    id: null,
    name: '',
    description: '',
    discountRate: 0,
    minPurchase: 0,
    benefitsInput: '',
    benefits: [],
    status: 'active',
    priority: 3
  }
}

const handleSubmit = async () => {
  if (!form.value.name || form.value.discountRate === null) {
    return
  }

  form.value.benefits = form.value.benefitsInput
    ? form.value.benefitsInput.split(',').map(b => b.trim()).filter(b => b)
    : []

  submitting.value = true

  try {
    const groupData = {
      name: form.value.name,
      description: form.value.description,
      discountRate: form.value.discountRate,
      minPurchase: form.value.minPurchase,
      benefits: form.value.benefits,
      status: form.value.status,
      priority: form.value.priority
    }

    let result
    if (isEditMode.value) {
      result = await store.dispatch('customerGroups/updateGroup', {
        id: form.value.id,
        data: groupData
      })
    } else {
      result = await store.dispatch('customerGroups/createGroup', groupData)
    }

    if (result.success) {
      closeModal()
    } else {
      alert(result.message || 'Operation failed')
    }
  } catch (error) {
    alert(error.message || 'An error occurred')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (group) => {
  if (group.memberCount > 0) {
    alert(`Cannot delete group with ${group.memberCount} members. Please reassign members first.`)
    return
  }

  if (confirm(`Are you sure you want to delete "${group.name}" group?`)) {
    handleDelete(group.id)
  }
}

const handleDelete = async (groupId) => {
  try {
    const result = await store.dispatch('customerGroups/deleteGroup', groupId)
    if (result.success) {
    } else {
      alert(result.message || 'Delete failed')
    }
  } catch (error) {
    alert(error.message || 'An error occurred')
  }
}

const openMembersModal = async (group) => {
  currentGroup.value = group
  showMembersModal.value = true
  await loadMembers(group.id)
}

const closeMembersModal = () => {
  showMembersModal.value = false
  currentGroup.value = null
  members.value = []
}

const loadMembers = async (groupId) => {
  membersLoading.value = true
  try {
    const result = await store.dispatch('customerGroups/getGroupMembers', groupId)
    if (result.success) {
      members.value = generateMockMembers(result.data.memberCount)
    } else {
      members.value = []
    }
  } catch (error) {
    members.value = []
  } finally {
    membersLoading.value = false
  }
}

const generateMockMembers = (count) => {
  const firstNames = ['John', 'Jane', 'Michael', 'Emily', 'David', 'Sarah', 'Chris', 'Lisa', 'Tom', 'Anna']
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Martinez', 'Wilson']
  
  return Array.from({ length: Math.min(count, 10) }, (_, i) => ({
    id: `MEM-${Date.now()}-${i}`,
    name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
    email: `member${i + 1}@example.com`,
    joinDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    totalSpent: Math.random() * 5000
  }))
}

const handleAddMember = async () => {
  if (!currentGroup.value) return
  
  try {
    const result = await store.dispatch('customerGroups/addGroupMember', currentGroup.value.id)
    if (result.success) {
      currentGroup.value.memberCount++
      await loadMembers(currentGroup.value.id)
    } else {
      alert(result.message || 'Failed to add member')
    }
  } catch (error) {
    alert(error.message || 'An error occurred')
  }
}

const confirmRemoveMember = async (member) => {
  if (!confirm(`Remove ${member.name} from this group?`)) return

  if (!currentGroup.value) return
  
  try {
    const result = await store.dispatch('customerGroups/removeGroupMember', currentGroup.value.id)
    if (result.success) {
      currentGroup.value.memberCount = Math.max(0, currentGroup.value.memberCount - 1)
      await loadMembers(currentGroup.value.id)
    } else {
      alert(result.message || 'Failed to remove member')
    }
  } catch (error) {
    alert(error.message || 'An error occurred')
  }
}

const getGroupIconClass = (name) => {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('vip')) return 'icon-vip'
  if (lowerName.includes('wholesale')) return 'icon-wholesale'
  if (lowerName.includes('student')) return 'icon-student'
  return 'icon-default'
}

const getInitials = (name) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(async () => {
  loading.value = true
  try {
    await store.dispatch('customerGroups/fetchCustomerGroups')
  } catch (error) {
    console.error('Failed to fetch customer groups:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.customer-groups-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 24px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* Stats section with background */
.stats-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Groups grid with background */
.groups-grid {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* Page Header */
.page-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
}

.breadcrumb-link {
  color: #666;
  text-decoration: none;
  transition: color 0.2s ease;
}

.breadcrumb-link:hover {
  color: #A87BFF;
}

.breadcrumb-separator {
  color: #999;
}

.breadcrumb-current {
  color: #333;
  font-weight: 500;
}

.header-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.btn-create {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
}

.btn-create:hover {
  background: #9665ff;
  box-shadow: 0 6px 20px rgba(168, 123, 255, 0.4);
  transform: translateY(-2px);
}

.btn-create svg {
  width: 18px;
  height: 18px;
}

/* Statistics Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
}

.stat-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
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
  border-radius: 12px;
}

.stat-icon svg {
  width: 24px;
  height: 24px;
}

.stat-icon-purple {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.stat-icon-blue {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.stat-icon-green {
  background: rgba(46, 204, 113, 0.1);
  color: #2ecc71;
}

.stat-label {
  font-size: 0.875rem;
  color: #666;
  font-weight: 500;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #333;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background: #fff;
  border-radius: 12px;
  gap: 16px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  color: #666;
  font-size: 0.9375rem;
}

/* Groups Grid */
.groups-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 24px;
}

.group-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.group-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

.group-card.is-inactive {
  opacity: 0.7;
  border-color: #e0e0e0;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background: linear-gradient(135deg, rgba(168, 123, 255, 0.05) 0%, rgba(168, 123, 255, 0.02) 100%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.group-icon-wrapper {
  display: flex;
  align-items: center;
}

.group-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  font-size: 24px;
}

.group-icon.icon-vip {
  background: linear-gradient(135deg, #f1c40f 0%, #f39c12 100%);
  color: #fff;
}

.group-icon.icon-wholesale {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: #fff;
}

.group-icon.icon-student {
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
  color: #fff;
}

.group-icon.icon-default {
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: #fff;
}

.group-icon svg {
  width: 28px;
  height: 28px;
}

.status-badge-wrapper {
  display: flex;
  align-items: center;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-active {
  background: rgba(46, 204, 113, 0.1);
  color: #2ecc71;
}

.status-inactive {
  background: rgba(149, 165, 166, 0.1);
  color: #95a5a6;
}

.card-body {
  padding: 24px;
}

.group-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.group-description {
  font-size: 0.875rem;
  color: #666;
  margin: 0 0 20px 0;
  line-height: 1.5;
}

.group-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label-small {
  font-size: 0.75rem;
  color: #999;
}

.stat-value-small {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.stat-value-small.discount-badge {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
  padding: 4px 8px;
  border-radius: 6px;
}

.benefits-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.benefits-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666;
}

.benefits-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.benefit-tag {
  background: rgba(168, 123, 255, 0.08);
  color: #A87BFF;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
}

.card-actions {
  display: flex;
  gap: 8px;
  padding: 16px 24px;
  background: rgba(0, 0, 0, 0.02);
  border-top: 1px solid rgba(0, 0, 0, 0.04);
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  border: none;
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

.btn-view {
  background: rgba(52, 152, 219, 0.1);
  color: #3498db;
}

.btn-view:hover {
  background: rgba(52, 152, 219, 0.2);
}

.btn-edit {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.btn-edit:hover {
  background: rgba(168, 123, 255, 0.2);
}

.btn-delete {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.btn-delete:hover {
  background: rgba(231, 76, 60, 0.2);
}

/* Empty State */
.empty-state {
  background: #fff;
  border-radius: 12px;
  padding: 80px 24px;
  text-align: center;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.empty-content svg {
  width: 64px;
  height: 64px;
  color: #ccc;
}

.empty-content p {
  font-size: 1rem;
  color: #666;
}

.btn-create-empty {
  padding: 12px 24px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-create-empty:hover {
  background: #9665ff;
  transform: translateY(-2px);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 24px;
}

.modal-content {
  background: #fff;
  border-radius: 16px;
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-large {
  max-width: 900px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: rgba(0, 0, 0, 0.05);
}

.modal-close svg {
  width: 20px;
  height: 20px;
  color: #666;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

/* Form Styles */
.group-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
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

.form-label.required::after {
  content: ' *';
  color: #e74c3c;
}

.form-input,
.form-select,
.form-textarea {
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 8px;
  font-size: 0.9375rem;
  color: #333;
  transition: all 0.2s ease;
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
  min-height: 80px;
}

.input-hint {
  font-size: 0.75rem;
  color: #999;
}

.btn-cancel,
.btn-submit {
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-submit {
  background: #A87BFF;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-submit:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-2px);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* Members Modal */
.members-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.members-count {
  display: flex;
  align-items: center;
  gap: 12px;
}

.count-label {
  font-size: 0.9375rem;
  color: #666;
}

.count-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #A87BFF;
}

.btn-add-member {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-add-member:hover {
  background: #9665ff;
  transform: translateY(-2px);
}

.btn-add-member svg {
  width: 16px;
  height: 16px;
}

.members-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  gap: 16px;
}

.members-loading p {
  color: #666;
}

.members-table-wrapper {
  overflow-x: auto;
}

.members-table {
  width: 100%;
  border-collapse: collapse;
}

.members-table th,
.members-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.members-table th {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  background: rgba(0, 0, 0, 0.02);
}

.members-table td {
  font-size: 0.9375rem;
  color: #333;
}

.member-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.member-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: #fff;
  border-radius: 50%;
  font-size: 0.875rem;
  font-weight: 600;
}

.member-name {
  font-weight: 500;
}

.member-spent {
  font-weight: 600;
  color: #2ecc71;
}

.btn-remove {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  border: none;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-remove:hover {
  background: rgba(231, 76, 60, 0.2);
}

.btn-remove svg {
  width: 14px;
  height: 14px;
}

.empty-members {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 60px 24px;
}

.empty-members svg {
  width: 64px;
  height: 64px;
  color: #ccc;
}

.empty-members p {
  color: #666;
}

.btn-add-member-empty {
  padding: 10px 20px;
  background: #A87BFF;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-add-member-empty:hover {
  background: #9665ff;
  transform: translateY(-2px);
}

/* Modal Transitions */
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95) translateY(20px);
}

/* Responsive Design */
@media (max-width: 1200px) {
  .groups-grid {
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  }
}

@media (max-width: 992px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .groups-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .customer-groups-page {
    padding: 16px;
  }

  .header-actions {
    flex-direction: column;
    align-items: flex-start;
  }

  .btn-create {
    width: 100%;
    justify-content: center;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .group-stats {
    flex-wrap: wrap;
    gap: 16px;
  }

  .card-actions {
    flex-direction: column;
  }

  .action-btn {
    width: 100%;
  }

  .members-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .btn-add-member {
    width: 100%;
    justify-content: center;
  }

  .members-table {
    font-size: 0.8125rem;
  }

  .members-table th,
  .members-table td {
    padding: 12px 8px;
  }

  .btn-remove {
    padding: 6px 10px;
    font-size: 0.75rem;
  }
}

@media (max-width: 480px) {
  .stat-value {
    font-size: 1.5rem;
  }

  .page-title {
    font-size: 1.25rem;
  }
}
</style>
