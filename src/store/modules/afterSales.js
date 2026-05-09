import api from '@/api'

const state = {
  requests: [],
  currentRequest: null,
  loading: false,
  error: null,
  filters: {
    status: null,
    type: null,
    orderId: null,
    customerId: null
  }
}

const getters = {
  filteredRequests: state => {
    let requests = [...state.requests]

    if (state.filters.status) {
      requests = requests.filter(r => r.status === state.filters.status)
    }
    if (state.filters.type) {
      requests = requests.filter(r => r.type === state.filters.type)
    }
    if (state.filters.orderId) {
      requests = requests.filter(r => r.orderId === state.filters.orderId)
    }
    if (state.filters.customerId) {
      requests = requests.filter(r => r.customerId === state.filters.customerId)
    }

    return requests
  },

  pendingRequests: state => {
    return state.requests.filter(r => r.status === 'pending' || r.status === 'under_review')
  },

  afterSalesStats: state => {
    const total = state.requests.length
    const pending = state.requests.filter(r => r.status === 'pending').length
    const underReview = state.requests.filter(r => r.status === 'under_review').length
    const approved = state.requests.filter(r => r.status === 'approved').length
    const rejected = state.requests.filter(r => r.status === 'rejected').length
    const completed = state.requests.filter(r => r.status === 'completed').length

    const byType = {
      return: state.requests.filter(r => r.type === 'return').length,
      refund: state.requests.filter(r => r.type === 'refund').length,
      exchange: state.requests.filter(r => r.type === 'exchange').length
    }

    const totalAmount = state.requests.reduce((sum, r) => sum + r.amount, 0)
    const pendingAmount = state.requests
      .filter(r => r.status === 'pending' || r.status === 'approved')
      .reduce((sum, r) => sum + r.amount, 0)

    return {
      total,
      pending,
      underReview,
      approved,
      rejected,
      completed,
      byType,
      totalAmount,
      pendingAmount
    }
  }
}

const mutations = {
  SET_REQUESTS(state, requests) {
    state.requests = requests
  },

  SET_CURRENT_REQUEST(state, request) {
    state.currentRequest = request
  },

  ADD_REQUEST(state, request) {
    state.requests.unshift(request)
  },

  UPDATE_REQUEST(state, updatedRequest) {
    const index = state.requests.findIndex(r => r.id === updatedRequest.id)
    if (index !== -1) {
      state.requests.splice(index, 1, updatedRequest)
    }
    if (state.currentRequest && state.currentRequest.id === updatedRequest.id) {
      state.currentRequest = updatedRequest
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
  async fetchAfterSalesRequests({ commit }, filters = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/after-sales')

      if (response.success) {
        commit('SET_REQUESTS', response.data)
        return { success: true, requests: response.data }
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

  async fetchRequest({ commit }, requestId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/after-sales/${requestId}`)

      if (response.success) {
        commit('SET_CURRENT_REQUEST', response.data)
        return { success: true, request: response.data }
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

  async createRequest({ commit }, requestData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/after-sales', requestData)

      if (response.success) {
        commit('ADD_REQUEST', response.data)
        return { success: true, request: response.data }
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

  async approveRequest({ commit }, { requestId, note = 'Request approved' }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/after-sales/${requestId}/approve`, { note })

      if (response.success) {
        commit('UPDATE_REQUEST', response.data)
        return { success: true, request: response.data }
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

  async rejectRequest({ commit }, { requestId, note = 'Request rejected' }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/after-sales/${requestId}/reject`, { note })

      if (response.success) {
        commit('UPDATE_REQUEST', response.data)
        return { success: true, request: response.data }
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

  async updateRequestStatus({ commit }, { requestId, status, note = '' }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/after-sales/${requestId}/status`, { status, note })

      if (response.success) {
        commit('UPDATE_REQUEST', response.data)
        return { success: true, request: response.data }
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

  async addRequestNote({ commit }, { requestId, note }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post(`/after-sales/${requestId}/notes`, { note })

      if (response.success) {
        commit('UPDATE_REQUEST', response.data)
        return { success: true, request: response.data }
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

  async getAfterSalesStatistics({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/after-sales/statistics')

      if (response.success) {
        return { success: true, statistics: response.data }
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
