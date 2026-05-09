<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import FloatingInput from '@/components/common/FloatingInput.vue'
import { isMerchantRole, normalizeRole } from '@/utils/auth'

const store = useStore()
const router = useRouter()

const currentUser = computed(() => store.getters['auth/currentUser'])
const userRole = computed(() => store.getters['auth/userRole'])
const normalizedUserRole = computed(() => normalizeRole(userRole.value))
const isMerchant = computed(() => isMerchantRole(userRole.value))
const username = computed(() => currentUser.value?.nickname || 'user')

const fileInput = ref(null)
const uploading = ref(false)

const userAvatar = computed(() =>
  currentUser.value?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'
)

const triggerUpload = () => {
  if (uploading.value) return
  fileInput.value?.click()
}

const validateFileType = (file) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/svg']
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
  const fileName = (file.name || '').toLowerCase()
  const fileExtension = fileName.substring(fileName.lastIndexOf('.'))
  
  const isMimeTypeValid = allowedMimeTypes.includes(file.type)
  const isExtensionValid = allowedExtensions.includes(fileExtension)
  
  return isMimeTypeValid || isExtensionValid
}

const handleFileChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!validateFileType(file)) {
    alert(`Invalid file type: ${file.type || 'unknown'}. Only PNG, JPEG, WebP, GIF, and SVG files are allowed.`)
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    alert('File size exceeds 5MB limit.')
    return
  }

  uploading.value = true
  const result = await store.dispatch('auth/updateAvatar', file)
  uploading.value = false
  event.target.value = ''

  if (result.success) {
    alert('Avatar updated successfully!')
  } else {
    alert(result.message || 'Failed to upload avatar')
  }
}

const isEditing = ref(false)
const editForm = ref({
  nickname: '',
  email: ''
})
const isLoading = ref(false)

const userStats = {
  memberSince: 'January 2024',
  totalOrders: 28,
  totalSpent: 2456.80,
  points: 2580
}

const quickActions = computed(() => [
  { id: 'orders', label: 'My Orders', icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2', route: `/${username.value}/orders` },
  { id: 'addresses', label: 'My Addresses', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', route: `/${username.value}/addresses` },
  { id: 'assets', label: 'My Assets', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z', route: `/${username.value}/assets` },
  { id: 'settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z', route: `/${username.value}/settings` }
])

onMounted(() => {
  if (currentUser.value) {
    editForm.value.nickname = currentUser.value.nickname
    editForm.value.email = currentUser.value.email
  }
})

const startEdit = () => {
  isEditing.value = true
  editForm.value.nickname = currentUser.value?.nickname || ''
  editForm.value.email = currentUser.value?.email || ''
}

const cancelEdit = () => {
  isEditing.value = false
}

const saveEdit = async () => {
  if (!editForm.value.nickname?.trim()) {
    alert('Nickname cannot be empty')
    return
  }

  if (!editForm.value.email?.trim()) {
    alert('Email cannot be empty')
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(editForm.value.email.trim())) {
    alert('Invalid email format')
    return
  }

  isLoading.value = true
  try {
    const result = await store.dispatch('auth/updateProfile', {
      nickname: editForm.value.nickname.trim(),
      email: editForm.value.email.trim()
    })
    isLoading.value = false

    if (result.success) {
      isEditing.value = false
      const newNickname = editForm.value.nickname.trim()
      router.replace(`/${newNickname}/profile`)
      alert('Profile updated successfully!')
    } else {
      alert(result.message || 'Failed to update profile')
    }
  } catch (err) {
    console.error('[Profile] saveEdit error:', err)
    isLoading.value = false
    alert('Error: ' + (err.message || 'Unknown error'))
  }
}

const navigateTo = (route) => {
  router.push(route)
}

const goToMerchantCenter = () => {
  router.push({ name: 'MerchantDashboard' })
}

const logout = () => {
  store.dispatch('auth/logout')
  router.push({ name: 'Home' })
}

const getRoleName = (role) => {
  return isMerchantRole(role) ? 'Merchant' : 'Consumer'
}
</script>

<template>
  <div class="profile-content">
    <div class="content-area">
      <div class="welcome-section">
        <div class="welcome-text">
          <div class="user-info-wrapper">
            <div class="avatar-container" @click="triggerUpload">
              <img
                :src="userAvatar"
                :alt="currentUser?.nickname"
                class="user-avatar avatar-img"
              />
              <div class="avatar-overlay" v-if="!uploading">
                <svg class="camera-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                <span class="overlay-text">Change Avatar</span>
              </div>
              <div class="avatar-loading" v-if="uploading">
                <div class="spinner"></div>
              </div>
              <input
                type="file"
                ref="fileInput"
                accept=".jpg,.jpeg,.png,.webp,.gif,.svg,image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                class="hidden-input"
                @change="handleFileChange"
              />
            </div>
            <div class="user-details">
              <h1 class="welcome-title">Hello, {{ currentUser?.nickname || 'User' }}!</h1>
              <p class="welcome-subtitle">
                <span class="role-badge" :class="normalizedUserRole.toLowerCase()">
                  {{ getRoleName(userRole) }}
                </span>
                <span class="member-since">Member since {{ userStats.memberSince }}</span>
              </p>
            </div>
          </div>
          <button v-if="!isEditing" class="edit-profile-btn" @click="startEdit">
            <svg class="edit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit Profile
          </button>
        </div>
      </div>

      <div v-if="isEditing" class="edit-form-section">
        <div class="edit-card">
          <form class="edit-form" @submit.prevent="saveEdit">
            <FloatingInput
              v-model="editForm.nickname"
              type="text"
              label="Nickname"
            />
            <FloatingInput
              v-model="editForm.email"
              type="email"
              label="Email"
            />
            <div class="edit-actions">
              <button type="button" class="cancel-btn" @click="cancelEdit">Cancel</button>
              <button type="submit" class="save-btn" :disabled="isLoading">
                {{ isLoading ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div v-else class="info-section">
        <div class="info-card">
          <div class="info-header">
            <h2 class="section-title">Personal Information</h2>
          </div>
          <div class="info-list">
            <div class="info-item">
              <span class="info-label">Nickname</span>
              <span class="info-value">{{ currentUser?.nickname || 'Not set' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Email</span>
              <span class="info-value">{{ currentUser?.email || 'Not set' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Role</span>
              <span class="info-value">{{ getRoleName(userRole) }}</span>
            </div>
          </div>
        </div>
      </div>

      <section class="stats-section">
        <h2 class="section-title">Account Overview</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">{{ userStats.totalOrders }}</div>
            <div class="stat-label">Total Orders</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${{ userStats.totalSpent.toFixed(2) }}</div>
            <div class="stat-label">Total Spent</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ userStats.points.toLocaleString() }}</div>
            <div class="stat-label">Points Balance</div>
          </div>
          <div class="stat-card highlight">
            <div class="stat-value">Gold</div>
            <div class="stat-label">Member Level</div>
          </div>
        </div>
      </section>

      <section class="quick-actions-section">
        <h2 class="section-title">Quick Actions</h2>
        <div class="actions-grid">
          <div
            v-for="action in quickActions"
            :key="action.id"
            class="action-card"
            @click="navigateTo(action.route)"
          >
            <div class="action-icon-wrapper">
              <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path :d="action.icon" />
              </svg>
            </div>
            <div class="action-content">
              <span class="action-label">{{ action.label }}</span>
            </div>
            <svg class="action-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <div
            v-if="isMerchant"
            class="action-card merchant"
            @click="goToMerchantCenter"
          >
            <div class="action-icon-wrapper">
              <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 3h18v18H3V3z" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
            </div>
            <div class="action-content">
              <span class="action-label">Seller Center</span>
            </div>
            <svg class="action-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </section>

      <div class="logout-section">
        <button class="logout-btn" @click="logout">
          <svg class="logout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Log out
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.content-area {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-section {
  background: linear-gradient(135deg, #A87BFF 0%, #9B6BFF 100%);
  border-radius: 8px;
  padding: 24px;
  color: #fff;
}

.welcome-text {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.user-info-wrapper {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.1);
}

.avatar-container {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  cursor: pointer;
  overflow: hidden;
  flex-shrink: 0;
}

.avatar-container .avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border: none;
  border-radius: 50%;
  transition: filter 0.2s ease;
}

.avatar-container:hover .avatar-img {
  filter: brightness(0.7);
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.avatar-container:hover .avatar-overlay {
  opacity: 1;
}

.camera-icon {
  width: 22px;
  height: 22px;
  color: #fff;
}

.overlay-text {
  font-size: 0.65rem;
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
}

.avatar-loading {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(168, 123, 255, 0.25);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.hidden-input {
  display: none;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.welcome-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.welcome-subtitle {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
}

.role-badge {
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.2);
}

.role-badge.consumer {
  background: rgba(59, 130, 246, 0.3);
}

.role-badge.merchant {
  background: rgba(251, 191, 36, 0.3);
}

.member-since {
  font-size: 0.875rem;
  opacity: 0.9;
}

.edit-profile-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.edit-profile-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.edit-icon {
  width: 18px;
  height: 18px;
}

.edit-form-section,
.info-section {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.edit-card,
.info-card {
  padding: 24px;
}

.info-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
}

.info-item:not(:last-child) {
  border-bottom: 1px solid #f5f5f5;
}

.info-label {
  color: #666;
  font-size: 0.875rem;
}

.info-value {
  color: #1a1a1a;
  font-weight: 500;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.edit-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.cancel-btn,
.save-btn {
  flex: 1;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn {
  background: #f5f5f5;
  color: #666;
  border: 1px solid #e0e0e0;
}

.cancel-btn:hover {
  background: #e8e8e8;
}

.save-btn {
  background: #A87BFF;
  color: #fff;
  border: none;
}

.save-btn:hover:not(:disabled) {
  background: #9668e8;
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.stats-section {
  background: none;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.stat-card.highlight {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.stat-card.highlight .stat-value {
  color: #f59e0b;
}

.stat-label {
  font-size: 0.75rem;
  color: #666;
}

.stat-card.highlight .stat-label {
  color: #92400e;
}

.quick-actions-section {
  background: none;
}

.quick-actions-section .section-title {
  margin-bottom: 16px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.action-card.merchant:hover {
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.25);
}

.action-icon-wrapper {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(168, 123, 255, 0.1);
  border-radius: 10px;
}

.action-card.merchant .action-icon-wrapper {
  background: rgba(251, 191, 36, 0.15);
}

.action-icon {
  width: 22px;
  height: 22px;
  color: #A87BFF;
}

.action-card.merchant .action-icon {
  color: #f59e0b;
}

.action-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.action-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #1a1a1a;
}

.action-arrow {
  width: 18px;
  height: 18px;
  color: #ccc;
}

.logout-section {
  display: flex;
  justify-content: center;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 32px;
  background: #fff;
  color: #ef4444;
  border: 1px solid #ef4444;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: #fef2f2;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
}

.logout-icon {
  width: 20px;
  height: 20px;
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .actions-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .welcome-text {
    flex-direction: column;
    align-items: stretch;
  }

  .edit-profile-btn {
    align-self: flex-end;
  }

  .user-info-wrapper {
    flex-direction: column;
    text-align: center;
  }

  .stats-grid {
    gap: 12px;
  }

  .stat-card {
    padding: 16px;
  }

  .stat-value {
    font-size: 1.5rem;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
