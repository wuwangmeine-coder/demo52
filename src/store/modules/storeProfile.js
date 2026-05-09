import api from '@/api'

const state = {
  storeInfo: null,
  storeList: [],
  loading: false,
  error: null
}

const getters = {
  storeInformation: state => {
    if (!state.storeInfo) return null
    const address = state.storeInfo.address || {}
    return {
      ...state.storeInfo,
      fullAddress: address.street ? `${address.street}, ${address.city || ''}, ${address.state || ''} ${address.zip || ''}, ${address.country || ''}` : ''
    }
  },

  businessHours: state => {
    if (!state.storeInfo) return null
    return state.storeInfo.businessHours
  },

  socialLinks: state => {
    if (!state.storeInfo) return null
    return state.storeInfo.socialMedia
  },

  storeList: state => state.storeList,

  storeCount: state => state.storeList.length
}

const buildStoreProfileUrl = (storeId) => {
  if (!storeId) return '/merchant/store/profile'
  return `/merchant/store/profile?storeId=${storeId}`
}

const mutations = {
  SET_STORE_INFO(state, storeInfo) {
    state.storeInfo = storeInfo
  },

  SET_STORE_LIST(state, storeList) {
    state.storeList = Array.isArray(storeList) ? storeList : []
  },

  UPDATE_STORE_INFO(state, updatedInfo) {
    state.storeInfo = {
      ...state.storeInfo,
      ...updatedInfo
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
  async fetchStoreProfile({ commit }, storeId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(buildStoreProfileUrl(storeId))

      if (response.success) {
        commit('SET_STORE_INFO', response.data)
        return { success: true, storeInfo: response.data }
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

  async fetchStoreList({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/store/list')

      if (response.success) {
        commit('SET_STORE_LIST', response.data)
        return { success: true, stores: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      // Fallback for older backends that only expose /profile and support one store.
      try {
        const fallbackResponse = await api.get('/merchant/store/profile')
        if (fallbackResponse.success) {
          const fallbackStores = fallbackResponse.data ? [fallbackResponse.data] : []
          commit('SET_STORE_LIST', fallbackStores)
          return { success: true, stores: fallbackStores, fallback: true }
        }
      } catch (fallbackError) {
        commit('SET_ERROR', fallbackError.message)
        return { success: false, message: fallbackError.message }
      }

      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createStoreProfile({ commit, dispatch }, createData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/store/profile', createData)

      if (response.success) {
        commit('SET_STORE_INFO', response.data)
        const listResult = await dispatch('fetchStoreList')
        if (!listResult.success) {
          commit('SET_STORE_LIST', response.data ? [response.data] : [])
        }
        return { success: true, storeInfo: response.data }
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

  async updateStoreProfile({ commit, dispatch }, payload) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const isWrappedPayload = payload && Object.prototype.hasOwnProperty.call(payload, 'data')
      const storeId = isWrappedPayload ? payload.storeId : undefined
      const updateData = isWrappedPayload ? payload.data : payload
      const response = await api.put(buildStoreProfileUrl(storeId), updateData)

      if (response.success) {
        commit('SET_STORE_INFO', response.data)
        const listResult = await dispatch('fetchStoreList')
        if (!listResult.success) {
          commit('SET_STORE_LIST', response.data ? [response.data] : [])
        }
        return { success: true, storeInfo: response.data }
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

  async updateBusinessHours({ commit }, businessHours) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put('/merchant/store/business-hours', businessHours)

      if (response.success) {
        commit('UPDATE_STORE_INFO', response.data)
        return { success: true, storeInfo: response.data }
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

  async updateSocialMedia({ commit }, socialMedia) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put('/merchant/store/social-media', socialMedia)

      if (response.success) {
        commit('UPDATE_STORE_INFO', response.data)
        return { success: true, storeInfo: response.data }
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

  async updateStoreSettings({ commit }, settings) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put('/merchant/store/settings', settings)

      if (response.success) {
        commit('UPDATE_STORE_INFO', response.data)
        return { success: true, storeInfo: response.data }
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

  async updateContactInfo({ commit }, contactData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put('/merchant/store/contact', contactData)

      if (response.success) {
        commit('UPDATE_STORE_INFO', response.data)
        return { success: true, storeInfo: response.data }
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

  async deleteStoreProfile({ commit, dispatch }, storeId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(buildStoreProfileUrl(storeId))

      if (response.success) {
        commit('SET_STORE_INFO', null)
        await dispatch('fetchStoreList')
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
