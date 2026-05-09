import api from '@/api'
import priceCalculator from '@/utils/pricing/priceCalculator'

const state = {
  currentSession: {
    id: null,
    productId: null,
    startTime: null,
    lastModified: null
  },
  configuration: {
    flowerType: null,
    flowers: [],
    packaging: null,
    decorations: [],
    quantity: 12,
    bouquetSize: 'M'
  },
  pricing: {
    basePrice: 0,
    currentItemPrices: {},
    discounts: [],
    totalPrice: 0,
    currency: 'CNY'
  },
  ui: {
    currentStep: 0,
    isLoading: false,
    showPreview: true,
    selectedObjectId: null,
    history: [],
    historyIndex: -1
  },
  savedSchemes: [],
  recentSchemes: []
}

const getters = {
  canProceedToNextStep: (state) => {
    switch (state.ui.currentStep) {
      case 0: return !!state.configuration.flowerType
      case 1: return state.configuration.flowers.length > 0
      case 2: return !!state.configuration.packaging
      default: return true
    }
  },

  selectedObject: (state) => {
    return state.configuration.flowers.find(
      f => f.id === state.ui.selectedObjectId
    ) || state.configuration.decorations.find(
      d => d.id === state.ui.selectedObjectId
    )
  },

  formattedTotalPrice: (state) => {
    return `¥${state.pricing.totalPrice.toFixed(2)}`
  }
}

const mutations = {
  SET_CURRENT_SESSION(state, session) {
    state.currentSession = { ...state.currentSession, ...session }
  },

  SET_CONFIGURATION(state, payload) {
    state.configuration = { ...state.configuration, ...payload }
    state.currentSession.lastModified = new Date().toISOString()
  },

  ADD_FLOWER(state, flower) {
    state.configuration.flowers.push(flower)
    addToHistory(state, 'ADD_FLOWER', flower)
  },

  REMOVE_FLOWER(state, flowerId) {
    const index = state.configuration.flowers.findIndex(f => f.id === flowerId)
    if (index > -1) {
      const removed = state.configuration.flowers.splice(index, 1)[0]
      addToHistory(state, 'REMOVE_FLOWER', removed)
    }
  },

  UPDATE_FLOWER(state, { flowerId, updates }) {
    const flower = state.configuration.flowers.find(f => f.id === flowerId)
    if (flower) {
      Object.assign(flower, updates)
      addToHistory(state, 'UPDATE_FLOWER', { flowerId, updates })
    }
  },

  SET_PACKAGING(state, packaging) {
    state.configuration.packaging = packaging
    addToHistory(state, 'SET_PACKAGING', packaging)
  },

  SET_PRICING(state, pricing) {
    state.pricing = { ...state.pricing, ...pricing }
  },

  SET_CURRENT_STEP(state, step) {
    state.ui.currentStep = step
  },

  SELECT_OBJECT(state, objectId) {
    state.ui.selectedObjectId = objectId
  },

  SET_LOADING(state, isLoading) {
    state.ui.isLoading = isLoading
  },

  UNDO(state) {
    if (state.ui.historyIndex > 0) {
      state.ui.historyIndex--
      restoreFromHistory(state)
    }
  },

  REDO(state) {
    if (state.ui.historyIndex < state.ui.history.length - 1) {
      state.ui.historyIndex++
      restoreFromHistory(state)
    }
  },

  SET_SAVED_SCHEMES(state, schemes) {
    state.savedSchemes = schemes
  },

  RESET_CONFIGURATION(state) {
    state.configuration = {
      flowerType: null,
      flowers: [],
      packaging: null,
      decorations: [],
      quantity: 12,
      bouquetSize: 'M'
    }
    state.pricing = {
      basePrice: 0,
      currentItemPrices: {},
      discounts: [],
      totalPrice: 0,
      currency: 'CNY'
    }
    state.ui = {
      currentStep: 0,
      isLoading: false,
      showPreview: true,
      selectedObjectId: null,
      history: [],
      historyIndex: -1
    }
  }
}

const actions = {
  async initSession({ commit }, productId) {
    commit('SET_CURRENT_SESSION', {
      id: generateUUID(),
      productId,
      startTime: new Date().toISOString()
    })

    try {
      const { data: product } = await api.get(`/products/${productId}`)
      commit('SET_PRICING', { basePrice: Number(product.basePrice || 0) })
    } catch (error) {
      console.error('Failed to load product info:', error)
    }
  },

  async updateConfiguration({ commit, dispatch }, configUpdates) {
    commit('SET_CONFIGURATION', configUpdates)
    await dispatch('recalculatePrice')
  },

  async recalculatePrice({ state, commit }) {
    const totalPrice = priceCalculator.calculate(state.configuration)
    commit('SET_PRICING', { totalPrice })
  },

  async saveScheme({ state, commit }) {
    try {
      const response = await api.post('/customization/schemes', {
        productId: state.currentSession.productId,
        name: `我的定制方案 ${new Date().toLocaleDateString()}`,
        configuration: JSON.stringify(state.configuration),
        calculatedPrice: state.pricing.totalPrice,
        status: 'SAVED'
      })

      if (response.success) {
        const schemes = await api.get('/customization/schemes')
        if (schemes.success) {
          commit('SET_SAVED_SCHEMES', schemes.data)
        }
        return { success: true, scheme: response.data }
      }
      return { success: false }
    } catch (error) {
      console.error('Failed to save scheme:', error)
      return { success: false, error: error.message }
    }
  },

  async loadSchemes({ commit }) {
    try {
      const response = await api.get('/customization/schemes')
      if (response.success) {
        commit('SET_SAVED_SCHEMES', response.data)
        return { success: true }
      }
      return { success: false }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  async loadScheme({ commit }, schemeId) {
    try {
      const response = await api.get(`/customization/schemes/${schemeId}`)
      if (response.success) {
        const config = typeof response.data.configuration === 'string'
          ? JSON.parse(response.data.configuration)
          : response.data.configuration
        commit('SET_CONFIGURATION', config)
        commit('SET_PRICING', { totalPrice: response.data.calculatedPrice })
        return { success: true }
      }
      return { success: false }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  async deleteScheme({ dispatch }, schemeId) {
    try {
      const response = await api.delete(`/customization/schemes/${schemeId}`)
      if (response.success) {
        await dispatch('loadSchemes')
        return { success: true }
      }
      return { success: false }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

function addToHistory(state, action, data) {
  state.ui.history = state.ui.history.slice(0, state.ui.historyIndex + 1)
  state.ui.history.push({
    action,
    data,
    timestamp: Date.now(),
    snapshot: JSON.parse(JSON.stringify(state.configuration))
  })
  state.ui.historyIndex = state.ui.history.length - 1

  if (state.ui.history.length > 50) {
    state.ui.history.shift()
    state.ui.historyIndex--
  }
}

function restoreFromHistory(state) {
  const snapshot = state.ui.history[state.ui.historyIndex]?.snapshot
  if (snapshot) {
    state.configuration = JSON.parse(JSON.stringify(snapshot))
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
