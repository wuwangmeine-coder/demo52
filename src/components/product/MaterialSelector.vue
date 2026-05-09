<script setup>
import { ref, onMounted, watch } from 'vue'
import materialLibrary from '@/utils/three/materialLibrary'

const props = defineProps({
  category: { type: String, default: 'flower' },
  title: { type: String, default: '选择材质' },
  allowCustomColor: { type: Boolean, default: true },
  modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'change'])

const materials = ref([])
const selectedId = ref(props.modelValue)
const customColor = ref('#FF0000')

onMounted(async () => {
  await materialLibrary.initPresetMaterials()
  materials.value = materialLibrary.getByCategory(props.category)
})

watch(() => props.modelValue, (val) => {
  selectedId.value = val
})

const selectMaterial = (material) => {
  selectedId.value = material.id
  emit('update:modelValue', material.id)
  emit('change', material)
}

const applyCustomColor = () => {
  if (selectedId.value) {
    materialLibrary.updateMaterialColor(selectedId.value, customColor.value)
    emit('change', { id: selectedId.value, color: customColor.value, isCustomColor: true })
  }
}
</script>

<template>
  <div class="material-selector">
    <h3 class="selector-title">{{ title }}</h3>
    <div class="material-grid">
      <div
        v-for="material in materials"
        :key="material.id"
        :class="['material-item', { active: selectedId === material.id }]"
        @click="selectMaterial(material)"
      >
        <div
          class="material-preview"
          :style="{ backgroundColor: material.colorHex }"
        ></div>
        <span class="material-name">{{ material.name }}</span>
      </div>
    </div>

    <div v-if="allowCustomColor" class="custom-color-section">
      <label class="color-label">自定义颜色</label>
      <div class="color-picker-row">
        <input
          type="color"
          v-model="customColor"
          @change="applyCustomColor"
          class="color-input"
        />
        <span class="color-value">{{ customColor }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.material-selector {
  padding: 16px;
}

.selector-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: #131b2e;
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
  gap: 12px;
}

.material-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  border-radius: 12px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.material-item:hover {
  border-color: rgba(168, 123, 255, 0.3);
  background: rgba(168, 123, 255, 0.04);
}

.material-item.active {
  border-color: #a87bff;
  background: rgba(168, 123, 255, 0.08);
}

.material-preview {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid rgba(204, 195, 213, 0.5);
  transition: transform 0.2s ease;
}

.material-item:hover .material-preview {
  transform: scale(1.1);
}

.material-name {
  font-size: 12px;
  color: #505f76;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 72px;
}

.custom-color-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
}

.color-label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  color: #505f76;
  font-weight: 500;
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-input {
  width: 40px;
  height: 40px;
  padding: 0;
  border: 2px solid rgba(204, 195, 213, 0.5);
  border-radius: 8px;
  cursor: pointer;
  background: none;
}

.color-value {
  font-size: 13px;
  color: #505f76;
  font-family: monospace;
}
</style>
