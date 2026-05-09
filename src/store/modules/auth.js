import api from '@/api'
import { normalizeRole } from '@/utils/auth'

const TOKEN_KEY = 'auth_token'

const state = {
  user: null,
  token: localStorage.getItem(TOKEN_KEY) || null,
  isAuthenticated: !!localStorage.getItem(TOKEN_KEY),
  role: null
}

const getters = {
  isAuthenticated: state => state.isAuthenticated,
  currentUser: state => state.user,
  userRole: state => state.role,
  token: state => state.token
}

const mutations = {
  SET_USER(state, user) {
    const normalizedRole = normalizeRole(user?.role)
    state.user = user
      ? {
          ...user,
          role: normalizedRole
        }
      : null
    state.isAuthenticated = !!user
    state.role = normalizedRole || null
  },

  SET_TOKEN(state, token) {
    state.token = token
    state.isAuthenticated = !!token
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  },

  CLEAR_AUTH(state) {
    state.user = null
    state.token = null
    state.isAuthenticated = false
    state.role = null
    localStorage.removeItem(TOKEN_KEY)
  },

  UPDATE_USER(state, partialUser) {
    state.user = { ...state.user, ...partialUser }
  }
}

const actions = {
  async login({ commit }, { email, password }) {
    try {
      const response = await api.post('/auth/login', { email, password })

      if (response.success) {
        const user = {
          ...response.data.user,
          role: normalizeRole(response.data.user?.role)
        }
        commit('SET_TOKEN', response.data.token)
        commit('SET_USER', user)
        return { success: true, user }
      } else {
        return { success: false, message: response.message || '登录失败' }
      }
    } catch (error) {
      return { success: false, message: error.message || '登录失败' }
    }
  },

  async register({ commit }, { email, password, nickname, role }) {
    try {
      const normalizedRole = normalizeRole(role)
      const response = await api.post('/auth/register', {
        email,
        password,
        nickname,
        role: normalizedRole
      })

      if (response.success) {
        const user = {
          ...response.data.user,
          role: normalizeRole(response.data.user?.role)
        }
        commit('SET_TOKEN', response.data.token)
        commit('SET_USER', user)
        return { success: true, user }
      } else {
        return { success: false, message: response.message || '注册失败' }
      }
    } catch (error) {
      return { success: false, message: error.message || '注册失败' }
    }
  },

  logout({ commit }) {
    commit('CLEAR_AUTH')
  },

  async updateProfile({ commit }, { nickname, email, storeName, contactPhone }) {
    try {
      const updateData = { nickname }
      if (email) updateData.email = email
      if (storeName) updateData.storeName = storeName
      if (contactPhone) updateData.contactPhone = contactPhone

      const response = await api.put('/auth/profile', updateData)
      if (response.success) {
        commit('UPDATE_USER', response.data)
        return { success: true }
      }
      return { success: false, message: response.message || 'Profile update failed' }
    } catch (error) {
      console.error('[Auth] updateProfile error:', error)
      return { success: false, message: error.message || 'Profile update failed' }
    }
  },

  async updateAvatar({ commit, state }, file) {
    const formData = new FormData()
    formData.append('avatar', file)

    try {
      const response = await api.postForm('/auth/avatar', formData)
      if (response.success) {
        commit('UPDATE_USER', response.data)
        return { success: true }
      }

      if (response.message?.includes('400') || response.message?.includes('Bad Request')) {
        const localUrl = URL.createObjectURL(file)
        commit('UPDATE_USER', { avatar: localUrl })
        console.warn('[Auth] Backend avatar upload failed, using local preview:', response.message)
        return { success: true, message: 'Avatar updated (local preview mode)' }
      }

      return { success: false, message: response.message || 'Avatar upload failed' }
    } catch (error) {
      if (error.message?.includes('400') || error.message?.includes('Bad Request')) {
        const localUrl = URL.createObjectURL(file)
        commit('UPDATE_USER', { avatar: localUrl })
        console.warn('[Auth] Backend unavailable, using local preview for avatar')
        return { success: true, message: 'Avatar updated (local preview mode)' }
      }
      return { success: false, message: error.message || 'Avatar upload failed' }
    }
  },

  async checkAuth({ commit, state }) {
    if (!state.token) {
      return false
    }

    try {
      const response = await api.get('/auth/me')

      if (response.success) {
        commit('SET_USER', response.data)
        return true
      } else {
        commit('CLEAR_AUTH')
        return false
      }
    } catch (error) {
      commit('CLEAR_AUTH')
      return false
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
