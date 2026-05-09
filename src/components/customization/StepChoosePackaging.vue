<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import PackageStyleSelector from '@/components/product/PackageStyleSelector.vue'

const store = useStore()
const packaging = computed(() => store.state.customization.configuration.packaging)

const updatePackaging = (newPackaging) => {
  store.commit('customization/SET_PACKAGING', newPackaging)
  store.dispatch('customization/recalculatePrice')
}
</script>

<template>
  <div class="step-choose-packaging">
    <div class="step-header">
      <h2>选择包装样式</h2>
      <p class="step-description">精美的包装让花束更加出彩</p>
    </div>

    <PackageStyleSelector
      :model-value="packaging"
      @update:model-value="updatePackaging"
      @change="updatePackaging"
    />
  </div>
</template>

<style scoped>
.step-choose-packaging {
  padding: 8px 0;
}

.step-header {
  text-align: center;
  margin-bottom: 24px;
}

.step-header h2 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  color: #131b2e;
}

.step-description {
  margin: 0;
  color: #505f76;
  font-size: 16px;
}
</style>
