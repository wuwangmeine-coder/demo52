<template>
  <div class="consumer-messages">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading conversations...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="fetchConversations" class="retry-btn">Retry</button>
    </div>

    <div v-else-if="!conversations.length" class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon">
        <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
      <p>No messages yet</p>
      <span class="empty-subtext">Conversations will appear here after you place orders or contact merchants</span>
    </div>

    <div v-else class="chat-workspace" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
      <aside class="conversation-sidebar">
        <div class="sidebar-toolbar">
          <button class="sidebar-toggle-btn" @click="toggleSidebar" :title="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
            <svg v-if="isSidebarCollapsed" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="toggle-icon">
              <path d="M9 18l6-6-6-6" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="toggle-icon">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <input
            v-if="!isSidebarCollapsed"
            v-model.trim="searchKeyword"
            type="text"
            placeholder="Search merchants or stores"
            class="search-input"
          />
        </div>

        <div class="conversation-list" :class="{ 'collapsed-list': isSidebarCollapsed }">
          <button
            v-for="conversation in filteredConversations"
            :key="conversation.merchant.id"
            type="button"
            class="conversation-item"
            :class="{ 
              active: selectedMerchantId === conversation.merchant.id,
              'collapsed-item': isSidebarCollapsed 
            }"
            @click="selectConversation(conversation)"
          >
            <div class="avatar-wrapper" @mouseenter="showTooltip(conversation)" @mouseleave="hideTooltip">
              <img
                :src="getMerchantAvatar(conversation.merchant)"
                :alt="conversation.merchant.storeName || conversation.merchant.nickname || 'Merchant'"
                class="conversation-avatar"
                @error="handleAvatarError($event, conversation.merchant)"
              />
              <div v-if="hoveredConversation?.merchant?.id === conversation.merchant.id" class="avatar-tooltip" :class="{ 'tooltip-left': isSidebarCollapsed }">
                <div class="tooltip-name">{{ conversation.merchant.storeName || conversation.merchant.nickname || 'Merchant' }}</div>
                <div class="tooltip-product">
                  {{ conversation.lastMessage || 'No messages yet' }}
                </div>
                <div class="tooltip-orders">
                  {{ conversation.messageCount }} message(s) · {{ conversation.unreadCount || 0 }} unread
                </div>
              </div>
            </div>
            <template v-if="!isSidebarCollapsed">
              <div class="conversation-body">
                <div class="conversation-meta">
                  <span class="conversation-name">{{ conversation.merchant.storeName || conversation.merchant.nickname || 'Merchant' }}</span>
                  <span class="conversation-time">{{ formatTime(conversation.lastMessageAt) }}</span>
                </div>
                <div class="conversation-preview">{{ conversation.lastMessage || 'No messages yet' }}</div>
              </div>
              <span v-if="conversation.unreadCount > 0" class="conversation-unread">
                {{ conversation.unreadCount > 99 ? '99+' : conversation.unreadCount }}
              </span>
            </template>
          </button>
        </div>
      </aside>

      <section v-if="selectedConversation && selectedMerchantId" class="chat-panel">
        <header class="chat-header">
          <div class="chat-user">
            <div class="avatar-wrapper-header" @mouseenter="showHeaderTooltip = true" @mouseleave="showHeaderTooltip = false">
              <img
                :src="getMerchantAvatar(selectedConversation.merchant)"
                :alt="selectedConversation.merchant.storeName || 'Merchant'"
                class="chat-user-avatar"
                @error="handleAvatarError($event, selectedConversation.merchant)"
              />
              <div v-if="showHeaderTooltip" class="avatar-tooltip">
                <div class="tooltip-name">{{ selectedConversation.merchant.storeName || selectedConversation.merchant.nickname || 'Merchant' }}</div>
                <div class="tooltip-product">
                  {{ selectedConversation.messageCount }} message(s) · {{ selectedConversation.unreadCount || 0 }} unread
                </div>
                <div class="tooltip-orders">
                  {{ currentOrder ? `Order #${currentOrder.orderNumber || currentOrder.id}` : 'No active order' }}
                </div>
              </div>
            </div>
          </div>
          <button class="view-store-btn" @click="goToStore(selectedConversation.merchant.id)">
            View Store
          </button>
        </header>

        <div class="chat-messages" ref="messagesContainer">
          <template v-for="(message, index) in messages" :key="message.id">
            <div
              v-if="shouldShowTimeDivider(message, index)"
              class="time-divider"
            >
              {{ formatTimeDivider(message.createdAt) }}
            </div>
            <div
              class="message-row"
              :class="message.sender"
            >
              <div v-if="message.type === 'system'" class="system-message">
                {{ message.content }}
              </div>
              <template v-else>
                <img
                  :src="message.sender === 'consumer' ? getConsumerAvatar() : getMerchantAvatar(selectedConversation.merchant)"
                  :alt="message.sender"
                  class="message-avatar"
                />
                <div class="message-content">
                  <div class="message-bubble">{{ message.content }}</div>
                </div>
              </template>
            </div>
          </template>
          
          <div v-if="!messages.length" class="no-messages">
            <p>Start a conversation with this merchant</p>
          </div>
        </div>

        <div class="chat-composer">
          <textarea
            v-model="draftMessage"
            class="composer-input"
            rows="2"
            placeholder="Type your message to the merchant, press Enter to send, Shift + Enter for new line"
            @keydown.enter.exact.prevent="sendMessage"
          ></textarea>
        </div>
      </section>

      <div v-else class="no-conversation-selected">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="select-icon">
          <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <p>Select a conversation to start messaging</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import api from '@/api'

const router = useRouter()
const store = useStore()

const CHAT_STORAGE_KEY = 'consumer-message-workspace-v1'

const conversations = ref([])
const messages = ref([])
const loading = ref(false)
const error = ref(null)
const sending = ref(false)
const draftMessage = ref('')
const searchKeyword = ref('')
const selectedMerchantId = ref(null)
const currentOrder = ref(null)
const totalUnreadCount = ref(0)
const messagesContainer = ref(null)
const hoveredConversation = ref(null)
const showHeaderTooltip = ref(false)
const isSidebarCollapsed = ref(false)

const currentUser = computed(() => store.getters['auth/currentUser'] || {})

const filteredConversations = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()
  if (!keyword) {
    return conversations.value
  }

  return conversations.value.filter(conversation => {
    const storeName = String(conversation.merchant?.storeName || '').toLowerCase()
    const merchantName = String(conversation.merchant?.nickname || '').toLowerCase()
    const lastMessage = String(conversation?.lastMessage || '').toLowerCase()

    return storeName.includes(keyword) || 
           merchantName.includes(keyword) || 
           lastMessage.includes(keyword)
  })
})

const selectedConversation = computed(() => {
  return conversations.value.find(c => c.merchant.id === selectedMerchantId.value) || null
})

const fetchConversations = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await api.get('/consumer/messages/conversations')
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to load conversations')
    }

    conversations.value = response.data || []
    
    const unreadResponse = await api.get('/consumer/messages/unread-count')
    if (unreadResponse.success) {
      totalUnreadCount.value = unreadResponse.data?.unreadCount || 0
    }
  } catch (err) {
    error.value = err.message || 'Loading failed'
  } finally {
    loading.value = false
  }
}

const fetchMessages = async (merchantId) => {
  if (!merchantId) return

  try {
    const response = await api.get(`/consumer/messages/merchant/${merchantId}`)
    
    if (response.success) {
      messages.value = response.data || []
      
      await nextTick()
      scrollToBottom()
    }
  } catch (err) {
    console.error('Failed to fetch messages:', err)
  }
}

const selectConversation = (conversation) => {
  selectedMerchantId.value = conversation.merchant.id
  
  if (conversation.unreadCount > 0) {
    markAllAsRead(conversation.merchant.id)
  }
  
  fetchMessages(conversation.merchant.id)
  
  loadCurrentOrder(conversation.merchant.id)
}

const markAllAsRead = async (merchantId) => {
  try {
    await api.put(`/consumer/messages/merchant/${merchantId}/read-all`)
    
    const conversation = conversations.value.find(c => c.merchant.id === merchantId)
    if (conversation) {
      conversation.unreadCount = 0
    }
    
    totalUnreadCount.value = Math.max(0, totalUnreadCount.value - (conversation?.unreadCount || 0))
  } catch (err) {
    console.error('Failed to mark as read:', err)
  }
}

const sendMessage = async () => {
  if (!draftMessage.value.trim() || !selectedMerchantId.value || sending.value) {
    return
  }

  sending.value = true
  const content = draftMessage.value.trim()

  try {
    let orderId = null
    if (currentOrder.value?.id) {
      orderId = String(currentOrder.value.id)
      if (orderId === 'null' || orderId === 'undefined' || orderId.trim() === '') {
        orderId = null
      }
    }

    console.log('Sending message:', {
      merchantId: selectedMerchantId.value,
      content,
      orderId,
      orderType: typeof currentOrder.value?.id
    })

    const response = await api.post(`/consumer/messages/merchant/${selectedMerchantId.value}`, {
      content,
      type: 'text',
      orderId
    })

    if (response.success) {
      const newMessage = response.data

      messages.value.push({
        ...newMessage,
        sender: 'consumer',
        isRead: false
      })

      const conversation = conversations.value.find(c => c.merchant.id === selectedMerchantId.value)
      if (conversation) {
        conversation.lastMessage = content
        conversation.lastMessageAt = new Date().toISOString()
        conversation.messageCount += 1
      }

      draftMessage.value = ''

      await nextTick()
      scrollToBottom()
    }
  } catch (err) {
    console.error('Failed to send message:', err)
    alert('Failed to send message: ' + (err.response?.data?.message || err.message || 'Unknown error'))
  } finally {
    sending.value = false
  }
}

const loadCurrentOrder = async (merchantId) => {
  try {
    const orderResponse = await api.get('/orders/my')
    
    if (orderResponse.success && orderResponse.data) {
      const merchantOrders = orderResponse.data.filter(order => {
        return order.items?.some(item => {
          const product = item.product
          return product?.store?.merchant?.id === merchantId ||
                 product?.storeId === merchantId
        })
      })

      if (merchantOrders.length > 0) {
        const latestOrder = merchantOrders[0]
        
        currentOrder.value = {
          id: latestOrder.id,
          orderNumber: latestOrder.orderNumber,
          status: latestOrder.status,
          paymentStatus: latestOrder.paymentStatus,
          productNames: latestOrder.items?.map(item => item.product?.name).filter(Boolean) || [],
          productImage: latestOrder.items?.[0]?.product?.image || ''
        }
      } else {
        currentOrder.value = null
      }
    }
  } catch (err) {
    console.error('Failed to load order:', err)
    currentOrder.value = null
  }
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const goToStore = (merchantId) => {
  router.push(`/store/${merchantId}`)
}

const getConsumerAvatar = () => {
  const avatar = currentUser.value?.avatar
  if (avatar) {
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar
    }
    return `http://localhost:8080${avatar}`
  }
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.value?.nickname || 'Customer')}&backgroundColor=a87bff&textColor=ffffff`
}

const getMerchantAvatar = (merchant = {}) => {
  const avatar = merchant?.avatar
  if (avatar) {
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar
    }
    return `http://localhost:8080${avatar}`
  }
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(merchant?.storeName || merchant?.nickname || 'merchant')}&backgroundColor=c4b5fd&textColor=7c3aed`
}

const getStatusLabel = (status) => {
  const labels = {
    PAID: 'Pending Shipment',
    PROCESSING: 'Processing',
    SHIPPED: 'Shipped',
    DELIVERED: 'Delivered',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    PENDING_PAYMENT: 'Pending Payment'
  }
  return labels[String(status || '').toUpperCase()] || (status || 'Unknown')
}

const getStatusClass = (status) => {
  const normalized = String(status || '').toLowerCase()
  if (normalized === 'shipped' || normalized === 'delivered' || normalized === 'completed') {
    return 'success'
  }
  if (normalized === 'cancelled' || normalized === 'canceled') {
    return 'danger'
  }
  return 'pending'
}

const formatTime = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date

  if (isNaN(date.getTime())) return ''

  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays < 7) return `${diffDays} days ago`

  return date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit'
  })
}

const formatFullTime = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (isNaN(date.getTime())) return String(dateString)

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleAvatarError = (event, user) => {
  const target = event.target
  if (user?.storeName || user?.nickname) {
    target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.storeName || user.nickname)}&backgroundColor=c4b5fd&textColor=7c3aed`
  } else {
    target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.value?.nickname || 'User')}&backgroundColor=a87bff&textColor=ffffff`
  }
  target.onerror = null
}

const showTooltip = (conversation) => {
  hoveredConversation.value = conversation
}

const hideTooltip = () => {
  hoveredConversation.value = null
}

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const TIME_DIVIDER_THRESHOLD = 5 * 60 * 1000

const toTimestamp = (value) => {
  if (!value) {
    return 0
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

const shouldShowTimeDivider = (message, index) => {
  if (message.type === 'system' || index === 0) {
    return false
  }

  const prevMessage = messages.value[index - 1]
  if (!prevMessage || prevMessage.type === 'system') {
    return false
  }

  const currentTime = toTimestamp(message.createdAt)
  const prevTime = toTimestamp(prevMessage.createdAt)

  return (currentTime - prevTime) > TIME_DIVIDER_THRESHOLD
}

const formatTimeDivider = (dateString) => {
  if (!dateString) {
    return ''
  }

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  const isYesterday = date.toDateString() === yesterday.toDateString()

  if (isToday) {
    return `Today ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
  }

  if (isYesterday) {
    return `Yesterday ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchConversations()
})

watch(filteredConversations, (list) => {
  if (!list.length) {
    selectedMerchantId.value = null
    return
  }

  const currentExists = list.some(c => c.merchant.id === selectedMerchantId.value)
  if (!currentExists && list.length > 0) {
    selectConversation(list[0])
  }
}, { immediate: true })
</script>

<style scoped>
.consumer-messages {
  background: #ffffff;
  border-radius: 12px;
  padding: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  height: calc(100vh - 160px);
  display: flex;
  flex-direction: column;
}

.messages-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.messages-header h2 {
  font-size: 1.375rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 6px;
}

.header-subtitle {
  margin: 0;
  color: #6b7280;
  font-size: 0.875rem;
}

.unread-badge {
  background: #a87bff;
  color: #ffffff;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 420px;
  color: #6b7280;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(168, 123, 255, 0.16);
  border-top-color: #a87bff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-icon {
  width: 52px;
  height: 52px;
  color: #d1d5db;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 8px;
  color: #374151;
}

.empty-subtext {
  font-size: 0.875rem;
  color: #9ca3af;
}

.retry-btn {
  margin-top: 16px;
  padding: 10px 24px;
  background: #a87bff;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  cursor: pointer;
}

.chat-workspace {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  border: 1px solid #ede9fe;
  border-radius: 16px;
  overflow: hidden;
  flex: 1;
  background: #f8fafc;
  transition: grid-template-columns 0.3s ease;
}

.chat-workspace.sidebar-collapsed {
  grid-template-columns: 72px minmax(0, 1fr);
}

.conversation-sidebar {
  background: #f9fafb;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  min-width: 0;
  transition: width 0.3s ease;
  overflow: hidden;
}

.sidebar-toolbar {
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sidebar-toggle-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: #f3f4f6;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.sidebar-toggle-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.toggle-icon {
  width: 16px;
  height: 16px;
}

.search-input {
  width: 100%;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 0.875rem;
  color: #374151;
  outline: none;
}

.search-input:focus {
  border-color: #c4b5fd;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.12);
}

.conversation-list {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.conversation-list.collapsed-list {
  align-items: center;
  padding: 8px 0;
}

.conversation-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-bottom: 1px solid #f1f5f9;
  text-align: left;
  cursor: pointer;
  position: relative;
}

.conversation-item:hover {
  background: rgba(168, 123, 255, 0.06);
}

.conversation-item.active {
  background: rgba(168, 123, 255, 0.12);
}

.conversation-item.collapsed-item {
  justify-content: center;
  padding: 10px;
  border-bottom: none;
}

.conversation-item.collapsed-item .conversation-avatar {
  width: 44px;
  height: 44px;
}

.avatar-wrapper,
.avatar-wrapper-header {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
}

.conversation-avatar,
.chat-user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.15);
}

.conversation-body {
  flex: 1;
  min-width: 0;
}

.conversation-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 6px;
}

.conversation-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #111827;
}

.conversation-time {
  font-size: 0.75rem;
  color: #9ca3af;
  white-space: nowrap;
}

.conversation-preview,
.conversation-orders {
  font-size: 0.8125rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conversation-orders {
  margin-top: 4px;
}

.conversation-unread {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: #a87bff;
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-tooltip {
  position: absolute;
  left: 60px;
  top: 50%;
  transform: translateY(-50%);
  background: #1f2937;
  color: #ffffff;
  padding: 12px 18px;
  border-radius: 10px;
  font-size: 0.8125rem;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: tooltipFadeIn 0.2s ease-out;
  pointer-events: none;
  min-width: 300px;
  max-width: 450px;
}

.avatar-tooltip::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 50%;
  transform: translateY(-50%) rotate(45deg);
  width: 12px;
  height: 12px;
  background: #1f2937;
}

.avatar-tooltip.tooltip-left {
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%);
}

.tooltip-name {
  font-weight: 600;
  margin-bottom: 4px;
  color: #ffffff;
}

.tooltip-product {
  color: #e5e7eb;
  font-size: 0.8rem;
  margin-bottom: 3px;
  white-space: normal;
  word-break: break-word;
  line-height: 1.4;
}

.tooltip-orders {
  color: #9ca3af;
  font-size: 0.7rem;
  margin-top: 2px;
}

@keyframes tooltipFadeIn {
  from {
    opacity: 0;
    transform: translateY(-50%) translateX(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }
}

.chat-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #ffffff;
  overflow: hidden;
}

.chat-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px 0;
  background: transparent;
  border-bottom: none;
}

.chat-user {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.view-store-btn {
  padding: 10px 16px;
  border-radius: 10px;
  background: #f5f3ff;
  color: #7c3aed;
  font-size: 0.875rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-store-btn:hover {
  background: #ede9fe;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px;
  background: linear-gradient(180deg, #fcfcfd 0%, #ffffff 100%);
  min-height: 0;
}

.time-divider {
  text-align: center;
  padding: 12px 0;
  margin: 8px 0;
  font-size: 0.75rem;
  color: #9ca3af;
  position: relative;
}

.time-divider::before,
.time-divider::after {
  content: '';
  position: absolute;
  top: 50%;
  width: calc(50% - 60px);
  height: 1px;
  background: #e5e7eb;
}

.time-divider::before {
  left: 0;
}

.time-divider::after {
  right: 0;
}

.message-row {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  margin-bottom: 24px;
  gap: 12px;
}

.message-row.consumer {
  justify-content: flex-end;
}

.message-row.merchant {
  justify-content: flex-start;
}

.message-row.system {
  justify-content: center;
}

.message-avatar {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  max-width: 44px !important;
  max-height: 44px !important;
  border-radius: 50% !important;
  object-fit: cover !important;
  flex-shrink: 0 !important;
  flex-grow: 0 !important;
  align-self: center !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  padding: 0 !important;
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(124, 58, 237, 0.15);
  display: inline-block !important;
  vertical-align: middle !important;
}

.message-row.consumer .message-avatar {
  order: 2;
}

.message-row.merchant .message-avatar {
  order: 0;
}

.message-row.consumer .message-content {
  align-items: flex-end;
}

.message-content {
  display: flex !important;
  flex-direction: column !important;
  max-width: min(60%, 480px);
  min-width: 0;
}

.message-bubble {
  padding: 12px 14px;
  border-radius: 16px;
  font-size: 0.875rem;
  line-height: 1.65;
  word-break: break-word;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.message-row.consumer .message-bubble {
  background: #a87bff;
  color: #ffffff;
  border-bottom-right-radius: 6px;
}

.message-row.merchant .message-bubble {
  background: #f3f4f6;
  color: #111827;
  border-bottom-left-radius: 6px;
}

.system-message {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 80%;
  padding: 8px 14px;
  border-radius: 999px;
  background: #f5f3ff;
  color: #7c3aed;
  font-size: 0.75rem;
  text-align: center;
}

.no-messages {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: #9ca3af;
  font-size: 0.875rem;
}

.no-conversation-selected {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 720px;
  color: #9ca3af;
  gap: 16px;
}

.select-icon {
  width: 64px;
  height: 64px;
  color: #d1d5db;
}

.chat-composer {
  border-top: 1px solid #f3f4f6;
  padding: 10px 24px 12px;
  background: #ffffff;
  margin-top: auto;
}

.composer-input {
  width: 100%;
  resize: vertical;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 0.875rem;
  line-height: 1.5;
  outline: none;
}

.composer-input:focus {
  border-color: #c4b5fd;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.12);
}

.send-btn:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

@media (max-width: 1200px) {
  .chat-workspace {
    grid-template-columns: 280px minmax(0, 1fr);
  }
}

@media (max-width: 900px) {
  .chat-workspace {
    grid-template-columns: 1fr;
  }

  .conversation-sidebar {
    border-right: none;
    border-bottom: 1px solid #e5e7eb;
    max-height: 320px;
  }

  .chat-header {
    flex-direction: column;
    align-items: stretch;
  }

  .view-store-btn {
    width: 100%;
  }
}
</style>
