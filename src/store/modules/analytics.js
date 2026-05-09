import api from '@/api'

const state = {
  metrics: null,
  salesTrend: [],
  categoryPerformance: [],
  topProducts: [],
  customerInsights: null,
  loading: false,
  error: null
}

const getters = {
  filteredMetrics: state => {
    if (!state.metrics) return null
    return {
      ...state.metrics,
      formattedRevenue: `$${state.metrics.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      formattedAverageOrderValue: `$${state.metrics.averageOrderValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
    }
  },

  topProductsList: state => {
    return state.topProducts.map(product => ({
      ...product,
      formattedRevenue: `$${product.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
    }))
  },

  salesGrowth: state => {
    if (state.salesTrend.length < 2) return 0
    const recent = state.salesTrend[state.salesTrend.length - 1].sales
    const previous = state.salesTrend[state.salesTrend.length - 2].sales
    return ((recent - previous) / previous * 100).toFixed(2)
  }
}

const mutations = {
  SET_METRICS(state, metrics) {
    state.metrics = metrics
  },

  SET_SALES_TREND(state, salesTrend) {
    state.salesTrend = salesTrend
  },

  SET_CATEGORY_PERFORMANCE(state, categoryPerformance) {
    state.categoryPerformance = categoryPerformance
  },

  SET_TOP_PRODUCTS(state, topProducts) {
    state.topProducts = topProducts
  },

  SET_CUSTOMER_INSIGHTS(state, customerInsights) {
    state.customerInsights = customerInsights
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchAnalytics({ commit }, options = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const { period = '14d', topProductsLimit = 5 } = options

      const [metricsResult, trendResult, categoryResult, productsResult, insightsResult] = await Promise.all([
        api.get('/merchant/analytics/overview'),
        api.get(`/merchant/analytics/sales-trend?period=${period}`),
        api.get('/merchant/analytics/category-performance'),
        api.get(`/merchant/analytics/top-products?limit=${topProductsLimit}`),
        api.get('/merchant/analytics/customer-insights')
      ])

      if (metricsResult.success) {
        commit('SET_METRICS', metricsResult.data)
      }

      if (trendResult.success) {
        commit('SET_SALES_TREND', trendResult.data)
      }

      if (categoryResult.success) {
        commit('SET_CATEGORY_PERFORMANCE', categoryResult.data)
      }

      if (productsResult.success) {
        commit('SET_TOP_PRODUCTS', productsResult.data)
      }

      if (insightsResult.success) {
        commit('SET_CUSTOMER_INSIGHTS', insightsResult.data)
      }

      return {
        success: true,
        data: {
          metrics: metricsResult.success ? metricsResult.data : null,
          salesTrend: trendResult.success ? trendResult.data : [],
          categoryPerformance: categoryResult.success ? categoryResult.data : [],
          topProducts: productsResult.success ? productsResult.data : [],
          customerInsights: insightsResult.success ? insightsResult.data : null
        }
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
