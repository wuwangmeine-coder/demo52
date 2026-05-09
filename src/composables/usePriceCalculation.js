import { computed } from 'vue'
import { useStore } from 'vuex'
import priceCalculator from '@/utils/pricing/priceCalculator'
import api from '@/api'

export function usePriceCalculation() {
  const store = useStore()

  const configuration = computed(() => store.state.customization.configuration)
  const totalPrice = computed(() => store.state.customization.pricing.totalPrice)
  const priceBreakdown = computed(() => {
    return priceCalculator.getPriceBreakdown(configuration.value)
  })

  const formattedTotalPrice = computed(() => {
    return `¥${totalPrice.value.toFixed(2)}`
  })

  const recalculate = () => {
    const newPrice = priceCalculator.calculate(configuration.value)
    store.commit('customization/SET_PRICING', { totalPrice: newPrice })
  }

  const loadPackagingPrices = async () => {
    try {
      const response = await api.get('/packaging-styles')
      if (response.success && Array.isArray(response.data)) {
        const prices = {}
        response.data.forEach(style => {
          prices[style.id] = Number(style.basePrice || 0)
        })
        priceCalculator.updatePackagingPrices(prices)
      }
    } catch (error) {
      console.error('Failed to load packaging prices:', error)
    }
  }

  return {
    totalPrice,
    priceBreakdown,
    formattedTotalPrice,
    recalculate,
    loadPackagingPrices
  }
}
