import api from '@/api'

const state = {
  coupons: [],
  currentCoupon: null,
  loading: false,
  error: null
}

const getters = {
  coupons: state => state.coupons,
  currentCoupon: state => state.currentCoupon
}

const mutations = {
  SET_COUPONS(state, coupons) {
    state.coupons = coupons
  },

  SET_CURRENT_COUPON(state, coupon) {
    state.currentCoupon = coupon
  },

  ADD_COUPON(state, coupon) {
    state.coupons.unshift(coupon)
  },

  UPDATE_COUPON(state, updatedCoupon) {
    const index = state.coupons.findIndex(c => c.id === updatedCoupon.id)
    if (index !== -1) {
      state.coupons.splice(index, 1, updatedCoupon)
    }
    if (state.currentCoupon && state.currentCoupon.id === updatedCoupon.id) {
      state.currentCoupon = updatedCoupon
    }
  },

  DELETE_COUPON(state, id) {
    state.coupons = state.coupons.filter(c => c.id !== id)
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchCoupons({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/coupons')

      if (response.success) {
        const coupons = Array.isArray(response.data) ? response.data : []
        commit('SET_COUPONS', coupons)
        return { success: true, coupons }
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

  async fetchCoupon({ commit }, couponId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/coupons/${couponId}`)

      if (response.success) {
        commit('SET_CURRENT_COUPON', response.data)
        return { success: true, coupon: response.data }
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

  async createCoupon({ commit }, couponData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/coupons', couponData)

      if (response.success) {
        const coupons = Array.isArray(response.data) ? response.data : [response.data]
        coupons.slice().reverse().forEach(coupon => commit('ADD_COUPON', coupon))
        return { success: true, coupons }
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

  async updateCoupon({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/coupons/${id}`, data)

      if (response.success) {
        commit('UPDATE_COUPON', response.data)
        return { success: true, coupon: response.data }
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

  async deleteCoupon({ commit }, couponId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/coupons/${couponId}`)

      if (response.success) {
        commit('DELETE_COUPON', couponId)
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
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
