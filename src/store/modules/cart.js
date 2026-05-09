import api from '@/api'

const state = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  appliedCoupon: null,
  couponError: null
}

const getters = {
  cartItems: state => state.items,
  cartTotal: state => state.totalPrice,
  cartItemCount: state => state.totalItems,
  appliedCoupon: state => state.appliedCoupon,
  couponError: state => state.couponError
}

const mutations = {
  SET_CART(state, items) {
    state.items = items
    state.totalItems = items.reduce((total, item) => total + item.quantity, 0)
    state.totalPrice = items.reduce((total, item) => total + (item.price * item.quantity), 0)
  },

  ADD_TO_CART(state, item) {
    const existingItem = state.items.find(i => i.skuId === item.skuId)

    if (existingItem) {
      existingItem.quantity += item.quantity
    } else {
      state.items.push(item)
    }

    state.totalItems = state.items.reduce((total, i) => total + i.quantity, 0)
    state.totalPrice = state.items.reduce((total, i) => total + (i.price * i.quantity), 0)
  },

  REMOVE_FROM_CART(state, itemId) {
    state.items = state.items.filter(i => i.id !== itemId)
    state.totalItems = state.items.reduce((total, i) => total + i.quantity, 0)
    state.totalPrice = state.items.reduce((total, i) => total + (i.price * i.quantity), 0)
  },

  CLEAR_CART(state) {
    state.items = []
    state.totalItems = 0
    state.totalPrice = 0
    state.appliedCoupon = null
    state.couponError = null
  },

  SET_APPLIED_COUPON(state, coupon) {
    state.appliedCoupon = coupon
  },

  SET_COUPON_ERROR(state, error) {
    state.couponError = error
  }
}

const actions = {
  async fetchCart({ commit }) {
    try {
      const response = await api.get('/cart')
      if (response.success) {
        commit('SET_CART', response.data)
        return { success: true }
      }
      return { success: false, message: response.message }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async addToCart({ commit, dispatch }, { skuId, quantity }) {
    try {
      const response = await api.post('/cart', { skuId, quantity })
      if (response.success) {
        commit('ADD_TO_CART', response.data)
        return { success: true, message: 'Product added to cart' }
      }
      return { success: false, message: response.message }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async removeFromCart({ commit }, itemId) {
    try {
      const response = await api.delete(`/cart/${itemId}`)
      if (response.success) {
        commit('REMOVE_FROM_CART', itemId)
        return { success: true, message: 'Product removed from cart' }
      }
      return { success: false, message: response.message }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async clearCart({ commit }) {
    try {
      const response = await api.delete('/cart')
      if (response.success) {
        commit('CLEAR_CART')
        return { success: true, message: 'Cart cleared' }
      }
      return { success: false, message: response.message }
    } catch (error) {
      return { success: false, message: error.message }
    }
  },

  async validateCoupon({ commit }, { code, cartItemIds = [] }) {
    commit('SET_COUPON_ERROR', null)

    try {
      const response = await api.post('/coupons/validate', { code, cartItemIds })
      if (response.success) {
        commit('SET_APPLIED_COUPON', response.data)
        return { success: true, coupon: response.data }
      }
      commit('SET_APPLIED_COUPON', null)
      commit('SET_COUPON_ERROR', response.message)
      return { success: false, message: response.message }
    } catch (error) {
      commit('SET_APPLIED_COUPON', null)
      commit('SET_COUPON_ERROR', error.message)
      return { success: false, message: error.message }
    }
  },

  clearAppliedCoupon({ commit }) {
    commit('SET_APPLIED_COUPON', null)
    commit('SET_COUPON_ERROR', null)
  },

  setCouponError({ commit }, error) {
    commit('SET_COUPON_ERROR', error)
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
