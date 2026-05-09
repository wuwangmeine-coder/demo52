import api from '@/api'

const state = {
  customers: [],
  currentCustomer: null,
  loading: false,
  error: null,
  filters: {
    group: null,
    search: ''
  }
}

const getters = {
  customersByGroup: state => group => {
    return state.customers.filter(customer => customer.group === group)
  },

  customerById: state => id => {
    return state.customers.find(customer => customer.id === id)
  },

  vipCustomers: state => {
    return state.customers.filter(customer => customer.group === 'vip')
  },

  topCustomers: state => {
    return [...state.customers]
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 10)
  }
}

const mutations = {
  SET_CUSTOMERS(state, customers) {
    state.customers = customers
  },

  SET_CURRENT_CUSTOMER(state, customer) {
    state.currentCustomer = customer
  },

  ADD_CUSTOMER(state, customer) {
    state.customers.push(customer)
  },

  UPDATE_CUSTOMER(state, updatedCustomer) {
    const index = state.customers.findIndex(c => c.id === updatedCustomer.id)
    if (index !== -1) {
      state.customers.splice(index, 1, updatedCustomer)
    }
  },

  DELETE_CUSTOMER(state, id) {
    state.customers = state.customers.filter(c => c.id !== id)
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
  async fetchCustomers({ commit }, filters = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/customers')

      if (response.success) {
        commit('SET_CUSTOMERS', response.data)
        return { success: true, customers: response.data }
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

  async fetchCustomer({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/customers/${id}`)

      if (response.success) {
        commit('SET_CURRENT_CUSTOMER', response.data)
        return { success: true, customer: response.data }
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

  async createCustomer({ commit }, customerData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/customers', customerData)

      if (response.success) {
        commit('ADD_CUSTOMER', response.data)
        return { success: true, customer: response.data }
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

  async updateCustomer({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/customers/${id}`, data)

      if (response.success) {
        commit('UPDATE_CUSTOMER', response.data)
        return { success: true, customer: response.data }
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

  async deleteCustomer({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/customers/${id}`)

      if (response.success) {
        commit('DELETE_CUSTOMER', id)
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

  async getCustomerStats({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/customers/${id}/stats`)

      if (response.success) {
        return { success: true, stats: response.data }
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
