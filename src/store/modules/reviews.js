import api from '@/api'

const state = {
  reviews: [],
  summary: null,
  loading: false,
  error: null
}

const getters = {
  productReviews: state => state.reviews,
  reviewSummary: state => state.summary,
  isLoading: state => state.loading,
  averageRating: state => state.summary?.averageRating || 0,
  totalReviews: state => state.summary?.totalReviews || 0,
  ratingBreakdown: state => state.summary?.ratingBreakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
}

const mutations = {
  SET_REVIEWS(state, reviews) {
    state.reviews = reviews
  },
  SET_SUMMARY(state, summary) {
    state.summary = summary
  },
  ADD_REVIEW(state, review) {
    state.reviews.unshift(review)
  },
  UPDATE_REVIEW(state, updatedReview) {
    const index = state.reviews.findIndex(r => r.id === updatedReview.id)
    if (index !== -1) {
      state.reviews.splice(index, 1, updatedReview)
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
  async fetchProductReviews({ commit }, productId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    try {
      const res = await api.get(`/reviews/product/${productId}`)
      if (res.success && res.data) {
        commit('SET_REVIEWS', res.data.reviews || [])
        commit('SET_SUMMARY', res.data.summary || null)
      }
      return { success: true }
    } catch (error) {
      commit('SET_ERROR', error.message || 'Failed to fetch reviews')
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async submitReview({ commit }, { productId, rating, title, content, imageUrls }) {
    commit('SET_LOADING', true)
    try {
      const res = await api.post('/reviews', {
        productId,
        rating,
        title,
        content,
        imageUrls
      })
      if (res.success && res.data) {
        commit('ADD_REVIEW', res.data)
        return { success: true, data: res.data }
      }
      return { success: false, message: res.message || 'Failed to submit review' }
    } catch (error) {
      return { success: false, message: error.message || 'Failed to submit review' }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async toggleLike({ commit }, reviewId) {
    try {
      const res = await api.post(`/reviews/${reviewId}/like`)
      if (res.success && res.data) {
        commit('UPDATE_REVIEW', res.data)
        return { success: true, data: res.data }
      }
      return { success: false, message: res.message || 'Failed to toggle like' }
    } catch (error) {
      return { success: false, message: error.message || 'Failed to toggle like' }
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
