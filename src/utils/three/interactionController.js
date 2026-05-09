import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'

class InteractionController {
  constructor() {
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    this.hoveredObject = null
    this.onHover = null
    this.onUnhover = null
    this.container = null
    this.enabled = true
  }

  init(container, camera) {
    this.container = container
    this.camera = camera

    container.addEventListener('mousemove', this._onMouseMove.bind(this))
    container.addEventListener('touchstart', this._onTouchStart.bind(this))
  }

  _onMouseMove(event) {
    if (!this.enabled || !this.container || !this.camera) return

    const rect = this.container.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  _onTouchStart(event) {
    if (!this.enabled || !this.container || !this.camera) return

    const touch = event.touches[0]
    const rect = this.container.getBoundingClientRect()
    this.mouse.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1
  }

  getIntersectedObjects(objects) {
    if (!this.camera) return []
    this.raycaster.setFromCamera(this.mouse, this.camera)
    return this.raycaster.intersectObjects(objects, true)
  }

  highlightObject(mesh) {
    if (!mesh || !mesh.material) return
    mesh.userData.originalEmissive = mesh.material.emissive?.clone()
    if (mesh.material.emissive) {
      mesh.material.emissive.set(0x444444)
      mesh.material.needsUpdate = true
    }
  }

  unhighlightObject(mesh) {
    if (!mesh || !mesh.material) return
    if (mesh.userData.originalEmissive && mesh.material.emissive) {
      mesh.material.emissive.copy(mesh.userData.originalEmissive)
      mesh.material.needsUpdate = true
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled
  }

  dispose() {
    if (this.container) {
      this.container.removeEventListener('mousemove', this._onMouseMove.bind(this))
    }
    this.container = null
    this.camera = null
  }
}

export function createFlowerMesh(flowerType, materialLibrary) {
  const material = materialLibrary.getMaterial(flowerType)
  const geometry = new THREE.SphereGeometry(0.15, 16, 16)
  const mesh = new THREE.Mesh(geometry, material?.clone() || new THREE.MeshStandardMaterial({ color: 0xff69b4 }))

  mesh.userData.metadata = {
    type: 'flower',
    flowerType,
    id: `flower_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  return mesh
}

export async function loadModelFromUrl(url) {
  const loader = new GLTFLoader()
  const dracoLoader = new DRACOLoader()
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
  loader.setDRACOLoader(dracoLoader)

  return new Promise((resolve, reject) => {
    loader.load(url, (gltf) => {
      gltf.scene.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.needsUpdate = true
          if (child.material.map) child.material.map.colorSpace = THREE.SRGBColorSpace
        }
      })
      resolve(gltf.scene)
    }, undefined, reject)
  })
}

export default InteractionController
