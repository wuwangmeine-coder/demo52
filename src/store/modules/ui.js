const state = {
  consumerSidebarCollapsed: false,
  merchantSidebarCollapsed: false
}

const getters = {
  isConsumerSidebarCollapsed: (state) => state.consumerSidebarCollapsed,
  isMerchantSidebarCollapsed: (state) => state.merchantSidebarCollapsed
}

const mutations = {
  SET_CONSUMER_SIDEBAR_COLLAPSED(state, collapsed) {
    state.consumerSidebarCollapsed = collapsed
  },
  SET_MERCHANT_SIDEBAR_COLLAPSED(state, collapsed) {
    state.merchantSidebarCollapsed = collapsed
  }
}

const actions = {
  toggleConsumerSidebar({ commit, state }) {
    commit('SET_CONSUMER_SIDEBAR_COLLAPSED', !state.consumerSidebarCollapsed)
  },
  toggleMerchantSidebar({ commit, state }) {
    commit('SET_MERCHANT_SIDEBAR_COLLAPSED', !state.merchantSidebarCollapsed)
  },
  setConsumerSidebarCollapsed({ commit }, collapsed) {
    commit('SET_CONSUMER_SIDEBAR_COLLAPSED', collapsed)
  },
  setMerchantSidebarCollapsed({ commit }, collapsed) {
    commit('SET_MERCHANT_SIDEBAR_COLLAPSED', collapsed)
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
