<template>
  <section class="video-section">
    <h2 class="section-title">Epitome: Closer at Hear</h2>
    <div class="video-section-container">
      <div class="video-wrapper relative">
        <!-- 核心视频视口 -->
        <div class="video-viewport">
          <!-- 自动循环播放的视频 -->
          <video autoplay loop muted playsinline>
            <source :src="videoSrc" type="video/mp4">
            您的浏览器不支持视频播放
          </video>
        </div>
        

      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { videoSectionConfig } from '../../config/index';


// 视频文件路径
const videoSrc = videoSectionConfig.videoSrc;


onMounted(() => {
  // 此处为 Lottie 动画预留初始化代码
  // 假设已安装 lottie-web
  /*
  import lottie from 'lottie-web';
  
  // 初始化左侧吉祥物动画
  if (leftMascotRef.value) {
    lottie.loadAnimation({
      container: leftMascotRef.value,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: './assets/mascot.json' // 虚拟路径，实际项目中需替换
    });
  }
  
  // 初始化右侧吉祥物动画
  if (rightMascotRef.value) {
    lottie.loadAnimation({
      container: rightMascotRef.value,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: './assets/mascot.json' // 虚拟路径，实际项目中需替换
    });
  }
  */
  
  // 如果未来换成 TresJS canvas，可在此处初始化
  /*
  import { createApp } from 'vue'
  import { Canvas } from '@tresjs/core'
  
  // 在左侧吉祥物占位中创建 3D 场景
  if (leftMascotRef.value) {
    // 初始化 TresJS 场景
  }
  */
});
</script>

<style scoped>
.video-section {
  margin-top: 10vh;
  padding: 5rem 2rem;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 4rem;
  text-align: center;
}

.video-section-container {
  width: 80%;
  max-width: 1000px;
  background: #E8E8E8;
  border-radius: 16px;
  padding: 4rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.video-wrapper {
  position: relative;
  width: 100%;
}

.video-viewport {
  position: relative;
  z-index: 1;
  background: #111;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  width: 500px;
  height: 500px;
  margin: 0 auto;
}

video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .video-section {
    padding: 3rem 1rem;
  }
  
  .section-title {
    font-size: 1.8rem;
    margin-bottom: 1.5rem;
  }
  
  .video-section-container {
    width: 95%;
    padding: 2rem;
  }
  
  .video-viewport {
    width: 300px;
    height: 300px;
  }
}
</style>
