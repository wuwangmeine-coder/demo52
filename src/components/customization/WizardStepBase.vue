<script setup>
defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' }
})
</script>

<template>
  <div class="wizard-step-base">
    <div v-if="title" class="step-header">
      <h2>{{ title }}</h2>
      <p v-if="description" class="step-description">{{ description }}</p>
    </div>
    <div class="step-body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.wizard-step-base {
  padding: 8px 0;
}

.step-header {
  text-align: center;
  margin-bottom: 32px;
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

.step-body {
  max-width: 800px;
  margin: 0 auto;
}
</style>
