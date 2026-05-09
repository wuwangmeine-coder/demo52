<script setup>
import { ref, computed, provide } from 'vue'
import StepSelectFlowerType from './StepSelectFlowerType.vue'
import StepCustomizeBouquet from './StepCustomizeBouquet.vue'
import StepChoosePackaging from './StepChoosePackaging.vue'
import StepPreviewOrder from './StepPreviewOrder.vue'
import { useStore } from 'vuex'
import priceCalculator from '@/utils/pricing/priceCalculator'

const props = defineProps({
  productId: { type: [String, Number], required: true }
})

const emit = defineEmits(['complete'])

const store = useStore()

const steps = [
  { id: 'select-type', title: '选择花卉', icon: '🌸' },
  { id: 'customize', title: '定制花束', icon: '💐' },
  { id: 'packaging', title: '选择包装', icon: '🎁' },
  { id: 'preview', title: '预览确认', icon: '✅' }
]

const currentStep = computed(() => store.state.customization.ui.currentStep)
const configuration = computed(() => store.state.customization.configuration)

const canProceed = computed(() => {
  const config = configuration.value
  switch (currentStep.value) {
    case 0: return !!config.flowerType
    case 1: return config.flowers.length > 0 && config.quantity > 0
    case 2: return !!config.packaging
    case 3: return true
    default: return false
  }
})

const totalPrice = computed(() => {
  return priceCalculator.calculate(configuration.value)
})

const nextStep = () => {
  if (currentStep.value < steps.length - 1 && canProceed.value) {
    store.commit('customization/SET_CURRENT_STEP', currentStep.value + 1)
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    store.commit('customization/SET_CURRENT_STEP', currentStep.value - 1)
  }
}

const goToStep = (index) => {
  if (index <= currentStep.value) {
    store.commit('customization/SET_CURRENT_STEP', index)
  }
}

const handleComplete = () => {
  const finalConfiguration = {
    productId: props.productId,
    configuration: configuration.value,
    totalPrice: totalPrice.value,
    timestamp: new Date().toISOString()
  }
  emit('complete', finalConfiguration)
}

provide('wizardConfig', configuration)
provide('totalPrice', totalPrice)
</script>

<template>
  <div class="customization-wizard">
    <div class="wizard-progress">
      <div
        v-for="(step, index) in steps"
        :key="step.id"
        :class="['progress-step', {
          active: currentStep === index,
          completed: currentStep > index
        }]"
        @click="goToStep(index)"
      >
        <span class="step-icon">{{ step.icon }}</span>
        <span class="step-label">{{ step.title }}</span>
      </div>
      <div class="progress-line">
        <div class="progress-fill" :style="{ width: `${(currentStep / (steps.length - 1)) * 100}%` }"></div>
      </div>
    </div>

    <div class="wizard-content">
      <transition name="slide-fade" mode="out-in">
        <StepSelectFlowerType v-if="currentStep === 0" :key="'step-0'" />
        <StepCustomizeBouquet v-else-if="currentStep === 1" :key="'step-1'" />
        <StepChoosePackaging v-else-if="currentStep === 2" :key="'step-2'" />
        <StepPreviewOrder v-else-if="currentStep === 3" :key="'step-3'" />
      </transition>
    </div>

    <div class="wizard-actions">
      <button
        v-if="currentStep > 0"
        class="btn btn-secondary"
        @click="prevStep"
      >
        上一步
      </button>

      <div class="price-display" v-if="totalPrice > 0">
        <span>预估总价：</span>
        <strong>¥{{ totalPrice.toFixed(2) }}</strong>
      </div>

      <button
        v-if="currentStep < steps.length - 1"
        class="btn btn-primary"
        @click="nextStep"
        :disabled="!canProceed"
      >
        下一步
      </button>

      <button
        v-else
        class="btn btn-success"
        @click="handleComplete"
        :disabled="!canProceed"
      >
        确认定制
      </button>
    </div>
  </div>
</template>

<style scoped>
.customization-wizard {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.wizard-progress {
  position: relative;
  display: flex;
  justify-content: space-between;
  padding: 24px 32px;
  margin-bottom: 8px;
}

.progress-line {
  position: absolute;
  top: 42px;
  left: 60px;
  right: 60px;
  height: 3px;
  background: #e8ecf4;
  border-radius: 999px;
  z-index: 0;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #a87bff, #9665ff);
  border-radius: 999px;
  transition: width 0.4s ease;
}

.progress-step {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.step-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  background: #e8ecf4;
  transition: all 0.3s ease;
}

.progress-step.active .step-icon {
  background: linear-gradient(135deg, #a87bff, #9665ff);
  box-shadow: 0 4px 16px rgba(168, 123, 255, 0.4);
  transform: scale(1.1);
}

.progress-step.completed .step-icon {
  background: #27ae60;
}

.step-label {
  font-size: 12px;
  color: #505f76;
  font-weight: 500;
  white-space: nowrap;
}

.progress-step.active .step-label {
  color: #7042c4;
  font-weight: 600;
}

.progress-step.completed .step-label {
  color: #27ae60;
}

.wizard-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 24px;
}

.wizard-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
  background: #fafafe;
}

.btn {
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
}

.btn-primary {
  background: #a87bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-secondary {
  background: rgba(168, 123, 255, 0.08);
  color: #7042c4;
  border: 1px solid rgba(168, 123, 255, 0.24);
}

.btn-secondary:hover:not(:disabled) {
  background: rgba(168, 123, 255, 0.14);
}

.btn-success {
  background: linear-gradient(135deg, #27ae60, #229954);
  color: white;
  box-shadow: 0 4px 16px rgba(39, 174, 96, 0.3);
}

.btn-success:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(39, 174, 96, 0.4);
}

.price-display {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: #505f76;
  font-size: 14px;
}

.price-display strong {
  font-size: 22px;
  color: #a87bff;
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.2s ease;
}

.slide-fade-enter-from {
  transform: translateX(20px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}
</style>
