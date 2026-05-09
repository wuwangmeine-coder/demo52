import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

class SceneManager {
  constructor() {
    this.scene = null
    this.camera = null
    this.renderer = null
    this.orbitControls = null
    this.transformControls = null
    this.animationId = null
    this.editableObjects = []
    this.selectedObject = null
    this.onObjectSelect = null
    this.onObjectDeselect = null
  }

  init(container) {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0xf6f3fb)

    const { clientWidth, clientHeight } = container
    this.camera = new THREE.PerspectiveCamera(45, clientWidth / Math.max(clientHeight, 1), 0.1, 1000)
    this.camera.position.set(0, 1, 4)

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.setSize(clientWidth, clientHeight)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer)
    pmremGenerator.compileEquirectangularShader()
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture

    this.orbitControls = new OrbitControls(this.camera, this.renderer.domElement)
    this.orbitControls.enableDamping = true
    this.orbitControls.dampingFactor = 0.05

    this.transformControls = new TransformControls(this.camera, this.renderer.domElement)
    this.transformControls.addEventListener('dragging-changed', (event) => {
      this.orbitControls.enabled = !event.value
    })
    this.scene.add(this.transformControls)

    this._setupLighting()
    this._startRenderLoop()
    this._setupRaycaster(container)

    window.addEventListener('resize', () => this._handleResize(container))
  }

  _setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8)
    directionalLight.position.set(4, 6, 8)
    const fillLight = new THREE.DirectionalLight(0xffffff, 1.1)
    fillLight.position.set(-6, 3, -4)
    this.scene.add(ambientLight, directionalLight, fillLight)
  }

  _startRenderLoop() {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate)
      this.orbitControls?.update()
      this.renderer?.render(this.scene, this.camera)
    }
    animate()
  }

  _setupRaycaster(container) {
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()

    const onClick = (event) => {
      const rect = container.getBoundingClientRect()
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.setFromCamera(mouse, this.camera)
      const intersects = raycaster.intersectObjects(this.editableObjects, true)

      if (intersects.length > 0) {
        let target = intersects[0].object
        while (target.parent && !this.editableObjects.includes(target)) {
          target = target.parent
        }
        if (this.editableObjects.includes(target)) {
          this.selectObject(target)
          return
        }
      }
      this.deselectObject()
    }

    container.addEventListener('click', onClick)
    this._cleanupClick = () => container.removeEventListener('click', onClick)
  }

  _handleResize(container) {
    if (!container || !this.renderer || !this.camera) return
    const { clientWidth, clientHeight } = container
    this.renderer.setSize(clientWidth, clientHeight)
    this.camera.aspect = clientWidth / Math.max(clientHeight, 1)
    this.camera.updateProjectionMatrix()
  }

  addEditableObject(mesh, metadata = {}) {
    mesh.userData.editable = true
    mesh.userData.metadata = metadata
    this.scene.add(mesh)
    this.editableObjects.push(mesh)
  }

  removeObject(mesh) {
    const index = this.editableObjects.indexOf(mesh)
    if (index > -1) {
      this.editableObjects.splice(index, 1)
    }
    this.scene.remove(mesh)
    if (mesh.geometry) mesh.geometry.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    materials.filter(Boolean).forEach(m => m.dispose())
    if (this.selectedObject === mesh) {
      this.deselectObject()
    }
  }

  selectObject(object) {
    if (this.selectedObject === object) return
    this.selectedObject = object
    this.transformControls.attach(object)
    this.onObjectSelect?.(object)
  }

  deselectObject() {
    this.selectedObject = null
    this.transformControls.detach()
    this.onObjectDeselect?.()
  }

  setTransformMode(mode) {
    this.transformControls.setMode(mode)
  }

  setCameraView(view) {
    const distance = 5
    switch (view) {
      case 'front':
        this.camera.position.set(0, 0, distance)
        break
      case 'side':
        this.camera.position.set(distance, 0, 0)
        break
      case 'top':
        this.camera.position.set(0, distance, 0)
        break
      default:
        this.camera.position.set(0, 1, 4)
    }
    this.camera.lookAt(0, 0, 0)
    this.orbitControls.target.set(0, 0, 0)
    this.orbitControls.update()
  }

  fitCameraToObject(object) {
    if (!this.camera || !this.orbitControls) return

    const box = new THREE.Box3().setFromObject(object)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxDimension = Math.max(size.x, size.y, size.z) || 1
    const fov = this.camera.fov * (Math.PI / 180)
    const distance = Math.abs((maxDimension / 2) / Math.tan(fov / 2)) * 1.5

    this.camera.position.set(center.x, center.y + maxDimension * 0.2, center.z + distance)
    this.orbitControls.target.copy(center)
    this.orbitControls.update()
  }

  getSceneState() {
    return this.editableObjects.map(obj => ({
      id: obj.userData.metadata?.id,
      type: obj.userData.metadata?.type,
      position: { x: obj.position.x, y: obj.position.y, z: obj.position.z },
      rotation: { x: obj.rotation.x, y: obj.rotation.y, z: obj.rotation.z },
      scale: obj.scale.x,
      materialId: obj.userData.metadata?.materialId,
      colorHex: obj.material?.color ? '#' + obj.material.color.getHexString() : null
    }))
  }

  dispose() {
    if (this.animationId) cancelAnimationFrame(this.animationId)
    if (this._cleanupClick) this._cleanupClick()

    this.editableObjects.forEach(obj => {
      this.scene.remove(obj)
      if (obj.geometry) obj.geometry.dispose()
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
      materials.filter(Boolean).forEach(m => m.dispose())
    })
    this.editableObjects = []

    this.transformControls?.dispose()
    this.orbitControls?.dispose()
    this.renderer?.dispose()

    this.scene = null
    this.camera = null
    this.renderer = null
    this.selectedObject = null
  }
}

export default SceneManager
