<script setup>
import { ref, onMounted, watch } from 'vue'
import api from '@/api'

const props = defineProps({
  modelValue: { type: Object, default: () => null }
})

const emit = defineEmits(['update:modelValue', 'change'])

const packagingStyles = ref([])
const selectedStyleId = ref(props.modelValue?.styleId || null)
const selectedColor = ref(props.modelValue?.colorId || '')
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const response = await api.get('/packaging-styles')
    if (response.success && Array.isArray(response.data)) {
      packagingStyles.value = response.data
    }
  } catch (error) {
    console.error('Failed to load packaging styles:', error)
    packagingStyles.value = [
      { id: 1, name: '经典花束包装', basePrice: 15, thumbnailUrl: '', availableColors: '["#FFFFFF","#F5F5DC","#C4A882","#FFB6C1"]', description: '简约优雅的花束纸包装' },
      { id: 2, name: '礼盒装', basePrice: 28, thumbnailUrl: '', availableColors: '["#FFFFFF","#E74C3C","#2C3E50","#F39C12"]', description: '精致方形礼盒包装' },
      { id: 3, name: '手提花篮', basePrice: 35, thumbnailUrl: '', availableColors: '["#C4A882","#8B4513","#FFFFFF"]', description: '编织手提花篮包装' }
    ]
  } finally {
    loading.value = false
  }
})

watch(() => props.modelValue, (val) => {
  if (val) {
    selectedStyleId.value = val.styleId
    selectedColor.value = val.colorId || ''
  }
})

const parseColors = (colorsStr) => {
  if (!colorsStr) return []
  try {
    return JSON.parse(colorsStr)
  } catch {
    return []
  }
}

const selectStyle = (style) => {
  selectedStyleId.value = style.id
  const colors = parseColors(style.availableColors)
  if (colors.length > 0 && !selectedColor.value) {
    selectedColor.value = colors[0]
  }
  emitChange()
}

const selectColor = (color) => {
  selectedColor.value = color
  emitChange()
}

const emitChange = () => {
  const packaging = {
    styleId: selectedStyleId.value,
    colorId: selectedColor.value
  }
  emit('update:modelValue', packaging)
  emit('change', packaging)
}
</script>

<template>
  <div class="package-style-selector">
    <h3 class="selector-title">包装样式</h3>

    <div v-if="loading" class="loading-state">加载中...</div>

    <div v-else class="style-grid">
      <div
        v-for="style in packagingStyles"
        :key="style.id"
        :class="['style-card', { active: selectedStyleId === style.id }]"
        @click="selectStyle(style)"
      >
        <div class="style-preview">
          <div class="style-icon">🎁</div>
        </div>
        <div class="style-info">
          <span class="style-name">{{ style.name }}</span>
          <span class="style-price">¥{{ style.basePrice }}</span>
          <span v-if="style.description" class="style-desc">{{ style.description }}</span>
        </div>

        <div v-if="selectedStyleId === style.id && parseColors(style.availableColors).length > 0" class="color-options">
          <div
            v-for="color in parseColors(style.availableColors)"
            :key="color"
            :class="['color-swatch', { active: selectedColor === color, light: color === '#FFFFFF' || color === '#FAFAFA' }]"
            :style="{ backgroundColor: color }"
            @click.stop="selectColor(color)"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.package-style-selector {
  padding: 16px;
}

.selector-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: #131b2e;
}

.loading-state {
  text-align: center;
  padding: 32px;
  color: #505f76;
}

.style-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.style-card {
  display: flex;
  gap: 16px;
  padding: 16px;
  border-radius: 16px;
  border: 2px solid #e8ecf4;
  cursor: pointer;
  transition: all 0.2s ease;
}

.style-card:hover {
  border-color: rgba(168, 123, 255, 0.4);
  box-shadow: 0 4px 16px rgba(168, 123, 255, 0.1);
}

.style-card.active {
  border-color: #a87bff;
  background: rgba(168, 123, 255, 0.04);
}

.style-preview {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f0ebff 0%, #ffffff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.style-icon {
  font-size: 28px;
}

.style-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.style-name {
  font-size: 15px;
  font-weight: 600;
  color: #131b2e;
}

.style-price {
  font-size: 16px;
  font-weight: 700;
  color: #a87bff;
}

.style-desc {
  font-size: 12px;
  color: #505f76;
}

.color-options {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
}

.color-swatch {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid rgba(204, 195, 213, 0.5);
  cursor: pointer;
  transition: transform 0.2s ease;
}

.color-swatch.light {
  box-shadow: inset 0 0 0 1px rgba(204, 195, 213, 0.9);
}

.color-swatch.active {
  border-color: #a87bff;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.14);
}

.color-swatch:hover {
  transform: scale(1.15);
}
</style>
