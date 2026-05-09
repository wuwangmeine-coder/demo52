import api from '@/api'

const state = {
  revenueSummary: null,
  transactions: [],
  payouts: [],
  loading: false,
  error: null
}

const getters = {
  totalRevenue: state => {
    if (!state.revenueSummary) return 0
    return state.revenueSummary.totalRevenue
  },

  pendingPayout: state => {
    if (!state.revenueSummary) return 0
    return state.revenueSummary.pendingPayout
  },

  availableBalance: state => {
    if (!state.revenueSummary) return 0
    return state.revenueSummary.availableBalance
  },

  transactionHistory: state => {
    return state.transactions.map(transaction => ({
      ...transaction,
      formattedAmount: `$${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      isNegative: transaction.amount < 0
    }))
  }
}

const mutations = {
  SET_REVENUE_SUMMARY(state, revenueSummary) {
    state.revenueSummary = revenueSummary
  },

  SET_TRANSACTIONS(state, transactions) {
    state.transactions = transactions
  },

  SET_PAYOUTS(state, payouts) {
    state.payouts = payouts
  },

  ADD_TRANSACTION(state, transaction) {
    state.transactions.unshift(transaction)
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchFinanceData({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const [revenueResult, transactionsResult, payoutsResult] = await Promise.all([
        api.get('/merchant/finance/revenue-summary'),
        api.get('/merchant/finance/transactions'),
        api.get('/merchant/finance/payouts')
      ])

      if (revenueResult.success) {
        commit('SET_REVENUE_SUMMARY', revenueResult.data)
      }

      if (transactionsResult.success) {
        commit('SET_TRANSACTIONS', transactionsResult.data)
      }

      if (payoutsResult.success) {
        commit('SET_PAYOUTS', payoutsResult.data)
      }

      return {
        success: true,
        data: {
          revenueSummary: revenueResult.success ? revenueResult.data : null,
          transactions: transactionsResult.success ? transactionsResult.data : [],
          payouts: payoutsResult.success ? payoutsResult.data : []
        }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchTransactions({ commit }, filters = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/finance/transactions')

      if (response.success) {
        commit('SET_TRANSACTIONS', response.data)
        return { success: true, transactions: response.data }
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

  async fetchTransaction({ commit }, transactionId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/finance/transactions/${transactionId}`)

      if (response.success) {
        return { success: true, transaction: response.data }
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

  async fetchPayouts({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/finance/payouts')

      if (response.success) {
        commit('SET_PAYOUTS', response.data)
        return { success: true, payouts: response.data }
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

  async requestPayout({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/finance/payouts/request')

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

  async getFinancialReport({ commit }, period = 'monthly') {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/finance/report?period=${period}`)

      if (response.success) {
        return { success: true, report: response.data }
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
