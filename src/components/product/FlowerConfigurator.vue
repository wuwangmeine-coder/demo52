<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from 'vuex'
import materialLibrary from '@/utils/three/materialLibrary'
import priceCalculator from '@/utils/pricing/priceCalculator'

const props = defineProps({
  modelValue: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['update:modelValue', 'change'])

const store = useStore()

const selectedFlowerType = ref(props.modelValue.flowerType || '')
const selectedFlowers = ref(props.modelValue.flowers || [])
const quantity = ref(props.modelValue.quantity || 12)
const bouquetSize = ref(props.modelValue.bouquetSize || 'M')

const flowerTypes = [
  { id: 'rose_red', name: '红玫瑰', colorHex: '#E74C3C', basePrice: 15, image: '/photos/flowers/rose.png' },
  { id: 'rose_white', name: '白玫瑰', colorHex: '#FFFFFF', basePrice: 18 },
  { id: 'rose_pink', name: '粉玫瑰', colorHex: '#FFB6C1', basePrice: 16 },
  { id: 'tulip', name: '郁金香', colorHex: '#FF6347', basePrice: 12, image: '/photos/flowers/tulips.png' },
  { id: 'sunflower', name: '向日葵', colorHex: '#FFD700', basePrice: 10, image: '/photos/flowers/sunflowers.png' },
  { id: 'lavender', name: '薰衣草', colorHex: '#9B59B6', basePrice: 14 },
  { id: 'lily', name: '百合', colorHex: '#FAFAFA', basePrice: 20 },
  { id: 'carnation', name: '康乃馨', colorHex: '#FF69B4', basePrice: 8 },
  { id: 'hydrangea', name: '绣球花', colorHex: '#6C5CE7', basePrice: 25 },
  { id: 'gypsophila', name: '满天星', colorHex: '#F0F0F0', basePrice: 6 }
]

const sizeOptions = [
  { value: 'S', label: '小束', maxFlowers: 6 },
  { value: 'M', label: '中束', maxFlowers: 12 },
  { value: 'L', label: '大束', maxFlowers: 24 },
  { value: 'XL', label: '超大束', maxFlowers: 36 }
]

const maxFlowersForSize = computed(() => {
  const sizeOption = sizeOptions.find(s => s.value === bouquetSize.value)
  return sizeOption?.maxFlowers || 12
})

const addFlower = (type) => {
  if (selectedFlowers.value.length >= maxFlowersForSize.value) return

  const flower = {
    id: `flower_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: type.id,
    name: type.name,
    colorHex: type.colorHex,
    quantity: 1,
    materialId: type.id,
    position: { x: (Math.random() - 0.5) * 0.5, y: Math.random() * 0.5, z: (Math.random() - 0.5) * 0.5 },
    rotation: { x: 0, y: Math.random() * 360, z: 0 },
    scale: 1.0
  }

  selectedFlowers.value.push(flower)
  selectedFlowerType.value = type.id
  emitChange()
}

const removeFlower = (flowerId) => {
  selectedFlowers.value = selectedFlowers.value.filter(f => f.id !== flowerId)
  emitChange()
}

const updateQuantity = (delta) => {
  const newQty = quantity.value + delta
  if (newQty >= 1 && newQty <= 99) {
    quantity.value = newQty
    emitChange()
  }
}

const updateBouquetSize = (size) => {
  bouquetSize.value = size
  if (selectedFlowers.value.length > maxFlowersForSize.value) {
    selectedFlowers.value = selectedFlowers.value.slice(0, maxFlowersForSize.value)
  }
  emitChange()
}

const emitChange = () => {
  const config = {
    flowerType: selectedFlowerType.value,
    flowers: [...selectedFlowers.value],
    quantity: quantity.value,
    bouquetSize: bouquetSize.value
  }
  emit('update:modelValue', config)
  emit('change', config)
}

watch(() => props.modelValue, (val) => {
  if (val) {
    selectedFlowerType.value = val.flowerType || ''
    selectedFlowers.value = val.flowers || []
    quantity.value = val.quantity || 12
    bouquetSize.value = val.bouquetSize || 'M'
  }
}, { deep: true })
</script>

<template>
  <div class="flower-configurator">
    <h3 class="config-title">花卉配置</h3>

    <div class="section">
      <h4 class="section-label">花束尺寸</h4>
      <div class="size-options">
        <button
          v-for="size in sizeOptions"
          :key="size.value"
          :class="['size-btn', { active: bouquetSize === size.value }]"
          @click="updateBouquetSize(size.value)"
        >
          <span class="size-value">{{ size.value }}</span>
          <span class="size-label">{{ size.label }}</span>
          <span class="size-max">最多{{ size.maxFlowers }}朵</span>
        </button>
      </div>
    </div>

    <div class="section">
      <h4 class="section-label">添加花卉 <span class="flower-count">{{ selectedFlowers.length }}/{{ maxFlowersForSize }}</span></h4>
      <div class="flower-type-grid">
        <div
          v-for="type in flowerTypes"
          :key="type.id"
          :class="['flower-type-card', { selected: selectedFlowerType === type.id }]"
          @click="addFlower(type)"
        >
          <div class="flower-preview" :style="{ backgroundColor: type.colorHex }">
            <img v-if="type.image" :src="type.image" :alt="type.name" class="flower-img" />
          </div>
          <span class="flower-name">{{ type.name }}</span>
          <span class="flower-price">¥{{ type.basePrice }}/朵</span>
        </div>
      </div>
    </div>

    <div v-if="selectedFlowers.length > 0" class="section">
      <h4 class="section-label">已选花卉</h4>
      <div class="selected-flowers">
        <div v-for="flower in selectedFlowers" :key="flower.id" class="selected-flower-item">
          <div class="flower-dot" :style="{ backgroundColor: flower.colorHex }"></div>
          <span class="flower-item-name">{{ flower.name }}</span>
          <button class="remove-btn" @click="removeFlower(flower.id)">✕</button>
        </div>
      </div>
    </div>

    <div class="section">
      <h4 class="section-label">数量</h4>
      <div class="quantity-control">
        <button class="qty-btn" @click="updateQuantity(-1)" :disabled="quantity <= 1">-</button>
        <input type="number" v-model.number="quantity" class="qty-input" min="1" max="99" @change="emitChange" />
        <button class="qty-btn" @click="updateQuantity(1)" :disabled="quantity >= 99">+</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flower-configurator {
  padding: 16px;
}

.config-title {
  margin: 0 0 20px;
  font-size: 16px;
  font-weight: 600;
  color: #131b2e;
}

.section {
  margin-bottom: 24px;
}

.section-label {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 600;
  color: #131b2e;
  display: flex;
  align-items: center;
  gap: 8px;
}

.flower-count {
  font-size: 12px;
  font-weight: 500;
  color: #a87bff;
  background: rgba(168, 123, 255, 0.1);
  padding: 2px 8px;
  border-radius: 999px;
}

.size-options {
  display: flex;
  gap: 10px;
}

.size-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border: 2px solid #e8ecf4;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.size-btn:hover {
  border-color: rgba(168, 123, 255, 0.4);
}

.size-btn.active {
  border-color: #a87bff;
  background: rgba(168, 123, 255, 0.06);
}

.size-value {
  font-size: 20px;
  font-weight: 700;
  color: #131b2e;
}

.size-label {
  font-size: 12px;
  color: #505f76;
}

.size-max {
  font-size: 11px;
  color: #a87bff;
}

.flower-type-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 10px;
}

.flower-type-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 6px;
  border-radius: 12px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.flower-type-card:hover {
  border-color: rgba(168, 123, 255, 0.3);
  background: rgba(168, 123, 255, 0.04);
}

.flower-type-card.selected {
  border-color: #a87bff;
  background: rgba(168, 123, 255, 0.08);
}

.flower-preview {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid rgba(204, 195, 213, 0.5);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.flower-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.flower-name {
  font-size: 12px;
  color: #131b2e;
  font-weight: 500;
}

.flower-price {
  font-size: 11px;
  color: #a87bff;
}

.selected-flowers {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.selected-flower-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(168, 123, 255, 0.08);
  border: 1px solid rgba(168, 123, 255, 0.2);
}

.flower-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(204, 195, 213, 0.5);
}

.flower-item-name {
  font-size: 13px;
  color: #131b2e;
}

.remove-btn {
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 50%;
  background: rgba(168, 123, 255, 0.15);
  color: #7042c4;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.remove-btn:hover {
  background: rgba(168, 123, 255, 0.3);
}

.quantity-control {
  display: inline-flex;
  align-items: center;
  border: 1px solid #ccc3d5;
  border-radius: 8px;
  overflow: hidden;
}

.qty-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  font-size: 20px;
  color: #131b2e;
  cursor: pointer;
}

.qty-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qty-input {
  width: 60px;
  border: none;
  text-align: center;
  font-size: 16px;
  color: #131b2e;
  -moz-appearance: textfield;
}

.qty-input::-webkit-outer-spin-button,
.qty-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
}
</style>
