<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  model: {
    type: Object,
    default: () => null
  },
  productName: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const viewerContainer = ref(null)
const loading = ref(false)
const errorMessage = ref('')

let scene = null
let camera = null
let renderer = null
let controls = null
let animationFrameId = null
let activeModel = null

const fitCameraToObject = (object) => {
  if (!camera || !controls) {
    return
  }

  const box = new THREE.Box3().setFromObject(object)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const maxDimension = Math.max(size.x, size.y, size.z) || 1
  const fov = camera.fov * (Math.PI / 180)
  const distance = Math.abs((maxDimension / 2) / Math.tan(fov / 2)) * 1.5

  camera.position.set(center.x, center.y + maxDimension * 0.2, center.z + distance)
  camera.near = Math.max(distance / 100, 0.01)
  camera.far = distance * 100
  camera.updateProjectionMatrix()

  // Update controls based on object size
  controls.target.copy(center)
  controls.minDistance = maxDimension * 0.1
  controls.maxDistance = distance * 5
  controls.update()
}

const disposeActiveModel = () => {
  if (!activeModel || !scene) {
    return
  }

  scene.remove(activeModel)
  activeModel.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose()
    }

    const materials = Array.isArray(child.material) ? child.material : [child.material]
    materials.filter(Boolean).forEach((material) => material.dispose())
  })
  activeModel = null
}

const disposeViewer = () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }

  disposeActiveModel()

  if (controls) {
    controls.dispose()
    controls = null
  }

  if (renderer) {
    renderer.dispose()
    if (viewerContainer.value?.contains(renderer.domElement)) {
      viewerContainer.value.removeChild(renderer.domElement)
    }
    renderer = null
  }

  scene = null
  camera = null
}

const renderLoop = () => {
  if (!renderer || !scene || !camera) {
    return
  }

  animationFrameId = requestAnimationFrame(renderLoop)
  controls?.update()
  renderer.render(scene, camera)
}

const handleResize = () => {
  if (!viewerContainer.value || !renderer || !camera) {
    return
  }

  const { clientWidth, clientHeight } = viewerContainer.value
  renderer.setSize(clientWidth, clientHeight)
  camera.aspect = clientWidth / Math.max(clientHeight, 1)
  camera.updateProjectionMatrix()
}

const initViewer = async () => {
  await nextTick()

  if (!viewerContainer.value) {
    return
  }

  disposeViewer()

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf6f3fb)

  const { clientWidth, clientHeight } = viewerContainer.value
  camera = new THREE.PerspectiveCamera(45, clientWidth / Math.max(clientHeight, 1), 0.1, 1000)
  camera.position.set(0, 1, 4)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.setSize(clientWidth, clientHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  viewerContainer.value.appendChild(renderer.domElement)

  const pmremGenerator = new THREE.PMREMGenerator(renderer)
  pmremGenerator.compileEquirectangularShader()
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.minDistance = 0.1
  controls.maxDistance = 50
  controls.autoRotate = true
  controls.autoRotateSpeed = 1.2

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.5)
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8)
  directionalLight.position.set(4, 6, 8)
  const fillLight = new THREE.DirectionalLight(0xffffff, 1.1)
  fillLight.position.set(-6, 3, -4)

  scene.add(ambientLight, directionalLight, fillLight)

  renderLoop()
  handleResize()
}

const loadWithGltfLoader = (url) => {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader()
    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    loader.setDRACOLoader(dracoLoader)

    loader.load(
      url,
      (gltf) => {
        gltf.scene.traverse((child) => {
          if (child.isMesh && child.material) {
            // Ensure material updates and color spaces are handled correctly for textures
            child.material.needsUpdate = true
            if (child.material.map) child.material.map.colorSpace = THREE.SRGBColorSpace
            if (child.material.emissiveMap) child.material.emissiveMap.colorSpace = THREE.SRGBColorSpace
          }
        })
        resolve(gltf.scene)
      },
      undefined,
      reject
    )
  })
}

const loadWithObjLoader = (url) => {
  return new Promise((resolve, reject) => {
    const loader = new OBJLoader()
    loader.load(
      url,
      (object) => resolve(object),
      undefined,
      reject
    )
  })
}

const getLoaderOrder = (model) => {
  const type = String(model?.type || '').toLowerCase()

  if (type === 'obj') {
    return ['obj', 'gltf']
  }

  if (type === 'gltf' || type === 'glb') {
    return ['gltf', 'obj']
  }

  return ['gltf', 'obj']
}

const loadModel = async () => {
  if (!props.show || !props.model?.url || !scene) {
    return
  }

  loading.value = true
  errorMessage.value = ''
  disposeActiveModel()

  const loaderOrder = getLoaderOrder(props.model)
  let loadedObject = null
  let lastError = null

  for (const loaderType of loaderOrder) {
    try {
      loadedObject = loaderType === 'obj'
        ? await loadWithObjLoader(props.model.url)
        : await loadWithGltfLoader(props.model.url)
      break
    } catch (error) {
      lastError = error
    }
  }

  if (!loadedObject) {
    errorMessage.value = 'This 3D model could not be loaded right now.'
    loading.value = false
    console.error('Failed to load 3D model:', lastError)
    return
  }

  activeModel = loadedObject
  scene.add(activeModel)
  fitCameraToObject(activeModel)
  loading.value = false
}

const closeViewer = () => {
  emit('close')
}

const zoomIn = () => {
  if (!camera || !controls) return
  const currentDistance = camera.position.distanceTo(controls.target)
  const newDistance = Math.max(controls.minDistance, currentDistance * 0.8)
  camera.position.sub(controls.target).setLength(newDistance).add(controls.target)
  controls.update()
}

const zoomOut = () => {
  if (!camera || !controls) return
  const currentDistance = camera.position.distanceTo(controls.target)
  const newDistance = Math.min(controls.maxDistance, currentDistance * 1.2)
  camera.position.sub(controls.target).setLength(newDistance).add(controls.target)
  controls.update()
}

watch(
  () => props.show,
  async (isVisible) => {
    if (isVisible) {
      await initViewer()
      await loadModel()
      window.addEventListener('resize', handleResize)
      return
    }

    window.removeEventListener('resize', handleResize)
    loading.value = false
    errorMessage.value = ''
    disposeViewer()
  }
)

watch(
  () => props.model?.url,
  async () => {
    if (!props.show) {
      return
    }

    await loadModel()
  }
)

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  disposeViewer()
})
</script>

<template>
  <teleport to="body">
    <transition name="viewer-fade">
      <div v-if="show" class="viewer-overlay" @click.self="closeViewer">
        <div class="viewer-dialog">
          <div class="viewer-header">
            <div>
              <p class="viewer-kicker">3D Preview</p>
              <h3>{{ model?.name || `${productName} Model` }}</h3>
            </div>

            <button type="button" class="viewer-close" @click="closeViewer" aria-label="Close 3D preview">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="viewer-stage">
            <div ref="viewerContainer" class="viewer-canvas"></div>
            
            <div v-if="!loading && !errorMessage" class="viewer-controls">
              <button type="button" class="zoom-btn" @click="zoomIn" title="Zoom In" aria-label="Zoom in">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  <line x1="11" y1="8" x2="11" y2="14" />
                  <line x1="8" y1="11" x2="14" y2="11" />
                </svg>
              </button>
              <button type="button" class="zoom-btn" @click="zoomOut" title="Zoom Out" aria-label="Zoom out">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  <line x1="8" y1="11" x2="14" y2="11" />
                </svg>
              </button>
            </div>

            <div v-if="loading" class="viewer-state">Loading 3D model...</div>
            <div v-else-if="errorMessage" class="viewer-state error">{{ errorMessage }}</div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.viewer-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(19, 27, 46, 0.68);
  backdrop-filter: blur(8px);
}

.viewer-dialog {
  width: min(100%, 1080px);
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

.viewer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(204, 195, 213, 0.35);
}

.viewer-kicker {
  margin: 0 0 6px;
  color: #7042c4;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.viewer-header h3 {
  margin: 0;
  color: #131b2e;
  font-size: 24px;
  font-weight: 600;
}

.viewer-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 999px;
  background: rgba(168, 123, 255, 0.12);
  color: #7042c4;
  cursor: pointer;
}

.viewer-close svg {
  width: 18px;
  height: 18px;
}

.viewer-stage {
  position: relative;
  height: min(72vh, 720px);
}

.viewer-canvas {
  width: 100%;
  height: 100%;
  cursor: grab;
}

.viewer-canvas:active {
  cursor: grabbing;
}

.viewer-state {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: #505f76;
  font-size: 16px;
  text-align: center;
  pointer-events: none;
}

.viewer-state.error {
  color: #c0392b;
}

.viewer-controls {
  position: absolute;
  right: 24px;
  bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 10;
}

.zoom-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(204, 195, 213, 0.5);
  background: rgba(255, 255, 255, 0.9);
  color: #131b2e;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
  backdrop-filter: blur(4px);
}

.zoom-btn:hover {
  background: #ffffff;
  color: #a87bff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.zoom-btn svg {
  width: 20px;
  height: 20px;
}

.viewer-fade-enter-active,
.viewer-fade-leave-active {
  transition: opacity 0.2s ease;
}

.viewer-fade-enter-from,
.viewer-fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .viewer-overlay {
    padding: 16px;
  }

  .viewer-header {
    padding: 16px 18px;
  }

  .viewer-header h3 {
    font-size: 20px;
  }

  .viewer-stage {
    height: 62vh;
  }
}
</style>
