import { ref, computed } from 'vue'
import { useStore } from 'vuex'
import materialLibrary from '@/utils/three/materialLibrary'
import constraintEngine from '@/utils/three/constraintEngine'

export function useCustomizationState() {
  const store = useStore()

  const configuration = computed(() => store.state.customization.configuration)
  const pricing = computed(() => store.state.customization.pricing)
  const ui = computed(() => store.state.customization.ui)
  const savedSchemes = computed(() => store.state.customization.savedSchemes)

  const validationErrors = ref([])
  const validationWarnings = ref([])

  const canProceed = computed(() => {
    const step = ui.value.currentStep
    const config = configuration.value
    switch (step) {
      case 0: return !!config.flowerType
      case 1: return config.flowers.length > 0 && config.quantity > 0
      case 2: return !!config.packaging
      case 3: return true
      default: return false
    }
  })

  const formattedTotalPrice = computed(() => {
    return `¥${pricing.value.totalPrice.toFixed(2)}`
  })

  const setFlowerType = (type) => {
    store.commit('customization/SET_CONFIGURATION', { flowerType: type })
  }

  const addFlower = (flower) => {
    store.commit('customization/ADD_FLOWER', flower)
  }

  const removeFlower = (flowerId) => {
    store.commit('customization/REMOVE_FLOWER', flowerId)
  }

  const updateFlower = (flowerId, updates) => {
    store.commit('customization/UPDATE_FLOWER', { flowerId, updates })
  }

  const setPackaging = (packaging) => {
    store.commit('customization/SET_PACKAGING', packaging)
  }

  const setBouquetSize = (size) => {
    store.commit('customization/SET_CONFIGURATION', { bouquetSize: size })
  }

  const setQuantity = (quantity) => {
    store.commit('customization/SET_CONFIGURATION', { quantity })
  }

  const setCurrentStep = (step) => {
    store.commit('customization/SET_CURRENT_STEP', step)
  }

  const validate = () => {
    const result = constraintEngine.validate(configuration.value)
    validationErrors.value = result.errors
    validationWarnings.value = result.warnings
    return result
  }

  const getAvailableMaterials = (category) => {
    return materialLibrary.getByCategory(category)
  }

  const getColorSchemes = () => {
    return materialLibrary.getAllColorSchemes()
  }

  return {
    configuration,
    pricing,
    ui,
    savedSchemes,
    canProceed,
    formattedTotalPrice,
    validationErrors,
    validationWarnings,
    setFlowerType,
    addFlower,
    removeFlower,
    updateFlower,
    setPackaging,
    setBouquetSize,
    setQuantity,
    setCurrentStep,
    validate,
    getAvailableMaterials,
    getColorSchemes
  }
}
