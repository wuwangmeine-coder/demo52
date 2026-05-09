import api from '@/api'

const state = {
  groups: [],
  currentGroup: null,
  loading: false,
  error: null
}

const getters = {
  customerGroups: state => {
    return state.groups.map(group => ({
      ...group,
      memberLabel: group.memberCount === 1 ? '1 member' : `${group.memberCount} members`
    }))
  },

  groupStats: state => {
    const total = state.groups.length
    const totalMembers = state.groups.reduce((sum, g) => sum + g.memberCount, 0)
    const averageDiscount = state.groups.length > 0
      ? (state.groups.reduce((sum, g) => sum + g.discountRate, 0) / state.groups.length).toFixed(2)
      : 0

    const byDiscountRange = {
      noDiscount: state.groups.filter(g => g.discountRate === 0).length,
      lowDiscount: state.groups.filter(g => g.discountRate > 0 && g.discountRate <= 10).length,
      mediumDiscount: state.groups.filter(g => g.discountRate > 10 && g.discountRate <= 20).length,
      highDiscount: state.groups.filter(g => g.discountRate > 20).length
    }

    return {
      total,
      totalMembers,
      averageDiscount,
      byDiscountRange
    }
  }
}

const mutations = {
  SET_GROUPS(state, groups) {
    state.groups = groups
  },

  SET_CURRENT_GROUP(state, group) {
    state.currentGroup = group
  },

  ADD_GROUP(state, group) {
    state.groups.push(group)
  },

  UPDATE_GROUP(state, updatedGroup) {
    const index = state.groups.findIndex(g => g.id === updatedGroup.id)
    if (index !== -1) {
      state.groups.splice(index, 1, updatedGroup)
    }
    if (state.currentGroup && state.currentGroup.id === updatedGroup.id) {
      state.currentGroup = updatedGroup
    }
  },

  DELETE_GROUP(state, id) {
    state.groups = state.groups.filter(g => g.id !== id)
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchCustomerGroups({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get('/merchant/customer-groups')

      if (response.success) {
        commit('SET_GROUPS', response.data)
        return { success: true, groups: response.data }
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

  async fetchGroup({ commit }, groupId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/customer-groups/${groupId}`)

      if (response.success) {
        commit('SET_CURRENT_GROUP', response.data)
        return { success: true, group: response.data }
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

  async createGroup({ commit }, groupData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/customer-groups', groupData)

      if (response.success) {
        commit('ADD_GROUP', response.data)
        return { success: true, group: response.data }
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

  async updateGroup({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/customer-groups/${id}`, data)

      if (response.success) {
        commit('UPDATE_GROUP', response.data)
        return { success: true, group: response.data }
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

  async deleteGroup({ commit }, groupId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/customer-groups/${groupId}`)

      if (response.success) {
        commit('DELETE_GROUP', groupId)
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

  async addGroupMember({ commit }, groupId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post(`/merchant/customer-groups/${groupId}/members`)

      if (response.success) {
        commit('UPDATE_GROUP', response.data)
        return { success: true, group: response.data }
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

  async removeGroupMember({ commit }, groupId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/customer-groups/${groupId}/members`)

      if (response.success) {
        commit('UPDATE_GROUP', response.data)
        return { success: true, group: response.data }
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

  async getGroupMembers({ commit }, groupId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.get(`/merchant/customer-groups/${groupId}/members`)

      if (response.success) {
        return { success: true, members: response.data }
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
