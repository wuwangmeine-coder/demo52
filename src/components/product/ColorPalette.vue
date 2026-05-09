<script setup>
import { ref, onMounted, computed } from 'vue'
import materialLibrary from '@/utils/three/materialLibrary'
import api from '@/api'

const props = defineProps({
  modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'change'])

const colorSchemes = ref([])
const selectedSchemeId = ref(props.modelValue)
const serverSchemes = ref([])

onMounted(async () => {
  await materialLibrary.initPresetMaterials()
  colorSchemes.value = materialLibrary.getAllColorSchemes()

  try {
    const response = await api.get('/color-schemes')
    if (response.success && Array.isArray(response.data)) {
      serverSchemes.value = response.data
    }
  } catch (error) {
    console.error('Failed to load color schemes:', error)
  }
})

const allSchemes = computed(() => {
  const local = colorSchemes.value.map(s => ({
    id: s.id,
    name: s.name,
    colors: s.colors,
    type: s.type,
    source: 'local'
  }))

  const remote = serverSchemes.value.map(s => ({
    id: `server_${s.id}`,
    name: s.name,
    colors: [s.primaryColor, s.secondaryColor, s.accentColor].filter(Boolean),
    type: s.schemeType,
    source: 'server'
  }))

  return [...local, ...remote]
})

const selectScheme = (scheme) => {
  selectedSchemeId.value = scheme.id
  emit('update:modelValue', scheme.id)
  emit('change', scheme)
}
</script>

<template>
  <div class="color-palette">
    <h3 class="palette-title">配色方案</h3>
    <div class="scheme-grid">
      <div
        v-for="scheme in allSchemes"
        :key="scheme.id"
        :class="['scheme-card', { active: selectedSchemeId === scheme.id }]"
        @click="selectScheme(scheme)"
      >
        <div class="scheme-colors">
          <div
            v-for="(color, index) in scheme.colors"
            :key="index"
            class="scheme-color-dot"
            :style="{ backgroundColor: color }"
          ></div>
        </div>
        <span class="scheme-name">{{ scheme.name }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.color-palette {
  padding: 16px;
}

.palette-title {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: #131b2e;
}

.scheme-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 12px;
}

.scheme-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px;
  border-radius: 12px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.scheme-card:hover {
  border-color: rgba(168, 123, 255, 0.3);
  background: rgba(168, 123, 255, 0.04);
}

.scheme-card.active {
  border-color: #a87bff;
  background: rgba(168, 123, 255, 0.08);
}

.scheme-colors {
  display: flex;
  gap: 4px;
}

.scheme-color-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid rgba(204, 195, 213, 0.5);
}

.scheme-name {
  font-size: 12px;
  color: #505f76;
  text-align: center;
}
</style>
