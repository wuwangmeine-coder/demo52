import api from '@/api'

const state = {
  coupons: {
    available: [],
    used: [],
    expired: []
  },
  redPackets: [],
  pointsData: {
    balance: 0,
    history: []
  },
  loading: false,
  error: null
}

const getters = {
  coupons: state => state.coupons,
  redPackets: state => state.redPackets,
  pointsData: state => state.pointsData,
  loading: state => state.loading
}

const mutations = {
  SET_COUPONS(state, coupons) {
    state.coupons = coupons
  },
  SET_RED_PACKETS(state, redPackets) {
    state.redPackets = redPackets
  },
  SET_POINTS_DATA(state, pointsData) {
    state.pointsData = pointsData
  },
  SET_LOADING(state, status) {
    state.loading = status
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchAssetsData({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const [couponsRes] = await Promise.all([
        api.get('/consumer/coupons/my')
      ])

      if (couponsRes.success && Array.isArray(couponsRes.data)) {
        const grouped = { available: [], used: [], expired: [] }
        couponsRes.data.forEach(c => {
          const item = mapCouponToAsset(c)
          const status = (c.status || 'AVAILABLE').toUpperCase()
          if (status === 'USED') {
            grouped.used.push(item)
          } else if (status === 'EXPIRED') {
            grouped.expired.push(item)
          } else {
            grouped.available.push(item)
          }
        })
        commit('SET_COUPONS', grouped)
      }

      commit('SET_RED_PACKETS', [])
      commit('SET_POINTS_DATA', { balance: 0, history: [] })

      return { success: true }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async claimCoupon({ commit }, couponId) {
    try {
      const res = await api.post('/consumer/coupons/claim', { couponId })
      return res.success ? { success: true, data: res.data } : { success: false, message: res.message }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }
}

function mapCouponToAsset(c) {
  let discount
  if (c.discountType === 'percentage') {
    discount = c.value + '%'
  } else {
    discount = '$' + Number(c.value || 0).toFixed(2)
  }

  let condition = 'No minimum'
  if (c.minPurchase && Number(c.minPurchase) > 0) {
    condition = 'Min. spend $' + Number(c.minPurchase).toFixed(2)
  }

  let expiry = ''
  if (c.expiryDate) {
    expiry = new Date(c.expiryDate).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
  }

  return {
    id: c.userCouponId || c.couponId,
    discount,
    name: c.productName || 'Product Coupon',
    condition,
    expiry,
    code: c.code,
    couponId: c.couponId,
    usedDate: c.usedAt ? new Date(c.usedAt).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }) : null
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
