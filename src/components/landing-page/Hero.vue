<template>
  <section class="hero">
    <div class="hero-content">
      <!-- 新功能标签 -->
      <div class="hero-badge" ref="badgeRef">
        <span>Theme : Preference</span>
        <a href="#" class="hero-badge-link">Minimalist</a>
      </div>
      
      <!-- 主标题 -->
      <h1 class="hero-title" ref="titleRef">
        Explore in 3D
        <br>
        built for trust
      </h1>
      
      <!-- CTA 按钮 -->
      <div class="hero-cta" ref="ctaRef">
        <button class="btn btn-hero">
          <span class="btn-text-container">Try Epitome for free</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { gsap } from 'gsap';

// 创建 ref 用于 GSAP 动画
const badgeRef = ref(null);
const titleRef = ref(null);
const ctaRef = ref(null);

onMounted(() => {
  // 基础入场动画
  gsap.timeline()
    .from(badgeRef.value, {
      y: -50,
      opacity: 0,
      duration: 0.8,
      ease: 'back.out(1.7)'
    })
    .from(titleRef.value, {
      y: 50,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.3')
    .from(ctaRef.value, {
      y: 50,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.5');
});
</script>

<style scoped>
.hero {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 2rem 2rem;
  background: transparent;
}

.hero-content {
  text-align: center;
  max-width: 800px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #F5F5F5;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  margin-bottom: 2.5rem;
  font-size: 0.875rem;
  color: #333;
}

.hero-badge-link {
  color: #A87BFF;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.hero-badge-link:hover {
  text-decoration: underline;
}

.hero-title {
  font-size: clamp(3.5rem, 10vw, 6rem);
  font-weight: 900;
  line-height: 1.2;
  margin-bottom: 3rem;
  color: #000;
}

.hero-cta {
  margin-top: 1rem;
}

/* 定义平滑缩放动画 */
@keyframes smoothScale {
  0% {
    background-size: cover;
    transform: translateY(0);
  }
  25% {
    background-size: 101%;
    transform: translateY(-0.5px);
  }
  50% {
    background-size: 103%;
    transform: translateY(-1px);
  }
  75% {
    background-size: 104%;
    transform: translateY(-1.5px);
  }
  100% {
    background-size: 105%;
    transform: translateY(-2px);
  }
}

/* 定义反向动画 */
@keyframes smoothScaleBack {
  0% {
    background-size: 105%;
    transform: translateY(-2px);
  }
  25% {
    background-size: 104%;
    transform: translateY(-1.5px);
  }
  50% {
    background-size: 103%;
    transform: translateY(-1px);
  }
  75% {
    background-size: 101%;
    transform: translateY(-0.5px);
  }
  100% {
    background-size: cover;
    transform: translateY(0);
  }
}

.btn-hero {
  background: url('/src/assets/images/botton.png') no-repeat center 45%;
  background-size: cover;
  color: #000;
  padding: 3rem 6rem;
  border: none;
  border-radius: 0;
  font-size: 1.5rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: none;
  min-width: 300px;
  text-align: center;
  position: relative;
  overflow: hidden;
  transition: none;
  animation: smoothScaleBack 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

.btn-hero:hover {
  animation: smoothScale 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

.btn-hero:not(:hover) {
  animation: smoothScaleBack 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

.btn-text-container {
  display: inline-block;
  vertical-align: middle;
  line-height: 1;
  transform: translateY(-5px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero {
    padding: 80px 1rem 1rem;
  }
  
  .hero-badge {
    margin-bottom: 2rem;
  }
  
  .hero-title {
    font-size: clamp(3rem, 10vw, 5rem);
    margin-bottom: 2.5rem;
  }
  
  .btn-hero {
    padding: 2.5rem 4rem;
    font-size: 1.25rem;
    min-width: 250px;
  }
}
</style>
