import api from '@/api'

const state = {
  paymentMethods: [],
  loading: false,
  error: null
}

const getters = {
  paymentMethodsList: state => {
    return state.paymentMethods.map(method => ({
      ...method,
      displayName: method.name,
      isConfigured: method.configuration && Object.keys(method.configuration).length > 0
    }))
  },

  enabledPaymentMethods: state => {
    return state.paymentMethods.filter(method => method.enabled)
  }
}

const mutations = {
  SET_PAYMENT_METHODS(state, paymentMethods) {
    state.paymentMethods = paymentMethods
  },

  UPDATE_PAYMENT_METHOD(state, updatedMethod) {
    const index = state.paymentMethods.findIndex(m => m.id === updatedMethod.id)
    if (index !== -1) {
      state.paymentMethods.splice(index, 1, updatedMethod)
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
  async fetchPaymentMethods({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/payments/methods')

      if (response.success) {
        commit('SET_PAYMENT_METHODS', response.data)
        return { success: true, paymentMethods: response.data }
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

  async fetchPaymentMethod({ commit }, methodId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/payments/methods/${methodId}`)

      if (response.success) {
        return { success: true, paymentMethod: response.data }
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

  async updatePaymentMethod({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/payments/methods/${id}`, data)

      if (response.success) {
        commit('UPDATE_PAYMENT_METHOD', response.data)
        return { success: true, paymentMethod: response.data }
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

  async togglePaymentMethod({ commit }, methodId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/payments/methods/${methodId}/toggle`)

      if (response.success) {
        commit('UPDATE_PAYMENT_METHOD', response.data)
        return { success: true, paymentMethod: response.data }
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

  async updatePaymentConfiguration({ commit }, { id, configuration }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/payments/methods/${id}/configuration`, configuration)

      if (response.success) {
        commit('UPDATE_PAYMENT_METHOD', response.data)
        return { success: true, paymentMethod: response.data }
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

  async updatePaymentSettings({ commit }, { id, settings }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/payments/methods/${id}/settings`, settings)

      if (response.success) {
        commit('UPDATE_PAYMENT_METHOD', response.data)
        return { success: true, paymentMethod: response.data }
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
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
