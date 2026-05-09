<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'outline'].includes(value)
  },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'button'
  }
})

const emit = defineEmits(['click'])

const buttonClasses = computed(() => [
  `base-button--${props.variant}`,
  `base-button--${props.size}`,
  {
    'base-button--disabled': props.disabled || props.loading,
    'base-button--loading': props.loading
  }
])

const handleClick = (event) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="['base-button', ...buttonClasses]"
    @click="handleClick"
  >
    <span v-if="loading" class="base-button__spinner"></span>
    <span :class="{ 'base-button__content--hidden': loading }" class="base-button__content">
      <slot />
    </span>
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  outline: none;
}

.base-button:focus-visible {
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.4);
}

.base-button--sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.base-button--md {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
}

.base-button--lg {
  padding: 1rem 2rem;
  font-size: 1.125rem;
}

.base-button--primary {
  background-color: #A87BFF;
  color: #ffffff;
}

.base-button--primary:hover:not(.base-button--disabled) {
  background-color: #9668f0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.4);
}

.base-button--primary:active:not(.base-button--disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(168, 123, 255, 0.3);
}

.base-button--secondary {
  background-color: #f3f4f6;
  color: #333333;
}

.base-button--secondary:hover:not(.base-button--disabled) {
  background-color: #e5e7eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.base-button--secondary:active:not(.base-button--disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.base-button--outline {
  background-color: transparent;
  color: #A87BFF;
  border: 2px solid #A87BFF;
}

.base-button--outline:hover:not(.base-button--disabled) {
  background-color: rgba(168, 123, 255, 0.1);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.2);
}

.base-button--outline:active:not(.base-button--disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(168, 123, 255, 0.15);
}

.base-button--disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.base-button__content {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.base-button__content--hidden {
  visibility: hidden;
}

.base-button__spinner {
  position: absolute;
  width: 1.25em;
  height: 1.25em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
