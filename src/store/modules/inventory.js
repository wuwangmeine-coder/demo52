import api from '@/api'

const state = {
  inventory: [],
  loading: false,
  error: null,
  filters: {
    category: null,
    stockStatus: null,
    search: ''
  },
  summary: {
    totalProducts: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
    totalValue: 0
  },
  outOfStockProducts: [],
  lowStockProducts: []
}

const getters = {
  allInventory: state => state.inventory,

  filteredInventory: state => {
    let result = [...state.inventory]

    if (state.filters.search) {
      const searchLower = state.filters.search.toLowerCase()
      result = result.filter(item => 
        item.productName?.toLowerCase().includes(searchLower) ||
        item.skuCode?.toLowerCase().includes(searchLower)
      )
    }

    if (state.filters.category) {
      result = result.filter(item => item.categoryName === state.filters.category)
    }

    if (state.filters.stockStatus) {
      result = result.filter(item => {
        if (state.filters.stockStatus === 'in_stock') return !item.isLowStock && !item.isOutOfStock
        if (state.filters.stockStatus === 'low_stock') return item.isLowStock
        if (state.filters.stockStatus === 'out_of_stock') return item.isOutOfStock
        return true
      })
    }

    return result
  },

  lowStockProducts: state => state.lowStockProducts.filter(p => p.isLowStock),

  outOfStockProducts: state => state.outOfStockProducts.filter(p => p.isOutOfStock),

  summary: state => state.summary
}

const mutations = {
  SET_INVENTORY(state, inventory) {
    state.inventory = inventory || []
  },

  SET_OUT_OF_STOCK_PRODUCTS(state, products) {
    state.outOfStockProducts = products || []
  },

  SET_LOW_STOCK_PRODUCTS(state, products) {
    state.lowStockProducts = products || []
  },

  UPDATE_INVENTORY_ITEM(state, updatedItem) {
    const index = state.inventory.findIndex(item => item.skuId === updatedItem.skuId)
    if (index !== -1) {
      state.inventory.splice(index, 1, updatedItem)
    }
    
    const outIndex = state.outOfStockProducts.findIndex(item => item.skuId === updatedItem.skuId)
    if (outIndex !== -1) {
      state.outOfStockProducts.splice(outIndex, 1, updatedItem)
    }

    const lowIndex = state.lowStockProducts.findIndex(item => item.skuId === updatedItem.skuId)
    if (lowIndex !== -1) {
      state.lowStockProducts.splice(lowIndex, 1, updatedItem)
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
  },

  SET_SUMMARY(state, summary) {
    state.summary = { ...summary }
  }
}

const actions = {
  async fetchInventory({ commit }, options = { showLoading: true }) {
    if (options?.showLoading !== false) {
      commit('SET_LOADING', true)
    }
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/inventory')

      if (response && (response.success || Array.isArray(response.data))) {
        const inventoryData = response.data || []
        commit('SET_INVENTORY', inventoryData)
        return { success: true, inventory: inventoryData }
      } else {
        const errorMsg = response?.message || 'Failed to load inventory'
        commit('SET_ERROR', errorMsg)
        return { success: false, message: errorMsg }
      }
    } catch (error) {
      console.error('Failed to fetch inventory:', error)
      const errorMsg = error.message || 'Failed to load inventory'
      commit('SET_ERROR', errorMsg)
      return { success: false, message: errorMsg }
    } finally {
      if (options?.showLoading !== false) {
        commit('SET_LOADING', false)
      }
    }
  },

  async fetchInventorySummary({ commit }) {
    try {
      const response = await api.get('/merchant/inventory/summary')

      if (response && (response.success || response.data)) {
        commit('SET_SUMMARY', response.data || {})
        return { success: true, summary: response.data || {} }
      } else {
        return { success: false, message: response?.message || 'Failed to fetch summary' }
      }
    } catch (error) {
      console.error('Failed to fetch inventory summary:', error)
      return { success: false, message: error.message || 'Failed to fetch summary' }
    }
  },

  async fetchLowStockAlerts({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const [alertsResponse, outOfStockResponse] = await Promise.all([
        api.get('/merchant/inventory/alerts'),
        api.get('/merchant/inventory/out-of-stock')
      ])

      if (alertsResponse && (alertsResponse.success || Array.isArray(alertsResponse.data))) {
        commit('SET_LOW_STOCK_PRODUCTS', alertsResponse.data || [])
      }

      if (outOfStockResponse && (outOfStockResponse.success || Array.isArray(outOfStockResponse.data))) {
        commit('SET_OUT_OF_STOCK_PRODUCTS', outOfStockResponse.data || [])
      }

      return { 
        success: true, 
        alerts: alertsResponse?.data || [], 
        outOfStock: outOfStockResponse?.data || [] 
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error)
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async updateStock({ commit }, { skuId, quantity }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/inventory/${skuId}/stock`, { stockQuantity: quantity })

      if (response && (response.success || response.data)) {
        commit('UPDATE_INVENTORY_ITEM', response.data)
        return { success: true, item: response.data }
      } else {
        const errorMsg = response?.message || 'Failed to update stock'
        commit('SET_ERROR', errorMsg)
        return { success: false, message: errorMsg }
      }
    } catch (error) {
      console.error('Failed to update stock:', error)
      const errorMsg = error.message || 'Failed to update stock'
      commit('SET_ERROR', errorMsg)
      return { success: false, message: errorMsg }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async saveThresholdSettings({ commit }, threshold) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put('/merchant/inventory/threshold', { threshold })

      if (response && response.success) {
        return { success: true, message: 'Threshold settings saved successfully' }
      } else {
        const errorMsg = response?.message || 'Failed to save settings'
        commit('SET_ERROR', errorMsg)
        return { success: false, message: errorMsg }
      }
    } catch (error) {
      console.error('Failed to save threshold:', error)
      const errorMsg = error.message || 'Failed to save settings'
      commit('SET_ERROR', errorMsg)
      return { success: false, message: errorMsg }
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
