<template>
  <div class="home">
    <!-- 动态渲染组件 -->
    <component :is="components['Navbar']" />
    <component :is="components['Hero']" />
    <component :is="components['Subtitle']" />
    <component :is="components['Logo']" />
    
    <!-- 第一个空位容器：移到 VideoSection 上方 -->
    <div class="spotlight-spacer"></div>
    
    <component :is="components['VideoSection']" />
    
    <!-- 空位容器：移到 ArcShowcase 上方 -->
    <div class="spacer-container"></div>
    
    <component :is="components['ArcShowcase']" />
    
    <!-- 第二个空位容器：移到 PricingSection 上方 -->
    <div class="spacer-container"></div>

    <component :is="components['PricingSection']" />
    <component :is="components['LandingFooter']" />
  </div>
</template>

<script setup>
import { defineAsyncComponent } from 'vue';


// 组件映射 - 使用 defineAsyncComponent 实现懒加载
const components = {
  Navbar: defineAsyncComponent(() => import('../components/landing-page/Navbar.vue')),
  Hero: defineAsyncComponent(() => import('../components/landing-page/Hero.vue')),
  Subtitle: defineAsyncComponent(() => import('../components/landing-page/Subtitle.vue')),
  Logo: defineAsyncComponent(() => import('../components/landing-page/Logo.vue')),
  VideoSection: defineAsyncComponent(() => import('../components/landing-page/VideoSection.vue')),
  ArcShowcase: defineAsyncComponent(() => import('../components/landing-page/ArcShowcase.vue')),
  PricingSection: defineAsyncComponent(() => import('../components/landing-page/PricingSection.vue')),
  LandingFooter: defineAsyncComponent(() => import('../components/landing-page/LandingFooter.vue'))
};

</script>

<style scoped>
.home {
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
}

/* 用于将 ArcShowcase 向下拉的容器 */
.spacer-container {
  width: 100%;
  height: 500px;
  background-color: transparent;
}

/* 用于拉开 SpotlightScroll 的距离 */
.spotlight-spacer {
  width: 100%;
  height: 200px;
  background-color: transparent;
}

/* 用于将 StickyCards 向下拉的容器 */
.sticky-cards-spacer {
  height: 400px;
}

/* 响应式设计基础 */
@media (max-width: 768px) {
  .spacer-container {
    height: 300px;
  }
  
  .spotlight-spacer {
    height: 150px;
  }
}
</style>