import api from '@/api'

const state = {
  campaigns: [],
  currentCampaign: null,
  loading: false,
  error: null,
  filters: {
    status: null,
    type: null
  }
}

const getters = {
  filteredCampaigns: state => {
    let campaigns = [...state.campaigns]

    if (state.filters.status) {
      campaigns = campaigns.filter(c => c.status === state.filters.status)
    }
    if (state.filters.type) {
      campaigns = campaigns.filter(c => c.type === state.filters.type)
    }

    return campaigns
  },

  activeCampaigns: state => {
    return state.campaigns.filter(c => c.status === 'active')
  },

  campaignStats: state => {
    const total = state.campaigns.length
    const active = state.campaigns.filter(c => c.status === 'active').length
    const completed = state.campaigns.filter(c => c.status === 'completed').length
    const scheduled = state.campaigns.filter(c => c.status === 'scheduled').length
    const paused = state.campaigns.filter(c => c.status === 'paused').length

    const totalBudget = state.campaigns.reduce((sum, c) => sum + c.budget, 0)
    const totalSpent = state.campaigns.reduce((sum, c) => sum + c.spent, 0)
    const totalImpressions = state.campaigns.reduce((sum, c) => sum + (c.performance?.impressions || 0), 0)
    const totalClicks = state.campaigns.reduce((sum, c) => sum + (c.performance?.clicks || 0), 0)
    const totalConversions = state.campaigns.reduce((sum, c) => sum + (c.performance?.conversions || 0), 0)

    return {
      total,
      active,
      completed,
      scheduled,
      paused,
      totalBudget,
      totalSpent,
      totalImpressions,
      totalClicks,
      totalConversions,
      averageCTR: totalClicks > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : 0,
      averageConversionRate: totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(2) : 0
    }
  }
}

const mutations = {
  SET_CAMPAIGNS(state, campaigns) {
    state.campaigns = campaigns
  },

  SET_CURRENT_CAMPAIGN(state, campaign) {
    state.currentCampaign = campaign
  },

  ADD_CAMPAIGN(state, campaign) {
    state.campaigns.unshift(campaign)
  },

  UPDATE_CAMPAIGN(state, updatedCampaign) {
    const index = state.campaigns.findIndex(c => c.id === updatedCampaign.id)
    if (index !== -1) {
      state.campaigns.splice(index, 1, updatedCampaign)
    }
    if (state.currentCampaign && state.currentCampaign.id === updatedCampaign.id) {
      state.currentCampaign = updatedCampaign
    }
  },

  DELETE_CAMPAIGN(state, id) {
    state.campaigns = state.campaigns.filter(c => c.id !== id)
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
  async fetchCampaigns({ commit }, filters = {}) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/marketing/campaigns')

      if (response.success) {
        commit('SET_CAMPAIGNS', response.data)
        return { success: true, campaigns: response.data }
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

  async fetchCampaign({ commit }, campaignId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/marketing/campaigns/${campaignId}`)

      if (response.success) {
        commit('SET_CURRENT_CAMPAIGN', response.data)
        return { success: true, campaign: response.data }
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

  async createCampaign({ commit }, campaignData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/marketing/campaigns', campaignData)

      if (response.success) {
        commit('ADD_CAMPAIGN', response.data)
        return { success: true, campaign: response.data }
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

  async updateCampaign({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/marketing/campaigns/${id}`, data)

      if (response.success) {
        commit('UPDATE_CAMPAIGN', response.data)
        return { success: true, campaign: response.data }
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

  async deleteCampaign({ commit }, campaignId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/marketing/campaigns/${campaignId}`)

      if (response.success) {
        commit('DELETE_CAMPAIGN', campaignId)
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
