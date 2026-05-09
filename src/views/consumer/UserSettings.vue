<script setup>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

const currentUser = computed(() => store.getters['auth/currentUser'])
const username = computed(() => currentUser.value?.nickname || 'user')

const activeSection = ref('account')

const sections = [
  { id: 'account', label: 'Account Settings', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0 4 4 0 01-8 0zM12 14a2 2 0 100-4 2 2 0 000 4zM12 14a2 2 0 100-4 2 2 0 000 4z' },
  { id: 'security', label: 'Security', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
  { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
  { id: 'privacy', label: 'Privacy', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' }
]

const accountForm = ref({
  nickname: currentUser.value?.nickname || '',
  email: currentUser.value?.email || '',
  phone: '',
  birthday: ''
})

const securitySettings = ref({
  twoFactorAuth: false,
  loginNotifications: true
})

const notificationSettings = ref({
  emailNotifications: true,
  pushNotifications: true,
  orderUpdates: true,
  promotions: false,
  newsletter: true
})

const privacySettings = ref({
  profileVisibility: 'public',
  showPurchaseHistory: false,
  allowReviews: true
})

const handleLogout = () => {
  store.dispatch('auth/logout')
  router.push({ name: 'Home' })
}

const saveSettings = () => {
  console.log('Saving settings...')
}
</script>

<template>
  <div class="user-settings-page">
    <div class="page-header">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Manage your account preferences and privacy settings</p>
    </div>

    <div class="settings-layout">
      <nav class="settings-nav">
        <button
          v-for="section in sections"
          :key="section.id"
          class="nav-item"
          :class="{ active: activeSection === section.id }"
          @click="activeSection = section.id"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="section.icon" />
          </svg>
          <span>{{ section.label }}</span>
        </button>
      </nav>

      <div class="settings-content">
        <div v-if="activeSection === 'account'" class="settings-section">
          <h2 class="section-title">Account Settings</h2>
          <div class="settings-card">
            <div class="form-group">
              <label class="form-label">Nickname</label>
              <input
                type="text"
                v-model="accountForm.nickname"
                class="form-input"
                placeholder="Enter your nickname"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input
                type="email"
                v-model="accountForm.email"
                class="form-input"
                disabled
              />
              <span class="form-hint">Email cannot be changed</span>
            </div>
            <div class="form-group">
              <label class="form-label">Phone Number</label>
              <input
                type="tel"
                v-model="accountForm.phone"
                class="form-input"
                placeholder="Enter your phone number"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Birthday</label>
              <input
                type="date"
                v-model="accountForm.birthday"
                class="form-input"
              />
            </div>
          </div>
        </div>

        <div v-if="activeSection === 'security'" class="settings-section">
          <h2 class="section-title">Security Settings</h2>
          <div class="settings-card">
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Two-Factor Authentication</span>
                <span class="toggle-desc">Add an extra layer of security to your account</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="securitySettings.twoFactorAuth" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Login Notifications</span>
                <span class="toggle-desc">Get notified when someone logs into your account</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="securitySettings.loginNotifications" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="action-group">
              <button class="btn btn-outline">Change Password</button>
            </div>
          </div>
        </div>

        <div v-if="activeSection === 'notifications'" class="settings-section">
          <h2 class="section-title">Notification Preferences</h2>
          <div class="settings-card">
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Email Notifications</span>
                <span class="toggle-desc">Receive notifications via email</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="notificationSettings.emailNotifications" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Push Notifications</span>
                <span class="toggle-desc">Receive push notifications in browser</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="notificationSettings.pushNotifications" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Order Updates</span>
                <span class="toggle-desc">Get notified about your order status changes</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="notificationSettings.orderUpdates" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Promotions</span>
                <span class="toggle-desc">Receive promotional offers and discounts</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="notificationSettings.promotions" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Newsletter</span>
                <span class="toggle-desc">Subscribe to our weekly newsletter</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="notificationSettings.newsletter" />
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div v-if="activeSection === 'privacy'" class="settings-section">
          <h2 class="section-title">Privacy Settings</h2>
          <div class="settings-card">
            <div class="form-group">
              <label class="form-label">Profile Visibility</label>
              <select v-model="privacySettings.profileVisibility" class="form-select">
                <option value="public">Public - Anyone can see your profile</option>
                <option value="friends">Friends - Only friends can see your profile</option>
                <option value="private">Private - Only you can see your profile</option>
              </select>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Show Purchase History</span>
                <span class="toggle-desc">Allow others to see your purchase history</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="privacySettings.showPurchaseHistory" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="toggle-group">
              <div class="toggle-info">
                <span class="toggle-label">Allow Reviews</span>
                <span class="toggle-desc">Let others leave reviews on your profile</span>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" v-model="privacySettings.allowReviews" />
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div class="settings-actions">
          <button class="btn btn-primary" @click="saveSettings">Save Changes</button>
          <button class="btn btn-danger" @click="handleLogout">Log out</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-settings-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-header {
  margin-bottom: 8px;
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

.settings-layout {
  display: flex;
  gap: 24px;
}

.settings-nav {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.nav-item:hover {
  background: rgba(168, 123, 255, 0.08);
  color: #A87BFF;
}

.nav-item.active {
  background: #A87BFF;
  color: #fff;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.settings-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.settings-section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 20px 0;
}

.settings-card {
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

.form-input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.form-hint {
  font-size: 0.75rem;
  color: #999;
}

.toggle-group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.toggle-group:last-child {
  border-bottom: none;
}

.toggle-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toggle-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #1a1a1a;
}

.toggle-desc {
  font-size: 0.75rem;
  color: #999;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 24px;
}

.toggle-switch input {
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

.toggle-switch input:checked + .toggle-slider {
  background-color: #A87BFF;
}

.toggle-switch input:checked + .toggle-slider:before {
  transform: translateX(24px);
}

.action-group {
  display: flex;
  gap: 12px;
  padding-top: 16px;
}

.settings-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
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
  color: #fff;
}

.btn-primary:hover {
  background: #9668e8;
}

.btn-outline {
  background: #fff;
  color: #A87BFF;
  border: 1px solid #A87BFF;
}

.btn-outline:hover {
  background: rgba(168, 123, 255, 0.08);
}

.btn-danger {
  background: #fff;
  color: #ef4444;
  border: 1px solid #ef4444;
}

.btn-danger:hover {
  background: #fef2f2;
}

@media (max-width: 1024px) {
  .settings-layout {
    flex-direction: column;
  }

  .settings-nav {
    width: 100%;
    flex-direction: row;
    overflow-x: auto;
  }

  .nav-item {
    white-space: nowrap;
  }
}

@media (max-width: 768px) {
  .settings-section {
    padding: 16px;
  }
}
</style>
