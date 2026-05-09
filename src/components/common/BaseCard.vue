<script setup>
import { computed } from 'vue'

const props = defineProps({
  hoverable: {
    type: Boolean,
    default: false
  },
  padding: {
    type: String,
    default: '1.5rem'
  }
})

const cardClasses = computed(() => [
  {
    'base-card--hoverable': props.hoverable
  }
])

const cardStyles = computed(() => ({
  padding: props.padding
}))
</script>

<template>
  <div class="base-card" :class="cardClasses" :style="cardStyles">
    <slot />
  </div>
</template>

<style scoped>
.base-card {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.base-card--hoverable {
  cursor: pointer;
}

.base-card--hoverable:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

.base-card--hoverable:active {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
</style>
