<template>
  <div class="merchant-notifications">
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading message workspace...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="fetchWorkspace" class="retry-btn">Retry</button>
    </div>

    <div v-else-if="!conversations.length" class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <p>No conversations yet</p>
      <span class="empty-subtext">Conversations will appear here after consumers place orders</span>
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
            placeholder="Search consumers or order numbers"
            class="search-input"
          />
        </div>

        <div class="conversation-list" :class="{ 'collapsed-list': isSidebarCollapsed }">
          <button
            v-for="conversation in filteredConversations"
            :key="conversation.key"
            type="button"
            class="conversation-item"
            :class="{ 
              active: selectedConversation?.key === conversation.key,
              'collapsed-item': isSidebarCollapsed 
            }"
            @click="selectConversation(conversation)"
          >
            <div class="avatar-wrapper" @mouseenter="showTooltip(conversation, $event)" @mouseleave="hideTooltip">
            <img
              :src="getConsumerAvatar(conversation.consumer)"
              :alt="conversation.consumer.nickname || 'Consumer'"
              class="conversation-avatar"
              @error="handleAvatarError($event, conversation.consumer)"
            />
            <div v-if="hoveredConversation?.key === conversation.key" class="avatar-tooltip" :class="{ 'tooltip-left': isSidebarCollapsed }">
              <div class="tooltip-name">{{ conversation.consumer.nickname || 'Anonymous Consumer' }}</div>
              <div class="tooltip-product">
                {{ conversation.orders?.[0]?.productNames?.join(' / ') || 'No Product' }}
              </div>
              <div class="tooltip-orders">
                {{ conversation.orders?.length || 0 }} Orders · ORD-{{ conversation.orders?.[0]?.orderId || 'N/A' }}
              </div>
            </div>
          </div>
            <template v-if="!isSidebarCollapsed">
              <div class="conversation-body">
                <div class="conversation-meta">
                  <span class="conversation-name">{{ conversation.consumer.nickname || 'Anonymous Consumer' }}</span>
                  <span class="conversation-time">{{ formatTime(conversation.latestAt) }}</span>
                </div>
                <div class="conversation-preview">{{ conversation.preview }}</div>
              </div>
              <span v-if="conversation.unreadCount > 0" class="conversation-unread">
                {{ conversation.unreadCount > 99 ? '99+' : conversation.unreadCount }}
              </span>
            </template>
          </button>
        </div>
      </aside>

      <section v-if="selectedConversation && activeOrder" class="chat-panel">
        <header class="chat-header">
          <div class="chat-user">
            <div class="avatar-wrapper-header" @mouseenter="showHeaderTooltip = true" @mouseleave="showHeaderTooltip = false">
              <img
                :src="getConsumerAvatar(selectedConversation.consumer)"
                :alt="selectedConversation.consumer.nickname || 'Consumer'"
                class="chat-user-avatar"
                @error="handleAvatarError($event, selectedConversation.consumer)"
              />
              <div v-if="showHeaderTooltip" class="avatar-tooltip">
                <div class="tooltip-name">{{ selectedConversation.consumer.nickname || 'Anonymous Consumer' }}</div>
                <div class="tooltip-product">
                  {{ activeOrder?.productNames?.join(' / ') || 'No Product' }}
                </div>
                <div class="tooltip-orders">
                  {{ selectedConversation.orders?.length || 0 }} Orders · ORD-{{ activeOrder?.orderId || 'N/A' }}
                </div>
              </div>
            </div>

            <div class="chrome-tabs">
              <button
                v-for="(order, index) in selectedConversation.orders"
                :key="order.orderId"
                type="button"
                class="chrome-tab"
                :class="{ active: activeOrder.orderId === order.orderId }"
                @click="selectOrder(order)"
                @mouseenter="hoveredTabOrder = order"
                @mouseleave="hoveredTabOrder = null"
              >
                <span class="tab-title">{{ order.productNames[0]?.split(' ')[0] || 'Order' }}</span>
                <span class="tab-close" @click.stop="closeTab(order)">×</span>
                <div v-if="hoveredTabOrder?.orderId === order.orderId" class="tab-tooltip">
                  <div class="tab-tooltip-content">
                    <img
                      v-if="order.productImage"
                      :src="order.productImage"
                      :alt="order.productNames[0] || 'Product'"
                      class="tab-tooltip-image"
                    />
                    <div class="tab-tooltip-info">
                      <div class="tab-tooltip-title">{{ order.productNames.join(' / ') || 'Order Items' }}</div>
                      <div class="tab-tooltip-meta">
                        Order #{{ order.orderId }} · Payment {{ paymentStatusLabel(order.paymentStatus) }}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>
          <button
            class="ship-btn-header"
            :disabled="shipping || !canShipActiveOrder"
            @click="handleShipOrder"
          >
            {{ shipping ? 'Processing...' : canShipActiveOrder ? 'Allow Shipping' : 'Shipped' }}
          </button>
        </header>

        <div class="chat-messages">
          <template v-for="(message, index) in activeMessages" :key="message.id">
            <div
              v-if="shouldShowTimeDivider(message, index)"
              class="time-divider"
            >
              {{ formatTimeDivider(message.timestamp) }}
            </div>
            <div
              class="message-row"
              :class="message.sender"
            >
              <div v-if="message.sender === 'system'" class="system-message">
                {{ message.text }}
              </div>
              <template v-else>
                <img
                  :src="message.sender === 'merchant' ? getMerchantAvatar() : getConsumerAvatar(selectedConversation.consumer)"
                  :alt="message.senderName"
                  class="message-avatar"
                />
                <div class="message-content">
                  <div class="message-bubble">{{ message.text }}</div>
                </div>
              </template>
            </div>
          </template>
        </div>

        <div class="chat-composer">
          <textarea
            v-model="draftMessage"
            class="composer-input"
            rows="2"
            placeholder="Type your message to the consumer, press Enter to send, Shift + Enter for new line"
            @keydown.enter.exact.prevent="sendMessage"
          ></textarea>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import api from '@/api'

const props = defineProps({
  merchantId: {
    type: Number,
    required: true
  }
})

const CHAT_STORAGE_KEY = 'merchant-message-workspace-v1'

const router = useRouter()
const store = useStore()

const notifications = ref([])
const merchantOrders = ref([])
const loading = ref(false)
const error = ref(null)
const shipping = ref(false)
const actionMessage = ref('')
const draftMessage = ref('')
const searchKeyword = ref('')
const selectedConversationKey = ref(null)
const activeOrderId = ref(null)
const messageThreads = ref({})
const hoveredConversation = ref(null)
const showHeaderTooltip = ref(false)
const hoveredTabOrder = ref(null)
const isSidebarCollapsed = ref(false)

const currentMerchant = computed(() => store.getters['auth/currentUser'] || {})
const unreadCount = computed(() => notifications.value.filter(notification => !notification.isRead).length)

const orderLookup = computed(() => {
  return merchantOrders.value.reduce((acc, order) => {
    acc[order.id] = order
    return acc
  }, {})
})

const conversations = computed(() => {
  const groups = new Map()

  notifications.value.forEach(notification => {
    const consumer = notification.consumer || {}
    const conversationKey = String(consumer.id || `guest-${consumer.nickname || notification.id}`)
    const orderId = notification.order?.id || `notification-${notification.id}`

    if (!groups.has(conversationKey)) {
      groups.set(conversationKey, {
        key: conversationKey,
        consumer,
        notifications: [],
        orderMap: new Map()
      })
    }

    const conversation = groups.get(conversationKey)
    conversation.notifications.push(notification)

    if (!conversation.orderMap.has(orderId)) {
      conversation.orderMap.set(orderId, {
        orderId,
        notifications: [],
        productNames: new Set(),
        productImage: '',
        latestAt: notification.createdAt,
        unreadCount: 0
      })
    }

    const orderEntry = conversation.orderMap.get(orderId)
    orderEntry.notifications.push(notification)
    if (notification.productName) {
      orderEntry.productNames.add(notification.productName)
    }
    if (!orderEntry.productImage && notification.productImage) {
      orderEntry.productImage = notification.productImage
    }
    if (!notification.isRead) {
      orderEntry.unreadCount += 1
    }
    if (toTimestamp(notification.createdAt) > toTimestamp(orderEntry.latestAt)) {
      orderEntry.latestAt = notification.createdAt
    }
  })

  return Array.from(groups.values()).map(conversation => {
    const orders = Array.from(conversation.orderMap.values()).map(orderEntry => {
      const orderDetail = orderLookup.value[orderEntry.orderId]
      const thread = getThreadMessages(orderEntry.orderId)
      const lastThreadMessage = thread[thread.length - 1]
      const latestAt = newestDate(
        orderEntry.latestAt,
        orderDetail?.updatedAt,
        orderDetail?.orderDate,
        lastThreadMessage?.timestamp
      )

      return {
        orderId: orderEntry.orderId,
        notifications: orderEntry.notifications,
        productNames: Array.from(orderEntry.productNames),
        productImage: orderEntry.productImage || orderDetail?.items?.[0]?.image || '',
        unreadCount: orderEntry.unreadCount,
        latestAt,
        status: orderDetail?.status || 'PAID',
        paymentStatus: orderDetail?.paymentStatus || 'PAID',
        order: orderDetail || null
      }
    }).sort((left, right) => toTimestamp(right.latestAt) - toTimestamp(left.latestAt))

    const latestOrder = orders[0]
    const latestThreadMessage = latestOrder ? getThreadMessages(latestOrder.orderId).slice(-1)[0] : null

    return {
      key: conversation.key,
      consumer: conversation.consumer,
      orders,
      unreadCount: orders.reduce((sum, order) => sum + order.unreadCount, 0),
      latestAt: newestDate(latestOrder?.latestAt, latestThreadMessage?.timestamp),
      preview: latestThreadMessage?.text || buildConversationPreview(latestOrder)
    }
  }).sort((left, right) => toTimestamp(right.latestAt) - toTimestamp(left.latestAt))
})

const filteredConversations = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()
  if (!keyword) {
    return conversations.value
  }

  return conversations.value.filter(conversation => {
    const orders = Array.isArray(conversation?.orders) ? conversation.orders : []
    const consumerName = String(conversation.consumer?.nickname || '').toLowerCase()
    const orderIds = orders
      .map(order => String(order?.orderId || '').toLowerCase())
      .join(' ')
    const productNames = orders
      .map(order => Array.isArray(order?.productNames) ? order.productNames.join(' ') : '')
      .join(' ')
      .toLowerCase()

    return consumerName.includes(keyword) || orderIds.includes(keyword) || productNames.includes(keyword)
  })
})

const selectedConversation = computed(() => {
  return filteredConversations.value.find(conversation => conversation.key === selectedConversationKey.value)
    || filteredConversations.value[0]
    || null
})

const activeOrder = computed(() => {
  if (!selectedConversation.value) {
    return null
  }

  return selectedConversation.value.orders.find(order => order.orderId === activeOrderId.value)
    || selectedConversation.value.orders[0]
    || null
})

const activeMessages = computed(() => {
  if (!activeOrder.value) {
    return []
  }

  const orderIntroMessage = {
    id: `system-${activeOrder.value.orderId}`,
    sender: 'system',
    senderName: 'System',
    timestamp: activeOrder.value.order?.orderDate || activeOrder.value.latestAt || new Date().toISOString(),
    text: `Order ${activeOrder.value.orderId} has been paid. Products: ${activeOrder.value.productNames.join(' / ') || 'Order Items'}. You can communicate with the consumer here and allow shipping directly.`
  }

  return [orderIntroMessage, ...getThreadMessages(activeOrder.value.orderId)]
    .sort((left, right) => toTimestamp(left.timestamp) - toTimestamp(right.timestamp))
})

const canShipActiveOrder = computed(() => {
  const status = String(activeOrder.value?.status || '').toUpperCase()
  return status === 'PAID' || status === 'PROCESSING'
})

const fetchWorkspace = async () => {
  loading.value = true
  error.value = null

  try {
    const [notificationResponse, orderResponse] = await Promise.all([
      api.get(`/merchant/notifications?merchantId=${props.merchantId}`),
      api.get('/merchant/orders')
    ])

    if (!notificationResponse.success) {
      throw new Error(notificationResponse.message || 'Failed to load messages')
    }

    if (!orderResponse.success) {
      throw new Error(orderResponse.message || 'Failed to load orders')
    }

    notifications.value = notificationResponse.data || []
    merchantOrders.value = orderResponse.data || []
  } catch (err) {
    error.value = err.message || 'Loading failed'
  } finally {
    loading.value = false
  }
}

const selectConversation = (conversation) => {
  selectedConversationKey.value = conversation.key
  activeOrderId.value = conversation.orders[0]?.orderId || null
  if (conversation.orders[0]) {
    markNotificationsAsRead(conversation.orders[0].notifications)
  }
}

const selectOrder = (order) => {
  activeOrderId.value = order.orderId
  markNotificationsAsRead(order.notifications)
}

const markNotificationsAsRead = async (items = []) => {
  const unreadItems = items.filter(item => !item.isRead)
  if (!unreadItems.length) {
    return
  }

  await Promise.all(unreadItems.map(async item => {
    try {
      await api.put(`/merchant/notifications/${item.id}/read?merchantId=${props.merchantId}`)
      item.isRead = true
    } catch (err) {
      console.error('Failed to mark notification as read:', err)
    }
  }))
}

const handleShipOrder = async () => {
  if (!activeOrder.value || !canShipActiveOrder.value) {
    return
  }

  shipping.value = true
  actionMessage.value = ''

  try {
    const response = await api.put(`/merchant/orders/${activeOrder.value.orderId}/ship`, {})
    if (!response.success) {
      throw new Error(response.message || 'Failed to allow shipping')
    }

    const updatedOrder = response.data
    const index = merchantOrders.value.findIndex(order => order.id === activeOrder.value.orderId)
    if (index !== -1) {
      merchantOrders.value[index] = {
        ...merchantOrders.value[index],
        ...updatedOrder
      }
    }

    appendThreadMessage(activeOrder.value.orderId, {
      sender: 'system',
      senderName: 'System',
      text: `Merchant has allowed shipping for order ${activeOrder.value.orderId}. Current status: ${statusLabel(updatedOrder.status)}.`
    })

    pushConsumerNotification({
      type: 'logistics',
      sender: currentMerchant.value?.nickname || 'Merchant',
      title: 'Merchant has allowed shipping',
      message: `Order ${activeOrder.value.orderId} has entered the shipping process. Products: ${activeOrder.value.productNames.join(' / ')}.`
    })

    actionMessage.value = 'Shipping allowed and consumer notified.'
  } catch (err) {
    actionMessage.value = err.message || 'Failed to allow shipping'
  } finally {
    shipping.value = false
  }
}

const insertTemplate = (content) => {
  draftMessage.value = content
}

const sendMessage = async () => {
  if (!activeOrder.value) {
    return
  }

  const text = draftMessage.value.trim()
  if (!text) {
    return
  }

  try {
    const consumerId = selectedConversation.value?.consumer?.id
    
    if (!consumerId) {
      actionMessage.value = 'Cannot send message: Consumer information missing'
      return
    }
    
    const response = await api.post(`/merchant/messages/consumer/${consumerId}`, {
      content: text,
      type: 'text',
      orderId: activeOrder.value.orderId || activeOrder.value.order?.id
    })

    if (response.success) {
      appendThreadMessage(activeOrder.value.orderId, {
        sender: 'merchant',
        senderName: currentMerchant.value?.nickname || 'Merchant',
        text,
        savedToDatabase: true
      })

      pushConsumerNotification({
        type: 'system',
        sender: currentMerchant.value?.nickname || 'Merchant',
        title: `Order ${activeOrder.value.orderId} received merchant message`,
        message: text
      })

      actionMessage.value = 'Message sent to consumer successfully!'
      draftMessage.value = ''
    } else {
      throw new Error(response.message || 'Failed to send message')
    }
  } catch (err) {
    console.error('Failed to send message via API:', err)
    
    appendThreadMessage(activeOrder.value.orderId, {
      sender: 'merchant',
      senderName: currentMerchant.value?.nickname || 'Merchant',
      text
    })

    pushConsumerNotification({
      type: 'system',
      sender: currentMerchant.value?.nickname || 'Merchant',
      title: `Order ${activeOrder.value.orderId} received merchant message`,
      message: text
    })

    actionMessage.value = 'Message sent (local only).'
    draftMessage.value = ''
  }
}

const pushConsumerNotification = ({ type, sender, title, message }) => {
  store.commit('notifications/ADD_NOTIFICATION', {
    id: Date.now() + Math.floor(Math.random() * 1000),
    type,
    sender,
    title,
    message,
    timestamp: formatFullTime(new Date().toISOString()),
    read: false
  })
}

const appendThreadMessage = (orderId, payload) => {
  const key = buildThreadKey(orderId)
  const nextMessage = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    ...payload
  }

  messageThreads.value = {
    ...messageThreads.value,
    [key]: [...getThreadMessages(orderId), nextMessage]
  }
  persistThreads()
}

const getThreadMessages = (orderId) => {
  return messageThreads.value[buildThreadKey(orderId)] || []
}

const buildThreadKey = (orderId) => {
  return `${props.merchantId || 'merchant'}:${orderId}`
}

const loadSavedThreads = () => {
  try {
    return JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '{}')
  } catch (err) {
    return {}
  }
}

const persistThreads = () => {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messageThreads.value))
}

const goToOrderDetail = (orderId) => {
  router.push(`/merchant/orders/${orderId}`)
}

const getConsumerAvatar = (consumer = {}) => {
  const avatar = consumer?.avatar
  if (avatar) {
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar
    }
    return `http://localhost:8080${avatar}`
  }
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(consumer?.nickname || 'Customer')}&backgroundColor=10b981&textColor=ffffff`
}

const getMerchantAvatar = () => {
  const avatar = currentMerchant.value?.avatar
  if (avatar) {
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar
    }
    return `http://localhost:8080${avatar}`
  }
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(currentMerchant.value?.storeName || currentMerchant.value?.nickname || 'merchant')}&backgroundColor=f59e0b&textColor=ffffff`
}

const handleAvatarError = (event, user) => {
  const target = event.target
  if (user?.nickname) {
    target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.nickname)}&backgroundColor=10b981&textColor=ffffff`
  } else if (currentMerchant.value?.storeName || currentMerchant.value?.nickname) {
    target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(currentMerchant.value.storeName || currentMerchant.value.nickname)}&backgroundColor=f59e0b&textColor=ffffff`
  } else {
    target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=merchant&backgroundColor=f59e0b&textColor=ffffff`
  }
  target.onerror = null
}

const showTooltip = (conversation, event) => {
  hoveredConversation.value = conversation
}

const hideTooltip = () => {
  hoveredConversation.value = null
}

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const tabColors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899']

const getTabColor = (index) => {
  return tabColors[index % tabColors.length]
}

const closeTab = (order) => {
  if (selectedConversation.value.orders.length <= 1) {
    return
  }
}

const buildConversationPreview = (order) => {
  if (!order) {
    return 'New order conversation'
  }
  return `Purchased ${order.productNames.join(' / ') || 'Order Items'}`
}

const statusLabel = (status) => {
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

const paymentStatusLabel = (status) => {
  const labels = {
    PAID: 'Paid',
    UNPAID: 'Unpaid',
    REFUNDED: 'Refunded'
  }

  return labels[String(status || '').toUpperCase()] || (status || 'Unknown')
}

const statusClass = (status) => {
  const normalized = String(status || '').toLowerCase()
  if (normalized === 'shipped' || normalized === 'delivered' || normalized === 'completed') {
    return 'success'
  }
  if (normalized === 'cancelled' || normalized === 'canceled') {
    return 'danger'
  }
  return 'pending'
}

const toTimestamp = (value) => {
  if (!value) {
    return 0
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 0 : date.getTime()
}

const newestDate = (...values) => {
  const validValues = values.filter(value => toTimestamp(value) > 0)
  if (!validValues.length) {
    return new Date().toISOString()
  }

  return validValues.reduce((latest, current) => {
    return toTimestamp(current) > toTimestamp(latest) ? current : latest
  })
}

const formatTime = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date

  if (Number.isNaN(date.getTime())) {
    return ''
  }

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
  if (!dateString) {
    return ''
  }

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) {
    return String(dateString)
  }

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const TIME_DIVIDER_THRESHOLD = 5 * 60 * 1000

const shouldShowTimeDivider = (message, index) => {
  if (message.sender === 'system' || index === 0) {
    return false
  }

  const prevMessage = activeMessages.value[index - 1]
  if (!prevMessage || prevMessage.sender === 'system') {
    return false
  }

  const currentTime = toTimestamp(message.timestamp)
  const prevTime = toTimestamp(prevMessage.timestamp)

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

messageThreads.value = loadSavedThreads()

watch(filteredConversations, (list) => {
  if (!list.length) {
    selectedConversationKey.value = null
    activeOrderId.value = null
    return
  }

  const currentConversationExists = list.some(conversation => conversation.key === selectedConversationKey.value)
  if (!currentConversationExists) {
    selectedConversationKey.value = list[0].key
  }
}, { immediate: true })

watch(selectedConversation, (conversation) => {
  if (!conversation) {
    activeOrderId.value = null
    return
  }

  const currentOrderExists = conversation.orders.some(order => order.orderId === activeOrderId.value)
  if (!currentOrderExists) {
    activeOrderId.value = conversation.orders[0]?.orderId || null
  }
}, { immediate: true })

watch(activeOrder, (order) => {
  if (order) {
    markNotificationsAsRead(order.notifications)
  }
}, { immediate: true })

watch(() => props.merchantId, (merchantId) => {
  if (merchantId) {
    fetchWorkspace()
  }
}, { immediate: true })
</script>

<style scoped>
.merchant-notifications {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.notifications-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.notifications-header h2 {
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
  to {
    transform: rotate(360deg);
  }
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
  min-height: 0;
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

.conversation-avatar,
.chat-user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.15);
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
}

.avatar-wrapper-header {
  position: relative;
  display: inline-block;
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

.avatar-tooltip.tooltip-left::before {
  left: -6px;
  top: 50%;
  transform: translateY(-50%) rotate(45deg);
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

.chat-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #ffffff;
  border-radius: 12px;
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

.chrome-tabs {
  display: flex;
  gap: 4px;
  align-items: flex-end;
  flex: 1;
  overflow-x: auto;
  padding: 8px 0 0;
  background: #f1f5f9;
  border-radius: 10px 10px 0 0;
}

.chrome-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: #e2e8f0;
  border: none;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
  font-size: 0.75rem;
  color: #64748b;
  transition: all 0.2s ease;
  white-space: nowrap;
  position: relative;
  max-width: 160px;
  margin-bottom: 0;
}

.chrome-tab:hover {
  background: #cbd5e1;
  color: #334155;
}

.chrome-tab.active {
  background: #a87bff;
  color: #ffffff;
  z-index: 10;
  padding-bottom: 10px;
  box-shadow: none;
}

.chrome-tab.active .tab-favicon {
  filter: brightness(1.2);
}

.chrome-tab.active .tab-title {
  font-weight: 600;
}

.chrome-tab.active .tab-close {
  color: rgba(255, 255, 255, 0.7);
}

.chrome-tab.active .tab-close:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.tab-favicon {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  flex-shrink: 0;
}

.tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}

.tab-close {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 1;
  opacity: 0;
  transition: all 0.15s ease;
  color: #9ca3af;
  margin-left: auto;
  flex-shrink: 0;
}

.chrome-tab:hover .tab-close {
  opacity: 1;
}

.tab-close:hover {
  background: #d1d5db;
  color: #374151;
}

.chrome-tab {
  position: relative;
}

.tab-tooltip {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: #1f2937;
  color: #ffffff;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 0.8125rem;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: tabTooltipFadeIn 0.2s ease-out;
  pointer-events: none;
  min-width: 280px;
  max-width: 380px;
}

.tab-tooltip::before {
  content: '';
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%) rotate(45deg);
  width: 12px;
  height: 12px;
  background: #1f2937;
}

.tab-tooltip-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tab-tooltip-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  object-fit: cover;
  background: #374151;
  flex-shrink: 0;
}

.tab-tooltip-info {
  min-width: 0;
  flex: 1;
}

.tab-tooltip-title {
  font-weight: 600;
  margin-bottom: 4px;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tab-tooltip-meta {
  color: #9ca3af;
  font-size: 0.75rem;
}

@keyframes tabTooltipFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.chat-user-name {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

.chat-user-desc {
  margin-top: 4px;
  font-size: 0.8125rem;
  color: #6b7280;
}

.view-order-btn,
.ship-btn,
.send-btn,
.quick-btn {
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-order-btn {
  padding: 10px 16px;
  border-radius: 10px;
  background: #f5f3ff;
  color: #7c3aed;
  font-size: 0.875rem;
  font-weight: 600;
}

.view-order-btn:hover {
  background: #ede9fe;
}

.chat-order-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 24px;
  border-bottom: 1px solid #f3f4f6;
  background: linear-gradient(180deg, rgba(168, 123, 255, 0.03) 0%, #fafafa 100%);
}

.order-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.order-summary-image {
  width: 54px;
  height: 54px;
  border-radius: 12px;
  object-fit: cover;
  background: #f3f4f6;
  flex-shrink: 0;
}

.order-summary-content {
  min-width: 0;
}

.order-summary-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.order-summary-meta {
  margin-top: 4px;
  font-size: 0.8125rem;
  color: #6b7280;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.action-message {
  font-size: 0.8125rem;
  color: #7c3aed;
}

.ship-btn {
  padding: 10px 16px;
  border-radius: 10px;
  background: #a87bff;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
}

.ship-btn:disabled {
  background: #ddd6fe;
  cursor: not-allowed;
}

.ship-btn-header {
  padding: 8px 16px;
  border-radius: 10px;
  background: #a87bff;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ship-btn-header:hover {
  background: #9333ea;
}

.ship-btn-header:disabled {
  background: #ddd6fe;
  cursor: not-allowed;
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

.message-row.merchant {
  justify-content: flex-end;
}

.message-row.consumer {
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
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.15);
  display: inline-block !important;
  vertical-align: middle !important;
}

.message-row.merchant .message-avatar {
  order: 2;
}

.message-row.consumer .message-avatar {
  order: 0;
}

.message-row.merchant .message-content {
  align-items: flex-end;
}

.message-content {
  display: flex !important;
  flex-direction: column !important;
  max-width: min(60%, 480px);
  min-width: 0;
}

.message-name {
  font-size: 0.75rem;
  color: #9ca3af;
  margin-bottom: 6px;
}

.message-bubble {
  padding: 12px 14px;
  border-radius: 16px;
  font-size: 0.875rem;
  line-height: 1.65;
  word-break: break-word;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.message-row.merchant .message-bubble {
  background: #a87bff;
  color: #ffffff;
  border-bottom-right-radius: 6px;
}

.message-row.consumer .message-bubble {
  background: #f3f4f6;
  color: #111827;
  border-bottom-left-radius: 6px;
}

.message-time {
  margin-top: 6px;
  font-size: 0.75rem;
  color: #9ca3af;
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

.composer-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.quick-btn {
  padding: 8px 12px;
  border-radius: 999px;
  background: #f3f4f6;
  color: #4b5563;
  font-size: 0.8125rem;
}

.quick-btn:hover {
  background: #ede9fe;
  color: #7c3aed;
}

.send-btn {
  margin-left: auto;
  padding: 10px 18px;
  border-radius: 10px;
  background: #111827;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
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

  .chat-order-bar,
  .chat-header {
    flex-direction: column;
    align-items: stretch;
  }

  .order-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .send-btn {
    margin-left: 0;
    width: 100%;
  }
}
</style>
