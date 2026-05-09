import api from '@/api'

const state = {
  favorites: [],
  loading: false,
  error: null
}

const getters = {
  allFavorites: state => state.favorites,
  isFavorite: state => productId => state.favorites.some(f => f.id === productId),
  favoritesCount: state => state.favorites.length
}

const mutations = {
  SET_FAVORITES(state, favorites) {
    state.favorites = favorites
  },
  ADD_FAVORITE(state, product) {
    if (!state.favorites.some(f => f.id === product.id)) {
      state.favorites.push(product)
    }
  },
  REMOVE_FAVORITE(state, productId) {
    state.favorites = state.favorites.filter(f => f.id !== productId)
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchFavorites({ commit }) {
    commit('SET_LOADING', true)
    try {
      // Mock API for now
      const mockFavorites = []
      commit('SET_FAVORITES', mockFavorites)
      return { success: true }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async toggleFavorite({ commit, state }, product) {
    const isFav = state.favorites.some(f => f.id === product.id)
    if (isFav) {
      commit('REMOVE_FAVORITE', product.id)
    } else {
      commit('ADD_FAVORITE', product)
    }
    // Mock API call to save state
    return { success: true, isFavorite: !isFav }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
