import api from '@/api'

const STORAGE_KEY = 'consumer-notifications-v1'

const defaultNotifications = [
  {
    id: 1,
    type: 'logistics',
    sender: 'Logistics',
    title: 'Package Delivered',
    message: 'Your order #ORD-2024-001 has been delivered successfully. Thank you for shopping with us!',
    timestamp: '2024-10-28 14:30',
    read: false
  },
  {
    id: 2,
    type: 'promotions',
    sender: 'Promotion',
    title: 'Flash Sale: 50% Off Electronics',
    message: 'Limited time offer! Get up to 50% off on selected electronics. Ends in 24 hours.',
    timestamp: '2024-10-28 10:00',
    read: false
  }
]

const loadNotifications = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : defaultNotifications
  } catch (error) {
    return defaultNotifications
  }
}

const persistNotifications = (notifications) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications))
}

const state = {
  notifications: loadNotifications(),
  loading: false,
  error: null
}

const getters = {
  allNotifications: state => state.notifications,
  unreadCount: state => state.notifications.filter(n => !n.read).length
}

const mutations = {
  SET_NOTIFICATIONS(state, notifications) {
    state.notifications = notifications
    persistNotifications(state.notifications)
  },
  ADD_NOTIFICATION(state, notification) {
    state.notifications.unshift(notification)
    persistNotifications(state.notifications)
  },
  MARK_AS_READ(state, id) {
    const notification = state.notifications.find(n => n.id === id)
    if (notification) {
      notification.read = true
      persistNotifications(state.notifications)
    }
  },
  MARK_ALL_AS_READ(state) {
    state.notifications.forEach(n => {
      n.read = true
    })
    persistNotifications(state.notifications)
  },
  DELETE_NOTIFICATION(state, id) {
    const index = state.notifications.findIndex(n => n.id === id)
    if (index > -1) {
      state.notifications.splice(index, 1)
      persistNotifications(state.notifications)
    }
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchNotifications({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      // If there's an actual API endpoint, we would call it here.
      // const response = await api.get('/notifications')
      // For now, we simulate fetching new notifications
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // Since it's polling, we don't want to replace all notifications and lose read state,
      // but in a real app, the server handles read state. 
      // For mock, we'll just keep the existing state unless we have new data.
      
      return { success: true }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async pollUpdates({ dispatch }) {
    // This action can be called by setInterval to fetch both notifications and inventory updates
    await Promise.all([
      dispatch('fetchNotifications'),
      dispatch('inventory/fetchInventory', { showLoading: false }, { root: true }).catch(() => {}),
      dispatch('product/fetchProducts', { showLoading: false }, { root: true }).catch(() => {})
    ])
  },

  async markAsRead({ commit }, notificationId) {
    try {
      // API call to persist read status
      // await api.put(`/notifications/${notificationId}/read`)
      commit('MARK_AS_READ', notificationId)
      return { success: true }
    } catch (error) {
      return { success: false }
    }
  },

  async markAllAsRead({ commit, state }) {
    try {
      // API call to persist all read
      // await api.put('/notifications/read-all')
      state.notifications.forEach(n => {
        if (!n.read) commit('MARK_AS_READ', n.id)
      })
      return { success: true }
    } catch (error) {
      return { success: false }
    }
  },

  deleteNotification({ commit }, id) {
    commit('DELETE_NOTIFICATION', id)
  },

  async updateSettings({ commit }, newSettings) {
    commit('SET_LOADING', true)
    try {
      // API call to persist settings
      // await api.put('/user/notification-settings', newSettings)
      commit('UPDATE_SETTINGS', newSettings)
      return { success: true }
    } catch (error) {
      return { success: false }
    } finally {
      commit('SET_LOADING', false)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
