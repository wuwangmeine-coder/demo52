<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { useThreeScene } from '@/composables/useThreeScene'
import MaterialSelector from './MaterialSelector.vue'
import { createFlowerMesh } from '@/utils/three/interactionController'
import materialLibrary from '@/utils/three/materialLibrary'

const props = defineProps({
  baseModel: { type: Object, default: () => null }
})

const emit = defineEmits(['configuration-change'])

const canvasContainer = ref(null)
const currentTool = ref('translate')
const currentView = ref('perspective')

const {
  selectedObject,
  editableObjects,
  isLoading,
  addEditableObject,
  deleteSelectedObject,
  setTransformMode,
  setCameraView,
  getSceneState,
  fitCameraToObject
} = useThreeScene(canvasContainer)

const tools = [
  { mode: 'translate', label: '移动', icon: '⊕' },
  { mode: 'rotate', label: '旋转', icon: '↻' },
  { mode: 'scale', label: '缩放', icon: '⤢' }
]

const viewModes = [
  { mode: 'perspective', label: '透视' },
  { mode: 'front', label: '前视' },
  { mode: 'side', label: '侧视' },
  { mode: 'top', label: '俯视' }
]

const objectPosition = reactive({ x: 0, y: 0, z: 0 })
const objectScale = ref(1)
const selectedMaterialId = ref('')

const flowerItems = [
  { id: 'rose_red', name: '红玫瑰', colorHex: '#E74C3C' },
  { id: 'rose_white', name: '白玫瑰', colorHex: '#FFFFFF' },
  { id: 'rose_pink', name: '粉玫瑰', colorHex: '#FFB6C1' },
  { id: 'tulip', name: '郁金香', colorHex: '#FF6347' },
  { id: 'sunflower', name: '向日葵', colorHex: '#FFD700' },
  { id: 'lavender', name: '薰衣草', colorHex: '#9B59B6' }
]

watch(selectedObject, (obj) => {
  if (obj) {
    objectPosition.x = parseFloat(obj.position.x.toFixed(2))
    objectPosition.y = parseFloat(obj.position.y.toFixed(2))
    objectPosition.z = parseFloat(obj.position.z.toFixed(2))
    objectScale.value = parseFloat(obj.scale.x.toFixed(2))
  }
}, { deep: true })

const setTool = (mode) => {
  currentTool.value = mode
  setTransformMode(mode)
}

const setView = (mode) => {
  currentView.value = mode
  setCameraView(mode)
}

const updatePosition = () => {
  if (selectedObject.value) {
    selectedObject.value.position.set(objectPosition.x, objectPosition.y, objectPosition.z)
    emitConfigurationChange()
  }
}

const updateScale = () => {
  if (selectedObject.value) {
    selectedObject.value.scale.setScalar(objectScale.value)
    emitConfigurationChange()
  }
}

const updateMaterial = (materialInfo) => {
  if (selectedObject.value && materialInfo?.material) {
    selectedObject.value.material = materialInfo.material.clone()
    emitConfigurationChange()
  }
}

const deleteSelected = () => {
  deleteSelectedObject()
  emitConfigurationChange()
}

const addFlowerToScene = (item) => {
  const mesh = createFlowerMesh(item.id, materialLibrary)
  const angle = Math.random() * Math.PI * 2
  const radius = Math.random() * 0.5
  mesh.position.set(
    Math.cos(angle) * radius,
    Math.random() * 0.3,
    Math.sin(angle) * radius
  )
  addEditableObject(mesh, { type: 'flower', flowerType: item.id, ...item })
  emitConfigurationChange()
}

const emitConfigurationChange = () => {
  const configuration = getSceneState()
  emit('configuration-change', configuration)
}

onMounted(async () => {
  await materialLibrary.initPresetMaterials()
})
</script>

<template>
  <div class="customization-editor">
    <div class="editor-toolbar">
      <div class="toolbar-group">
        <button
          v-for="tool in tools"
          :key="tool.mode"
          :class="['tool-btn', { active: currentTool === tool.mode }]"
          @click="setTool(tool.mode)"
          :title="tool.label"
        >
          {{ tool.icon }}
        </button>
      </div>

      <div class="toolbar-group">
        <button class="tool-btn" @click="$store.commit('customization/UNDO')" title="撤销">↶</button>
        <button class="tool-btn" @click="$store.commit('customization/REDO')" title="重做">↷</button>
      </div>

      <div class="toolbar-group">
        <button
          v-for="view in viewModes"
          :key="view.mode"
          :class="['tool-btn', { active: currentView === view.mode }]"
          @click="setView(view.mode)"
          :title="view.label"
        >
          {{ view.label }}
        </button>
      </div>
    </div>

    <div class="editor-main">
      <div ref="canvasContainer" class="canvas-container">
        <div v-if="isLoading" class="canvas-loading">加载3D场景...</div>
      </div>

      <div class="properties-panel">
        <div v-if="selectedObject" class="panel-section">
          <h4>对象属性</h4>

          <div class="property-row">
            <label>位置 X:</label>
            <input type="number" step="0.1" v-model.number="objectPosition.x" @change="updatePosition" />
          </div>
          <div class="property-row">
            <label>位置 Y:</label>
            <input type="number" step="0.1" v-model.number="objectPosition.y" @change="updatePosition" />
          </div>
          <div class="property-row">
            <label>位置 Z:</label>
            <input type="number" step="0.1" v-model.number="objectPosition.z" @change="updatePosition" />
          </div>

          <div class="property-row">
            <label>缩放:</label>
            <input type="range" min="0.1" max="3" step="0.1" v-model.number="objectScale" @change="updateScale" />
            <span class="scale-value">{{ objectScale.toFixed(1) }}</span>
          </div>

          <MaterialSelector
            v-if="selectedObject?.userData?.metadata?.category"
            :category="selectedObject.userData.metadata.category"
            v-model="selectedMaterialId"
            @change="updateMaterial"
          />

          <button class="delete-btn" @click="deleteSelected">删除对象</button>
        </div>

        <div v-else class="panel-placeholder">
          <p>选择一个对象以编辑属性</p>
        </div>
      </div>
    </div>

    <div class="element-library">
      <h4>花卉元素库</h4>
      <div class="library-items">
        <div
          v-for="item in flowerItems"
          :key="item.id"
          class="library-item"
          @click="addFlowerToScene(item)"
        >
          <div class="item-dot" :style="{ backgroundColor: item.colorHex }"></div>
          <span>{{ item.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.customization-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: white;
  border: 1px solid rgba(204, 195, 213, 0.3);
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
  background: #fafafe;
}

.toolbar-group {
  display: flex;
  gap: 4px;
}

.tool-btn {
  padding: 8px 12px;
  border: 1px solid #e8ecf4;
  border-radius: 8px;
  background: white;
  color: #505f76;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tool-btn:hover {
  border-color: rgba(168, 123, 255, 0.4);
  color: #7042c4;
}

.tool-btn.active {
  background: #a87bff;
  border-color: #a87bff;
  color: white;
}

.editor-main {
  display: flex;
  flex: 1;
  min-height: 0;
}

.canvas-container {
  flex: 1;
  position: relative;
  cursor: grab;
  min-height: 400px;
}

.canvas-container:active {
  cursor: grabbing;
}

.canvas-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #505f76;
  font-size: 16px;
  background: rgba(246, 243, 251, 0.8);
}

.properties-panel {
  width: 280px;
  border-left: 1px solid rgba(204, 195, 213, 0.3);
  padding: 16px;
  overflow-y: auto;
  background: #fafafe;
}

.panel-section h4 {
  margin: 0 0 16px;
  font-size: 14px;
  font-weight: 600;
  color: #131b2e;
}

.property-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.property-row label {
  font-size: 13px;
  color: #505f76;
  min-width: 48px;
}

.property-row input[type="number"] {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #e8ecf4;
  border-radius: 6px;
  font-size: 13px;
  color: #131b2e;
  width: 80px;
}

.property-row input[type="range"] {
  flex: 1;
}

.scale-value {
  font-size: 12px;
  color: #a87bff;
  min-width: 28px;
}

.delete-btn {
  width: 100%;
  margin-top: 16px;
  padding: 10px;
  border: 1px solid rgba(231, 76, 60, 0.3);
  border-radius: 8px;
  background: rgba(231, 76, 60, 0.04);
  color: #e74c3c;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-btn:hover {
  background: rgba(231, 76, 60, 0.1);
  border-color: #e74c3c;
}

.panel-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  font-size: 14px;
  text-align: center;
}

.element-library {
  padding: 12px 16px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
  background: #fafafe;
}

.element-library h4 {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: #131b2e;
}

.library-items {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.library-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #e8ecf4;
  background: white;
  cursor: pointer;
  font-size: 12px;
  color: #505f76;
  transition: all 0.2s ease;
}

.library-item:hover {
  border-color: rgba(168, 123, 255, 0.4);
  color: #7042c4;
  background: rgba(168, 123, 255, 0.04);
}

.item-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(204, 195, 213, 0.5);
}

@media (max-width: 768px) {
  .editor-main {
    flex-direction: column;
  }

  .canvas-container {
    height: 50vh;
    min-height: 300px;
  }

  .properties-panel {
    width: 100%;
    max-height: 30vh;
  }
}
</style>
