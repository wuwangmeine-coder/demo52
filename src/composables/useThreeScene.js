import { ref, onMounted, onBeforeUnmount } from 'vue'
import SceneManager from '@/utils/three/sceneManager'
import materialLibrary from '@/utils/three/materialLibrary'
import RenderOptimizer from '@/utils/three/renderOptimizer'

export function useThreeScene(containerRef) {
  const sceneManager = new SceneManager()
  const optimizer = new RenderOptimizer()

  const selectedObject = ref(null)
  const editableObjects = ref([])
  const isLoading = ref(false)
  const performanceLevel = ref('high')

  sceneManager.onObjectSelect = (obj) => {
    selectedObject.value = obj
  }

  sceneManager.onObjectDeselect = () => {
    selectedObject.value = null
  }

  const initScene = async () => {
    if (!containerRef.value) return

    isLoading.value = true
    await materialLibrary.initPresetMaterials()
    sceneManager.init(containerRef.value)
    optimizer.initPerformanceMonitoring(
      sceneManager.renderer,
      sceneManager.scene,
      sceneManager.camera
    )
    isLoading.value = false
  }

  const addEditableObject = (mesh, metadata = {}) => {
    sceneManager.addEditableObject(mesh, metadata)
    editableObjects.value = [...sceneManager.editableObjects]
  }

  const removeObject = (mesh) => {
    sceneManager.removeObject(mesh)
    editableObjects.value = [...sceneManager.editableObjects]
  }

  const selectObject = (object) => {
    sceneManager.selectObject(object)
  }

  const deselectObject = () => {
    sceneManager.deselectObject()
  }

  const deleteSelectedObject = () => {
    if (!selectedObject.value) return
    removeObject(selectedObject.value)
  }

  const setTransformMode = (mode) => {
    sceneManager.setTransformMode(mode)
  }

  const setCameraView = (view) => {
    sceneManager.setCameraView(view)
  }

  const setPerformanceLevel = (level) => {
    performanceLevel.value = level
    optimizer.setPerformanceLevel(level)
  }

  const getSceneState = () => {
    return sceneManager.getSceneState()
  }

  const fitCameraToObject = (object) => {
    sceneManager.fitCameraToObject(object)
  }

  onMounted(async () => {
    await initScene()
  })

  onBeforeUnmount(() => {
    optimizer.stop()
    sceneManager.dispose()
    materialLibrary.dispose()
  })

  return {
    selectedObject,
    editableObjects,
    isLoading,
    performanceLevel,
    addEditableObject,
    removeObject,
    selectObject,
    deselectObject,
    deleteSelectedObject,
    setTransformMode,
    setCameraView,
    setPerformanceLevel,
    getSceneState,
    fitCameraToObject,
    sceneManager
  }
}
