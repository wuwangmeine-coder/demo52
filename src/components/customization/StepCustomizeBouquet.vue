<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import FlowerConfigurator from '@/components/product/FlowerConfigurator.vue'

const store = useStore()
const configuration = computed(() => store.state.customization.configuration)

const updateConfig = (config) => {
  store.commit('customization/SET_CONFIGURATION', config)
  store.dispatch('customization/recalculatePrice')
}
</script>

<template>
  <div class="step-customize-bouquet">
    <div class="step-header">
      <h2>定制您的花束</h2>
      <p class="step-description">选择花卉、调整数量和大小</p>
    </div>

    <FlowerConfigurator
      :model-value="configuration"
      @update:model-value="updateConfig"
      @change="updateConfig"
    />
  </div>
</template>

<style scoped>
.step-customize-bouquet {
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
