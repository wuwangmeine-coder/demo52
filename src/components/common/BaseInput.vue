<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  },
  placeholder: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  },
  error: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'focus', 'blur'])

const inputRef = ref(null)
const isFocused = ref(false)

const hasError = computed(() => !!props.error)

const inputClasses = computed(() => [
  `base-input--${props.size}`,
  {
    'base-input--error': hasError.value,
    'base-input--disabled': props.disabled,
    'base-input--focused': isFocused.value
  }
])

const handleInput = (event) => {
  emit('update:modelValue', event.target.value)
}

const handleFocus = (event) => {
  isFocused.value = true
  emit('focus', event)
}

const handleBlur = (event) => {
  isFocused.value = false
  emit('blur', event)
}

const focus = () => {
  inputRef.value?.focus()
}

const blur = () => {
  inputRef.value?.blur()
}

defineExpose({ focus, blur })
</script>

<template>
  <div class="base-input-wrapper" :class="{ 'base-input-wrapper--error': hasError }">
    <label v-if="label" class="base-input__label">
      {{ label }}
    </label>
    <div class="base-input__container" :class="inputClasses">
      <span v-if="$slots.icon" class="base-input__icon">
        <slot name="icon" />
      </span>
      <input
        ref="inputRef"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        class="base-input"
        :class="inputClasses"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      <span v-if="$slots['icon-right']" class="base-input__icon base-input__icon--right">
        <slot name="icon-right" />
      </span>
    </div>
    <transition name="error-slide">
      <span v-if="error" class="base-input__error">
        {{ error }}
      </span>
    </transition>
  </div>
</template>

<style scoped>
.base-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  width: 100%;
}

.base-input__label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
}

.base-input__container {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border: 1.5px solid #d1d5db;
  border-radius: 8px;
  transition: all 0.2s ease;
  overflow: hidden;
}

.base-input__container--focused {
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.15);
}

.base-input__container--error {
  border-color: #ef4444;
}

.base-input__container--error.base-input__container--focused {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}

.base-input__container--disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

.base-input {
  flex: 1;
  width: 100%;
  border: none;
  background: transparent;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  color: #333333;
  outline: none;
}

.base-input::placeholder {
  color: #9ca3af;
}

.base-input:disabled {
  cursor: not-allowed;
  color: #9ca3af;
}

.base-input--sm {
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
}

.base-input--md {
  padding: 0.75rem 1rem;
  font-size: 1rem;
}

.base-input--lg {
  padding: 1rem 1.25rem;
  font-size: 1.125rem;
}

.base-input__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  flex-shrink: 0;
}

.base-input__icon--right {
  margin-left: auto;
}

.base-input--sm ~ .base-input__icon {
  padding-left: 0.75rem;
}

.base-input--md ~ .base-input__icon {
  padding-left: 1rem;
}

.base-input--lg ~ .base-input__icon {
  padding-left: 1.25rem;
}

.base-input__icon + .base-input--sm {
  padding-left: 0.5rem;
}

.base-input__icon + .base-input--md {
  padding-left: 0.5rem;
}

.base-input__icon + .base-input--lg {
  padding-left: 0.5rem;
}

.base-input__error {
  font-size: 0.75rem;
  color: #ef4444;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.error-slide-enter-active,
.error-slide-leave-active {
  transition: all 0.2s ease;
}

.error-slide-enter-from,
.error-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
