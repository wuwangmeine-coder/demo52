<template>
  <div class="logo-container">
    <!-- Logo Groups -->
    <div 
      v-for="group in logoGroups" 
      :key="group.id" 
      class="logo-flip-container"
    >
      <div 
        class="flip-wrapper" 
        :style="{ width: group.wrapperWidth }"
      >
        <div 
          v-for="(logo, index) in group.logos" 
          :key="index" 
          class="logo-item"
          :ref="el => setLogoRef(el, group.id, index)"
        >
          <!-- Single Logo -->
          <img 
            v-if="logo.type === 'single'" 
            :src="logo.src" 
            class="fictionalCompanyLogo" 
            :alt="`Logo ${index + 1}`"
            :style="{
              width: logo.width,
              height: logo.height
            }"
          />
          
          <!-- Combined Logo (logomark + logotype) -->
          <div 
            v-else 
            class="fictionalCompanyLogo combined"
            :style="{
              width: logo.containerWidth,
              height: logo.containerHeight
            }"
          >
            <img 
              :src="logo.logomark" 
              class="logomark" 
              :alt="`Logo ${index + 1} mark`"
              :style="{
                width: logo.logomarkWidth,
                height: logo.logomarkHeight
              }"
            />
            <img 
              :src="logo.logotype" 
              class="logotype" 
              :alt="`Logo ${index + 1} type`"
              :style="{
                width: logo.logotypeWidth,
                height: logo.logotypeHeight,
                marginTop: logo.logotypeMarginTop || '0px'
              }"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { gsap } from 'gsap';
import { logoGroups, logoAnimationConfig } from '../../config/index';


// 存储所有 logo refs
const logoRefs = ref({});

// 设置 logo ref
const setLogoRef = (el, groupId, index) => {
  if (!logoRefs.value[groupId]) {
    logoRefs.value[groupId] = [];
  }
  logoRefs.value[groupId][index] = el;
};

let animationTimelines = [];

// 通用动画函数
const createAnimation = (logos) => {
  if (logos.length < 4) return null;
  
  const [logo1, logo2, logo3, logo4] = logos;
  
  // 初始化设置，隐藏所有logo除了第一个
  gsap.set([logo2, logo3, logo4], { opacity: 0, visibility: 'hidden', scale: 0 });
  
  // 使用配置文件中的动画参数
  const { scaleDownDuration, scaleUpDuration, pauseDuration, easeIn, easeOut } = logoAnimationConfig;
  
  // 创建循环动画
  const timeline = gsap.timeline({ repeat: -1 });
  
  // Logo 1 缩小消失
  timeline.to(logo1, {
    scale: 0,
    opacity: 0,
    duration: scaleDownDuration,
    ease: easeIn // 从慢到快的缓动
  })
  // 切换到 Logo 2 并放大出现
  .set(logo1, { visibility: 'hidden' })
  .set(logo2, { visibility: 'visible', scale: 0, opacity: 0 })
  .to(logo2, {
    scale: 1,
    opacity: 1,
    duration: scaleUpDuration,
    ease: easeOut // 从快到慢的缓动
  })
  // Logo 2 停留
  .to({}, { duration: pauseDuration })
  // Logo 2 缩小消失
  .to(logo2, {
    scale: 0,
    opacity: 0,
    duration: scaleDownDuration,
    ease: easeIn // 从慢到快的缓动
  })
  // 切换到 Logo 3 并放大出现
  .set(logo2, { visibility: 'hidden' })
  .set(logo3, { visibility: 'visible', scale: 0, opacity: 0 })
  .to(logo3, {
    scale: 1,
    opacity: 1,
    duration: scaleUpDuration,
    ease: easeOut // 从快到慢的缓动
  })
  // Logo 3 停留
  .to({}, { duration: pauseDuration })
  // Logo 3 缩小消失
  .to(logo3, {
    scale: 0,
    opacity: 0,
    duration: scaleDownDuration,
    ease: easeIn // 从慢到快的缓动
  })
  // 切换到 Logo 4 并放大出现
  .set(logo3, { visibility: 'hidden' })
  .set(logo4, { visibility: 'visible', scale: 0, opacity: 0 })
  .to(logo4, {
    scale: 1,
    opacity: 1,
    duration: scaleUpDuration,
    ease: easeOut // 从快到慢的缓动
  })
  // Logo 4 停留
  .to({}, { duration: pauseDuration })
  // Logo 4 缩小消失
  .to(logo4, {
    scale: 0,
    opacity: 0,
    duration: scaleDownDuration,
    ease: easeIn // 从慢到快的缓动
  })
  // 切换回 Logo 1 并放大出现
  .set(logo4, { visibility: 'hidden' })
  .set(logo1, { visibility: 'visible', scale: 0, opacity: 0 })
  .to(logo1, {
    scale: 1,
    opacity: 1,
    duration: scaleUpDuration,
    ease: easeOut // 从快到慢的缓动
  })
  // Logo 1 停留
  .to({}, { duration: pauseDuration });

  return timeline;
};

onMounted(() => {
  // 为每个 logo 组创建动画时间线
  Object.keys(logoRefs.value).forEach(groupId => {
    const logos = logoRefs.value[groupId];
    if (logos && logos.length === 4) {
      const timeline = createAnimation(logos);
      if (timeline) {
        animationTimelines.push(timeline);
      }
    }
  });
});

// 组件卸载时清理动画
onUnmounted(() => {
  animationTimelines.forEach(timeline => {
    if (timeline) {
      timeline.kill();
    }
  });
});
</script>

<style scoped>
.logo-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4rem;
  margin: 0 0 4rem 0;
}

.logo-flip-container {
  text-align: center;
  margin: 0 0 2rem 0;
  padding: 1.5rem;
  background: transparent;
  border-radius: 12px;
}

.flip-wrapper {
  display: inline-block;
  position: relative;
  height: 51px;
  perspective: 1000px;
  margin-bottom: 2rem;
}

.logo-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
}

.fictionalCompanyLogo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: brightness(0);
}

.fictionalCompanyLogo.combined {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 2px 1px 2px 0px;
}

.logomark {
  filter: brightness(0);
}

.logotype {
  filter: brightness(0);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .logo-container {
    flex-direction: column;
    gap: 2rem;
  }
  
  .logo-flip-container {
    margin: 1.5rem 0;
    padding: 1rem;
  }
  
  .flip-wrapper {
    width: 180px !important;
    height: 42px;
    margin-bottom: 1rem;
  }
}

/* 中等屏幕尺寸 */
@media (max-width: 1200px) {
  .logo-container {
    gap: 2rem;
  }
}
</style>
