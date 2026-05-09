import api from '@/api'

const state = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
  filters: {
    status: null,
    search: ''
  }
}

const getters = {
  ordersByStatus: state => status => {
    return state.orders.filter(order => order.status === status)
  },

  pendingOrders: state => {
    return state.orders.filter(order => order.status === 'PENDING_PAYMENT')
  },

  orderById: state => id => {
    return state.orders.find(order => order.id === id)
  }
}

const mutations = {
  SET_ORDERS(state, orders) {
    state.orders = orders
  },

  SET_CURRENT_ORDER(state, order) {
    state.currentOrder = order
  },

  ADD_ORDER(state, order) {
    state.orders.unshift(order)
  },

  UPDATE_ORDER_STATUS(state, { orderId, status, timeline }) {
    const order = state.orders.find(o => o.id === orderId)
    if (order) {
      order.status = status
      if (timeline) {
        order.timeline = timeline
      }
    }
    if (state.currentOrder && state.currentOrder.id === orderId) {
      state.currentOrder.status = status
      if (timeline) {
        state.currentOrder.timeline = timeline
      }
    }
  },

  REMOVE_ORDER(state, orderId) {
    state.orders = state.orders.filter(o => o.id !== orderId)
    if (state.currentOrder && state.currentOrder.id === orderId) {
      state.currentOrder = null
    }
  },

  ADD_ORDER_NOTE(state, { orderId, notes }) {
    const order = state.orders.find(o => o.id === orderId)
    if (order) {
      order.notes = notes
    }
    if (state.currentOrder && state.currentOrder.id === orderId) {
      state.currentOrder.notes = notes
    }
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  },

  SET_FILTERS(state, filters) {
    state.filters = { ...state.filters, ...filters }
  }
}

const actions = {
  async fetchOrders({ commit }, filters = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      console.log('[Order Store] Fetching orders from /orders/my...')
      const response = await api.get('/orders/my')
      console.log('[Order Store] API Response:', response)

      if (response.success) {
        console.log('[Order Store] Orders loaded:', response.data?.length, 'orders')
        commit('SET_ORDERS', response.data)
        return { success: true, orders: response.data }
      } else {
        console.error('[Order Store] API returned error:', response.message)
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('[Order Store] Fetch orders failed:', error)
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchOrder({ commit }, orderId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/orders/${orderId}`)

      if (response.success) {
        commit('SET_CURRENT_ORDER', response.data)
        return { success: true, order: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createOrder({ commit }, orderData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/orders/checkout', orderData)

      if (response.success) {
        const orders = response.data
        if (Array.isArray(orders)) {
          orders.forEach(order => commit('ADD_ORDER', order))
        } else {
          commit('ADD_ORDER', orders)
        }
        return { success: true, order: orders }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async updateOrderStatus({ commit }, { orderId, status, note = '' }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/orders/${orderId}/status`, { status })

      if (response.success) {
        commit('UPDATE_ORDER_STATUS', { orderId, status })
        return { success: true, order: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async addOrderNote({ commit }, { orderId, note }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      commit('ADD_ORDER_NOTE', { orderId, notes: note })
      return { success: true }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async trackLogistics({ commit }, orderId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/orders/${orderId}/logistics`)

      if (response.success) {
        return { success: true, data: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async confirmReceipt({ commit }, orderId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/orders/${orderId}/confirm`)

      if (response.success) {
        commit('UPDATE_ORDER_STATUS', { orderId, status: 'delivered' })
        return { success: true, order: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async cancelOrder({ commit }, orderId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/orders/${orderId}/cancel`)

      if (response.success) {
        commit('UPDATE_ORDER_STATUS', { orderId, status: 'cancelled' })
        return { success: true, order: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async deleteOrder({ commit }, orderId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/orders/${orderId}`)

      if (response.success) {
        commit('REMOVE_ORDER', orderId)
        return { success: true }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  setFilters({ commit }, filters) {
    commit('SET_FILTERS', filters)
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
