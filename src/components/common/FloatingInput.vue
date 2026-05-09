<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'text',
    validator: (value) => ['text', 'email', 'password'].includes(value)
  },
  name: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  rules: {
    type: Array,
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  },
  autocomplete: {
    type: String,
    default: 'off'
  }
})

const emit = defineEmits(['update:modelValue'])

const isFocused = ref(false)
const inputValue = ref(props.modelValue)
const errorMessage = ref('')
const showSuggestions = ref(false)
const selectedIndex = ref(-1)
const inputRef = ref(null)
const isAutofilled = ref(false)

const emailSuffixes = [
  '@gmail.com',
  '@outlook.com',
  '@hotmail.com',
  '@yahoo.com',
  '@icloud.com',
  '@qq.com',
  '@163.com',
  '@126.com',
  '@foxmail.com',
  '@aliyun.com',
  '@sina.com',
  '@sohu.com',
  '@yeah.net',
  '@live.com',
  '@msn.com'
]

const hasValue = computed(() => inputValue.value.length > 0 || isAutofilled.value)
const isFloating = computed(() => isFocused.value || hasValue.value)
const hasError = computed(() => errorMessage.value !== '')

const filteredSuffixes = computed(() => {
  if (props.type !== 'email' || !showSuggestions.value) return []
  
  const value = inputValue.value
  const atIndex = value.lastIndexOf('@')
  
  if (atIndex === -1) return []
  
  const inputSuffix = value.substring(atIndex).toLowerCase()
  if (inputSuffix === '@') {
    return emailSuffixes.map(suffix => ({
      suffix,
      full: value.substring(0, atIndex) + suffix
    }))
  }
  
  return emailSuffixes
    .filter(suffix => suffix.toLowerCase().startsWith(inputSuffix))
    .map(suffix => ({
      suffix,
      full: value.substring(0, atIndex) + suffix
    }))
})

const showDropdown = computed(() => filteredSuffixes.value.length > 0)

watch(() => props.modelValue, (newVal) => {
  inputValue.value = newVal
})

watch(inputValue, (newVal) => {
  emit('update:modelValue', newVal)
  validateInput(newVal)
  
  if (props.type === 'email' && newVal.includes('@')) {
    showSuggestions.value = true
    selectedIndex.value = -1
  } else {
    showSuggestions.value = false
  }
})

const handleFocus = () => {
  isFocused.value = true
  if (props.type === 'email' && inputValue.value.includes('@')) {
    showSuggestions.value = true
  }
}

const handleBlur = () => {
  isFocused.value = false
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const validateInput = (value) => {
  if (!props.rules || props.rules.length === 0) {
    errorMessage.value = ''
    return
  }

  for (const rule of props.rules) {
    if (!rule.validator(value)) {
      errorMessage.value = rule.message
      return
    }
  }
  errorMessage.value = ''
}

const selectSuffix = (item) => {
  inputValue.value = item.full
  showSuggestions.value = false
  selectedIndex.value = -1
  inputRef.value?.focus()
}

const handleKeydown = (e) => {
  if (!showDropdown.value) return
  
  const items = filteredSuffixes.value
  
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    selectedIndex.value = Math.min(selectedIndex.value + 1, items.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
  } else if (e.key === 'Enter' && selectedIndex.value >= 0) {
    e.preventDefault()
    selectSuffix(items[selectedIndex.value])
  } else if (e.key === 'Escape') {
    showSuggestions.value = false
    selectedIndex.value = -1
  }
}

const handleClickOutside = (e) => {
  if (inputRef.value && !inputRef.value.contains(e.target)) {
    showSuggestions.value = false
  }
}

const handleAnimationStart = (e) => {
  if (e.animationName === 'onAutoFillStart') {
    isAutofilled.value = true
  }
}

const checkAutofill = () => {
  if (inputRef.value) {
    const isAuto = inputRef.value.matches(':-webkit-autofill')
    if (isAuto) {
      isAutofilled.value = true
    }
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  checkAutofill()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="floating-input-group" :class="{ 'has-error': hasError, 'is-disabled': disabled }">
    <input
      ref="inputRef"
      :type="type"
      :name="name"
      :value="inputValue"
      :disabled="disabled"
      class="floating-input"
      :class="{ 'has-value': hasValue, 'has-error': hasError, 'is-autofilled': isAutofilled }"
      @focus="handleFocus"
      @blur="handleBlur"
      @input="inputValue = $event.target.value"
      @keydown="handleKeydown"
      @animationstart="handleAnimationStart"
      :autocomplete="autocomplete"
      autocapitalize="off"
      spellcheck="false"
    />
    <label class="floating-label" :class="{ 'is-floating': isFloating, 'has-error': hasError }">
      {{ label }}
    </label>
    
    <transition name="dropdown">
      <div v-if="showDropdown" class="email-suggestions">
        <div
          v-for="(item, index) in filteredSuffixes"
          :key="item.suffix"
          class="suggestion-item"
          :class="{ 'is-selected': index === selectedIndex }"
          @mousedown="selectSuffix(item)"
        >
          <span class="suggestion-text">{{ item.full }}</span>
        </div>
      </div>
    </transition>
    
    <transition name="error-fade">
      <span v-if="hasError" class="error-message">{{ errorMessage }}</span>
    </transition>
  </div>
</template>

<style scoped>
@keyframes onAutoFillStart {
  from { /**/ }
  to { /**/ }
}

@keyframes onAutoFillCancel {
  from { /**/ }
  to { /**/ }
}

.floating-input-group {
  position: relative;
  margin-bottom: 1.5rem;
}

.floating-input {
  width: 100%;
  border: 1.5px solid #9e9e9e;
  border-radius: 0.5rem;
  background-color: #ffffff;
  padding: 1rem;
  font-size: 1rem;
  color: #000000;
  transition: border-color 150ms cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  animation-name: onAutoFillCancel;
  animation-duration: 0.1s;
}

.floating-input:-webkit-autofill,
.floating-input:-webkit-autofill:hover,
.floating-input:-webkit-autofill:focus,
.floating-input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 30px #ffffff inset !important;
  -webkit-text-fill-color: #000000 !important;
  animation-name: onAutoFillStart;
  animation-duration: 0.1s;
  transition: background-color 5000s ease-in-out 0s;
}

.floating-input:focus {
  border-color: #A87BFF;
}

.floating-input.has-error {
  border-color: #ef4444;
}

.floating-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.7;
}

.floating-label {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #6b7280;
  pointer-events: none;
  transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1);
  background-color: transparent;
  padding: 0 0.25rem;
  font-size: 1rem;
}

.floating-label.is-floating {
  top: 0;
  transform: translateY(-50%);
  font-size: 0.75rem;
  background-color: #ffffff;
  color: #A87BFF;
}

.floating-label.has-error {
  color: #ef4444;
}

.error-message {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: #ef4444;
}

.email-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 200px;
  overflow-y: auto;
  z-index: 50;
  margin-top: 0.25rem;
}

.suggestion-item {
  padding: 0.625rem 1rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.suggestion-item:hover,
.suggestion-item.is-selected {
  background-color: #faf5ff;
}

.suggestion-item.is-selected {
  background-color: #f3e8ff;
}

.suggestion-text {
  font-size: 0.875rem;
  color: #374151;
}

.suggestion-item:hover .suggestion-text,
.suggestion-item.is-selected .suggestion-text {
  color: #A87BFF;
}

.error-fade-enter-active,
.error-fade-leave-active {
  transition: opacity 150ms ease;
}

.error-fade-enter-from,
.error-fade-leave-to {
  opacity: 0;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.is-disabled .floating-label {
  color: #9ca3af;
}
</style>
