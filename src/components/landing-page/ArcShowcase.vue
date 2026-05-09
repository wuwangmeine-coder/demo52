<template>
  <div class="arc-section-wrapper" ref="sectionRef">
    
    <!-- 标题部分 (在详情模式下隐藏) -->
    <div class="title-container" v-show="!isDetailView">
      <h2>Featured Products</h2>
      <p>Use the controller to explore</p>
    </div>

    <!-- 背景层：选中商品时的全屏模糊背景 -->
    <div 
      class="detail-bg-layer" 
      v-if="isDetailView && selectedProduct"
      :style="{ backgroundImage: `url(${encodeURI(selectedProduct.image)})` }"
    ></div>

    <!-- 商品圆弧展示区 (在详情模式下可以隐藏或淡出) -->
    <div class="arc-viewport" :class="{ 'fade-out': isDetailView }">
      <div class="arc-wheel" ref="wheelRef">
        <img 
          v-for="(product, index) in products" 
          :key="product.id"
          :src="product.image" 
          :alt="product.name" 
          class="product-image" 
          :class="{ 'active': index === selectedIndex }"
          :ref="el => { if (el) cardRefs[index] = el }"
        >
      </div>
    </div>

    <!-- 商品详情卡片 (弹出层) -->
    <div class="product-detail-card" v-if="isDetailView && selectedProduct">
      <div class="card-content">
        <h3>{{ selectedProduct.name }}</h3>
        <div class="image-wrapper">
          <div v-if="selectedProduct.model" id="model-container" class="model-container">
            <div v-if="modelLoading" class="loading-overlay">Loading 3D Model...</div>
          </div>
          <img v-else :src="selectedProduct.image" :alt="selectedProduct.name">
          <div class="play-icon" v-if="!selectedProduct.model">▶</div>
        </div>
        <div class="actions">
          <button class="add-to-cart">Add to cart - 80 EUR</button>
        </div>
      </div>
    </div>

    <!-- 控制杆 (Controller) -->
    <div class="controller-wrapper">
      <div 
        class="ipod-controller" 
        :class="{ 'capsule-mode': isDetailView }"
      >
        <!-- 左侧按钮: 上一个 -->
        <div class="btn prev-btn" @click="rotateWheel(-1)">
          <span>&lt;&lt;</span>
        </div>
        
        <!-- 中间按钮: 确认 / 返回 -->
        <div class="center-btn" @click="toggleDetailView">
          <span v-if="!isDetailView"></span> <!-- 默认灰色圆盘 -->
          <span v-else>×</span> <!-- 详情页显示关闭 X -->
        </div>

        <!-- 右侧按钮: 下一个 -->
        <div class="btn next-btn" @click="rotateWheel(1)">
          <span>&gt;&gt;</span>
        </div>
        
        <!-- Menu 标签 (仅在圆形模式下显示) -->
        <div class="menu-label" v-if="!isDetailView">MENU</div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, shallowRef } from 'vue';
import { gsap } from 'gsap';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { arcShowcaseConfig } from '../../config/index';


const sectionRef = ref(null);
const wheelRef = ref(null);
const cardRefs = ref([]);
const modelContainerRef = ref(null);
let ctx;

// 使用配置文件中的数据
const { modelFiles, products, anglePerCard } = arcShowcaseConfig;

const loadedModels = shallowRef({});
const modelLoading = ref(false);
let threeScene = null;
let threeCamera = null;
let threeRenderer = null;
let threeControls = null;
let animationFrameId = null;

// 状态控制
const selectedIndex = ref(3); // 默认选中中间的商品 (假设有7个，索引3为中间)
const isDetailView = ref(false);
const selectedProduct = ref(null);

const initThreeScene = () => {
  const container = document.getElementById('model-container');
  if (!container) return false;
  
  if (!threeScene) {
    threeScene = new THREE.Scene();
    threeScene.background = new THREE.Color(0x1a1a1a);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    threeScene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    threeScene.add(directionalLight);
    
    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight2.position.set(-5, 3, -5);
    threeScene.add(directionalLight2);
  }
  
  if (threeRenderer) {
    const oldContainer = threeRenderer.domElement.parentElement;
    if (oldContainer) {
      oldContainer.removeChild(threeRenderer.domElement);
    }
    threeRenderer.dispose();
  }
  
  threeCamera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  threeCamera.position.set(0, 1, 3);
  
  threeRenderer = new THREE.WebGLRenderer({ antialias: true });
  threeRenderer.setSize(container.clientWidth, container.clientHeight);
  threeRenderer.setPixelRatio(window.devicePixelRatio);
  threeRenderer.outputColorSpace = THREE.SRGBColorSpace;
  threeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  threeRenderer.toneMappingExposure = 1;
  container.appendChild(threeRenderer.domElement);
  
  if (threeControls) {
    threeControls.dispose();
  }
  threeControls = new OrbitControls(threeCamera, threeRenderer.domElement);
  threeControls.enableDamping = true;
  threeControls.dampingFactor = 0.05;
  threeControls.autoRotate = true;
  threeControls.autoRotateSpeed = 2;
  // 禁用鼠标交互
  threeControls.enableRotate = false;
  threeControls.enableZoom = false;
  threeControls.enablePan = false;
  
  if (!animationFrameId) {
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (threeControls) threeControls.update();
      
      // 为所有加载的模型添加自旋效果
      Object.values(loadedModels.value).forEach(model => {
        model.rotation.y += 0.01;
      });
      
      if (threeRenderer && threeScene && threeCamera) {
        threeRenderer.render(threeScene, threeCamera);
      }
    };
    animate();
  }
  
  return true;
};

const loadModel = async (modelPath) => {
  const initialized = initThreeScene();
  if (!initialized) {
    console.error('Failed to initialize Three.js scene');
    return;
  }
  
  Object.values(loadedModels.value).forEach(model => {
    if (model.parent === threeScene) {
      threeScene.remove(model);
    }
  });
  
  // 清除缓存，强制重新加载模型
  loadedModels.value = {};
  
  if (loadedModels.value[modelPath]) {
    threeScene.add(loadedModels.value[modelPath]);
    return;
  }
  
  modelLoading.value = true;
  
  const loader = new GLTFLoader();
  
  return new Promise((resolve, reject) => {
    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;
        
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 1.5 / maxDim;
        model.scale.setScalar(scale);
        
        model.position.sub(center.multiplyScalar(scale));
        model.position.y = -size.y * scale * 0.25;
        
        loadedModels.value[modelPath] = model;
        
        threeScene.add(model);
        modelLoading.value = false;
        resolve(model);
      },
      (progress) => {
        console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%');
      },
      (error) => {
        console.error('Error loading model:', error);
        modelLoading.value = false;
        reject(error);
      }
    );
  });
};

const cleanupThreeScene = () => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (threeRenderer) {
    threeRenderer.dispose();
    const container = document.getElementById('model-container');
    if (container && threeRenderer.domElement) {
      container.removeChild(threeRenderer.domElement);
    }
    threeRenderer = null;
  }
  if (threeControls) {
    threeControls.dispose();
    threeControls = null;
  }
  threeScene = null;
  threeCamera = null;
};

onMounted(async () => {
  await nextTick();
  
  ctx = gsap.context(() => {
    const totalCards = products.length;
    const startAngle = -((totalCards - 1) * anglePerCard) / 2; // 计算起始角度，使卡片居中分布
    
    cardRefs.value.forEach((card, i) => {
      const angle = startAngle + i * anglePerCard;
      gsap.set(card, {
        rotation: angle,
        transformOrigin: "50% 2500px" 
      });
    });
    
    // 初始旋转轮盘，使选中的卡片位于正前方
    const initialRotation = -startAngle - selectedIndex.value * anglePerCard;
    gsap.set(wheelRef.value, { rotation: initialRotation });
  }, sectionRef.value);
});

// 旋转商品轮盘
const rotateWheel = (direction) => {
  if (isDetailView.value) return; // 详情模式下可能不允许切换，或者切换另一个商品，看你的需求

  let newIndex = selectedIndex.value + direction;
  
  // 边界检查
  if (newIndex < 0) newIndex = 0;
  if (newIndex >= products.length) newIndex = products.length - 1;

  if (newIndex !== selectedIndex.value) {
    const indexDiff = newIndex - selectedIndex.value;
    selectedIndex.value = newIndex;
    
    // 旋转整个轮盘容器
    // 注意：向右选下一个商品，轮盘需要向左(负角度)旋转
    gsap.to(wheelRef.value, {
      rotation: `-=${indexDiff * anglePerCard}`,
      duration: 0.5,
      ease: "power2.out"
    });
  }
};

const toggleDetailView = async () => {
  isDetailView.value = !isDetailView.value;
  if (isDetailView.value) {
    selectedProduct.value = products[selectedIndex.value];
    if (selectedProduct.value.model) {
      await nextTick();
      loadModel(selectedProduct.value.model);
    }
  } else {
    selectedProduct.value = null;
    cleanupThreeScene();
  }
};

onUnmounted(() => {
  if (ctx) ctx.revert();
  cleanupThreeScene();
});
</script>

<style scoped>
/* 保持你原来的部分样式 */
.arc-section-wrapper {
  width: 100vw;
  height: 100vh;
  background-color: transparent;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
}

/* 背景层样式 */
.detail-bg-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  filter: blur(20px) brightness(0.5); /* 模糊和变暗 */
  z-index: 1;
}

.title-container {
  text-align: center;
  padding-top: 15vh;
  z-index: 10;
}

.title-container h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 2rem;
  text-align: center;
}

.title-container p {
  font-size: 1rem;
  color: #666;
  margin-top: 0.3rem;
}

.arc-viewport {
  position: relative;
  flex: 1;
  width: 100%;
  overflow: hidden;
  margin-top: 10vh;
  z-index: 5;
  transition: opacity 0.5s ease;
}
.arc-viewport.fade-out {
  opacity: 0;
  pointer-events: none;
}

.arc-wheel {
  position: absolute;
  width: 5000px;
  height: 5000px;
  left: 50%;
  margin-left: -2500px;
  top: 0;
  border-radius: 50%;
}

.product-image {
  position: absolute;
  top: 0;
  left: 50%;
  width: 200px;
  height: 260px;
  margin-left: -100px;
  transform-origin: 50% 2500px; 
  will-change: transform;
  transition: transform 0.3s ease, filter 0.3s ease;
  object-fit: contain;
  filter: brightness(0.6);
}

.product-image.active {
  filter: brightness(1);
  width: 220px;
  height: 286px;
  margin-left: -110px;
}

/* ================== 详情卡片样式 ================== */
.product-detail-card {
  position: absolute;
  top: 25%;
  left: 50%;
  transform: translateX(-50%);
  width: 400px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  padding: 20px;
  z-index: 20;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  text-align: center;
  animation: slideUp 0.4s ease-out;
}

.image-wrapper {
  position: relative;
  margin: 20px 0;
}
.image-wrapper img {
  width: 100%;
  border-radius: 8px;
}
.model-container {
  width: 100%;
  height: 300px;
  border-radius: 8px;
  background: #1a1a1a;
  position: relative;
  overflow: hidden;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1rem;
  background: rgba(0, 0, 0, 0.7);
  z-index: 10;
}
.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 2rem;
  color: rgba(255,255,255,0.8);
  pointer-events: none;
}
.add-to-cart {
  width: 100%;
  padding: 15px;
  background: black;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

@keyframes slideUp {
  from { opacity: 0; transform: translate(-50%, 20px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* ================== 控制杆 (Controller) 样式 ================== */
.controller-wrapper {
  position: absolute;
  bottom: 50px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 30;
}

.ipod-controller {
  position: relative;
  width: 150px;
  height: 150px;
  background: #1a1a1a;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  box-shadow: 0 10px 20px rgba(0,0,0,0.5);
  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

/* 胶囊模式 */
.ipod-controller.capsule-mode {
  width: 120px;
  height: 45px;
  border-radius: 22.5px;
  padding: 0 12px;
  background: rgba(30, 30, 30, 0.8);
  backdrop-filter: blur(10px);
}

.btn {
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  user-select: none;
}

.center-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background: #4a4a4a;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
  transition: all 0.5s ease;
}

.capsule-mode .center-btn {
  width: 30px;
  height: 30px;
  background: transparent;
}

.menu-label {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 0.6rem;
  letter-spacing: 1px;
}
</style>
