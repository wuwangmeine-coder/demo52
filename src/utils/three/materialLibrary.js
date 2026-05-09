import * as THREE from 'three'
import { TextureLoader } from 'three'

class MaterialLibrary {
  constructor() {
    this.textures = new Map()
    this.materials = new Map()
    this.colorSchemes = new Map()
    this.textureLoader = new TextureLoader()
    this.initialized = false
  }

  async initPresetMaterials() {
    if (this.initialized) return

    const presetConfigs = [
      { id: 'rose_red', name: '红玫瑰', category: 'flower', colorHex: '#E74C3C', properties: { roughness: 0.6, metalness: 0.1 } },
      { id: 'rose_white', name: '白玫瑰', category: 'flower', colorHex: '#FFFFFF', properties: { roughness: 0.5, metalness: 0.05 } },
      { id: 'rose_pink', name: '粉玫瑰', category: 'flower', colorHex: '#FFB6C1', properties: { roughness: 0.55, metalness: 0.08 } },
      { id: 'tulip', name: '郁金香', category: 'flower', colorHex: '#FF6347', properties: { roughness: 0.5, metalness: 0.05 } },
      { id: 'sunflower', name: '向日葵', category: 'flower', colorHex: '#FFD700', properties: { roughness: 0.55, metalness: 0.05 } },
      { id: 'lavender', name: '薰衣草', category: 'flower', colorHex: '#9B59B6', properties: { roughness: 0.5, metalness: 0.05 } },
      { id: 'lily', name: '百合', category: 'flower', colorHex: '#FAFAFA', properties: { roughness: 0.45, metalness: 0.05 } },
      { id: 'carnation', name: '康乃馨', category: 'flower', colorHex: '#FF69B4', properties: { roughness: 0.55, metalness: 0.08 } },
      { id: 'hydrangea', name: '绣球花', category: 'flower', colorHex: '#6C5CE7', properties: { roughness: 0.5, metalness: 0.05 } },
      { id: 'gypsophila', name: '满天星', category: 'flower', colorHex: '#F0F0F0', properties: { roughness: 0.45, metalness: 0.03 } },
      { id: 'ribbon_satin', name: '缎面丝带', category: 'decoration', colorHex: '#C0392B', properties: { roughness: 0.3, metalness: 0.2 } },
      { id: 'ribbon_tulle', name: '纱质丝带', category: 'decoration', colorHex: '#FDFEFE', properties: { roughness: 0.7, metalness: 0.0 } },
      { id: 'greeting_card', name: '贺卡', category: 'decoration', colorHex: '#F5F5DC', properties: { roughness: 0.8, metalness: 0.0 } },
      { id: 'kraft_paper', name: '牛皮纸', category: 'packaging', colorHex: '#C4A882', properties: { roughness: 0.85, metalness: 0.0 } },
      { id: 'matte_paper', name: '雾面纸', category: 'packaging', colorHex: '#FFFFFF', properties: { roughness: 0.7, metalness: 0.0 } },
      { id: 'cellophane', name: '透明玻璃纸', category: 'packaging', colorHex: '#F8F8FF', properties: { roughness: 0.1, metalness: 0.3 } }
    ]

    for (const config of presetConfigs) {
      this.createMaterial(config)
    }

    this._initPresetColorSchemes()
    this.initialized = true
  }

  createMaterial(config) {
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.colorHex),
      roughness: config.properties?.roughness ?? 0.5,
      metalness: config.properties?.metalness ?? 0.1
    })

    material.userData = {
      id: config.id,
      name: config.name,
      category: config.category,
      colorHex: config.colorHex
    }

    this.materials.set(config.id, material)
    return material
  }

  async loadMaterial(config) {
    try {
      const texture = await new Promise((resolve, reject) => {
        this.textureLoader.load(config.texturePath, resolve, undefined, reject)
      })

      texture.colorSpace = THREE.SRGBColorSpace

      const material = new THREE.MeshStandardMaterial({
        map: texture,
        color: new THREE.Color(config.colorHex),
        roughness: config.properties?.roughness ?? 0.5,
        metalness: config.properties?.metalness ?? 0.1
      })

      material.userData = {
        id: config.id,
        name: config.name,
        category: config.category,
        colorHex: config.colorHex
      }

      this.textures.set(config.id, texture)
      this.materials.set(config.id, material)
      return material
    } catch (error) {
      console.error(`Failed to load material: ${config.id}`, error)
      return this.createMaterial(config)
    }
  }

  getMaterial(materialId) {
    return this.materials.get(materialId)
  }

  getByCategory(category) {
    const result = []
    this.materials.forEach((material, id) => {
      if (material.userData.category === category) {
        result.push({
          id,
          name: material.userData.name,
          category: material.userData.category,
          colorHex: material.userData.colorHex,
          material
        })
      }
    })
    return result
  }

  getAllMaterials() {
    const result = []
    this.materials.forEach((material, id) => {
      result.push({
        id,
        name: material.userData.name,
        category: material.userData.category,
        colorHex: material.userData.colorHex,
        material
      })
    })
    return result
  }

  updateMaterialColor(materialId, colorHex) {
    const material = this.materials.get(materialId)
    if (material) {
      material.color.set(colorHex)
      material.userData.colorHex = colorHex
      material.needsUpdate = true
    }
  }

  _initPresetColorSchemes() {
    const presets = [
      { id: 'warm', name: '暖阳', colors: ['#E74C3C', '#F39C12', '#FFEAA7'], type: 'WARM' },
      { id: 'romantic', name: '浪漫粉', colors: ['#FFB6C1', '#FF69B4', '#FFF0F5'], type: 'PASTEL' },
      { id: 'fresh', name: '清新绿', colors: ['#27AE60', '#A8E6CF', '#DCEDC1'], type: 'COOL' },
      { id: 'elegant', name: '优雅紫', colors: ['#8E44AD', '#9B59B6', '#D7BDE2'], type: 'NEUTRAL' },
      { id: 'vibrant', name: '活力橙', colors: ['#E67E22', '#F1C40F', '#FFEAA7'], type: 'VIBRANT' }
    ]

    presets.forEach(scheme => {
      this.colorSchemes.set(scheme.id, scheme)
    })
  }

  getColorScheme(schemeId) {
    return this.colorSchemes.get(schemeId)
  }

  getAllColorSchemes() {
    const result = []
    this.colorSchemes.forEach((scheme, id) => {
      result.push({ id, ...scheme })
    })
    return result
  }

  applyColorScheme(schemeId, meshObjects) {
    const scheme = this.colorSchemes.get(schemeId)
    if (!scheme) return

    meshObjects.forEach((mesh, index) => {
      if (mesh.isMesh && mesh.material) {
        const color = scheme.colors[index % scheme.colors.length]
        mesh.material.color.set(color)
        mesh.material.needsUpdate = true
      }
    })
  }

  dispose() {
    this.textures.forEach(texture => texture.dispose())
    this.materials.forEach(material => material.dispose())
    this.textures.clear()
    this.materials.clear()
    this.colorSchemes.clear()
    this.initialized = false
  }
}

const materialLibrary = new MaterialLibrary()
export default materialLibrary
