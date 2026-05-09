import api from '@/api'

const state = {
  zones: [],
  currentZone: null,
  loading: false,
  error: null
}

const getters = {
  shippingZones: state => {
    return state.zones.map(zone => ({
      ...zone,
      countriesCount: zone.countries.length,
      methodsCount: zone.methods.length
    }))
  },

  activeZones: state => {
    return state.zones.filter(zone => zone.methods.length > 0)
  }
}

const mutations = {
  SET_ZONES(state, zones) {
    state.zones = zones
  },

  SET_CURRENT_ZONE(state, zone) {
    state.currentZone = zone
  },

  ADD_ZONE(state, zone) {
    state.zones.push(zone)
  },

  UPDATE_ZONE(state, updatedZone) {
    const index = state.zones.findIndex(z => z.id === updatedZone.id)
    if (index !== -1) {
      state.zones.splice(index, 1, updatedZone)
    }
    if (state.currentZone && state.currentZone.id === updatedZone.id) {
      state.currentZone = updatedZone
    }
  },

  DELETE_ZONE(state, id) {
    state.zones = state.zones.filter(z => z.id !== id)
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchShippingZones({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/shipping/zones')

      if (response.success) {
        commit('SET_ZONES', response.data)
        return { success: true, zones: response.data }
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

  async fetchZone({ commit }, zoneId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/shipping/zones/${zoneId}`)

      if (response.success) {
        commit('SET_CURRENT_ZONE', response.data)
        return { success: true, zone: response.data }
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

  async createZone({ commit }, zoneData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/shipping/zones', zoneData)

      if (response.success) {
        commit('ADD_ZONE', response.data)
        return { success: true, zone: response.data }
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

  async updateZone({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/shipping/zones/${id}`, data)

      if (response.success) {
        commit('UPDATE_ZONE', response.data)
        return { success: true, zone: response.data }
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

  async deleteZone({ commit }, zoneId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/shipping/zones/${zoneId}`)

      if (response.success) {
        commit('DELETE_ZONE', zoneId)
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

  async addShippingMethod({ commit }, { zoneId, methodData }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post(`/merchant/shipping/zones/${zoneId}/methods`, methodData)

      if (response.success) {
        commit('UPDATE_ZONE', response.data)
        return { success: true, zone: response.data }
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

  async updateShippingMethod({ commit }, { zoneId, methodId, methodData }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/shipping/zones/${zoneId}/methods/${methodId}`, methodData)

      if (response.success) {
        commit('UPDATE_ZONE', response.data)
        return { success: true, zone: response.data }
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

  async deleteShippingMethod({ commit }, { zoneId, methodId }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/shipping/zones/${zoneId}/methods/${methodId}`)

      if (response.success) {
        commit('UPDATE_ZONE', response.data)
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
