import * as THREE from 'three'

class RenderOptimizer {
  constructor() {
    this.performanceLevel = 'high'
    this.frameTimes = []
    this.lastAdjustmentTime = 0
    this.adjustmentInterval = 5000
    this.monitoringActive = false
  }

  initPerformanceMonitoring(renderer, scene, camera) {
    this.renderer = renderer
    this.scene = scene
    this.camera = camera
    this.monitoringActive = true
    this._monitorFrameRate()
  }

  _monitorFrameRate() {
    if (!this.monitoringActive) return

    let lastTime = performance.now()

    const measureFrame = (currentTime) => {
      if (!this.monitoringActive) return

      const frameTime = currentTime - lastTime
      this.frameTimes.push(frameTime)

      if (this.frameTimes.length > 60) {
        this.frameTimes.shift()
      }

      lastTime = currentTime
      requestAnimationFrame(measureFrame)
    }

    requestAnimationFrame(measureFrame)

    this._adjustmentTimer = setInterval(() => {
      if (this.monitoringActive) this.adjustQuality()
    }, this.adjustmentInterval)
  }

  getAverageFrameTime() {
    if (this.frameTimes.length === 0) return 16.67
    const sum = this.frameTimes.reduce((a, b) => a + b, 0)
    return sum / this.frameTimes.length
  }

  getCurrentFPS() {
    const frameTime = this.getAverageFrameTime()
    return Math.round(1000 / frameTime)
  }

  adjustQuality() {
    const fps = this.getCurrentFPS()
    const now = Date.now()

    if (now - this.lastAdjustmentTime < this.adjustmentInterval) return

    let newLevel = this.performanceLevel
    if (fps < 25) newLevel = 'low'
    else if (fps < 40) newLevel = 'medium'
    else if (fps < 55) newLevel = 'high'
    else newLevel = 'ultra'

    if (newLevel !== this.performanceLevel) {
      this.setPerformanceLevel(newLevel)
      this.lastAdjustmentTime = now
    }
  }

  setPerformanceLevel(level) {
    this.performanceLevel = level
    const settings = this.getLevelSettings(level)

    if (this.renderer) {
      const pixelRatio = Math.min(window.devicePixelRatio, settings.pixelRatio)
      this.renderer.setPixelRatio(pixelRatio)

      if (this.renderer.shadowMap) {
        this.renderer.shadowMap.enabled = settings.shadows
      }
    }

    if (this.scene) {
      this.scene.traverse((object) => {
        if (object.isMesh && object.material) {
          if (object.material.map && settings.maxTextureSize) {
            this._downscaleTextureIfNeeded(object.material.map, settings.maxTextureSize)
          }
        }
      })
    }
  }

  getLevelSettings(level) {
    const presets = {
      low: { pixelRatio: 1, shadows: false, maxTextureSize: 512 },
      medium: { pixelRatio: 1.5, shadows: false, maxTextureSize: 1024 },
      high: { pixelRatio: 2, shadows: true, maxTextureSize: 2048 },
      ultra: { pixelRatio: window.devicePixelRatio, shadows: true, maxTextureSize: 4096 }
    }
    return presets[level] || presets.high
  }

  _downscaleTextureIfNeeded(texture, maxSize) {
    if (!texture.image || texture.image.width <= maxSize) return

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    canvas.width = maxSize
    canvas.height = maxSize
    ctx.drawImage(texture.image, 0, 0, maxSize, maxSize)

    const newTexture = new THREE.CanvasTexture(canvas)
    newTexture.colorSpace = texture.colorSpace
    texture.dispose()
    return newTexture
  }

  setManualOverride(level) {
    this.setPerformanceLevel(level)
    if (this._adjustmentTimer) {
      clearInterval(this._adjustmentTimer)
    }
  }

  stop() {
    this.monitoringActive = false
    if (this._adjustmentTimer) {
      clearInterval(this._adjustmentTimer)
    }
    this.frameTimes = []
  }
}

export default RenderOptimizer
