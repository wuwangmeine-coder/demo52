<template>
  <div class="spotlight-wrapper" ref="wrapperRef">
    <section class="intro">
      <h1>The art of selling becomes the art of sensing.</h1>
    </section>

    <section class="spotlight" ref="spotlightRef">
      <div class="spotlight-header" ref="headerRef">
        <h1>Time stretches differently inside this frame.</h1>
      </div>
      <div class="spotlight-images">
        <div class="spotlight-img">
          <img src="/photos/cards/card1.png" alt="img_1" />
        </div>
        <div class="spotlight-img">
          <img src="/photos/cards/card2.png" alt="img_2" />
        </div>
        <div class="spotlight-img">
          <img src="/photos/cards/card3.png" alt="img_3" />
        </div>
        <div class="spotlight-img">
          <img src="/photos/cards/card4.png" alt="img_4" />
        </div>
      </div>
    </section>
    
    <section class="outro">
      <h1>We make visuals breathe with quiet precision.</h1>
    </section>

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// 注册 GSAP 插件
gsap.registerPlugin(ScrollTrigger);

// 模板引用
const wrapperRef = ref(null);
const spotlightRef = ref(null);

let lenis = null;
let scrollTriggerInstance = null;
let lenisTicker = null;

onMounted(async () => {
  // 确保 DOM 渲染完毕
  await nextTick();

  // 1. 初始化 Lenis 平滑滚动
  lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);

  lenisTicker = (time) => {
    lenis.raf(time * 1000);
  };
  
  gsap.ticker.add(lenisTicker);
  gsap.ticker.lagSmoothing(0);

  // 2. 动画逻辑
  const spotlightImgFinalPos = [
    [-140, -140],
    [40, -130],
    [-160, 40],
    [20, 30]
  ];
  
  // 使用当前组件内的 DOM 以避免影响其他页面的同名类
  const spotlightImages = wrapperRef.value.querySelectorAll(".spotlight-img");

  scrollTriggerInstance = ScrollTrigger.create({
    trigger: spotlightRef.value,
    start: "top top",
    end: `+=${window.innerHeight * 6}px`,
    pin: true,
    pinSpacing: true,
    scrub: 1,
    onUpdate: (self) => {
      const progress = self.progress;

      const initialRotations = [5, -3, 3.5, -1];
      const phaseOneStartOffsets = [0, 0.1, 0.2, 0.3];

      spotlightImages.forEach((img, index) => {
        const initialRotation = initialRotations[index];
        const phase1Start = phaseOneStartOffsets[index];
        const phase1End = Math.min(
          phase1Start + (0.45 - phase1Start) * 0.9,
          0.45
        );

        let x = -50;
        let y, rotation;

        if (progress < phase1Start) {
          y = 200;
          rotation = initialRotation;
        } else if (progress <= 0.45) {
          let phase1Progress;

          if (progress >= phase1End) {
            phase1Progress = 1;
          } else {
            const linearProgress = (progress - phase1Start) / (phase1End - phase1Start);
            phase1Progress = 1 - Math.pow(1 - linearProgress, 3);
          }

          y = 200 - phase1Progress * 250;
          rotation = initialRotation;
        } else {
          y = -50;
          rotation = initialRotation;
        }

        const phaseTwoStartOffsets = [0.5, 0.55, 0.6, 0.65];
        const phase2Start = phaseTwoStartOffsets[index];
        const phase2End = Math.min(
          phase2Start + (0.95 - phase2Start) * 0.9,
          0.95
        );
        const finalX = spotlightImgFinalPos[index][0];
        const finalY = spotlightImgFinalPos[index][1];

        if (progress >= phase2Start && progress <= 0.95) {
          let phase2Progress;

          if (progress >= phase2End) {
            phase2Progress = 1;
          } else {
            const linearProgress = (progress - phase2Start) / (phase2End - phase2Start);
            phase2Progress = 1 - Math.pow(1 - linearProgress, 3);
          }

          x = -50 + (finalX + 50) * phase2Progress;
          y = -50 + (finalY + 50) * phase2Progress;
          rotation = initialRotation * (1 - phase2Progress);
        } else if (progress > 0.95) {
          x = finalX;
          y = finalY;
          rotation = 0;
        }

        gsap.set(img, {
          transform: `translate(${x}%, ${y}%) rotate(${rotation}deg)`,
        });
      });
    },
  });
});

// 组件卸载时清理资源，避免内存泄漏
onUnmounted(() => {
  // 销毁 ScrollTrigger 实例（这会清理 pin 创建的固定元素）
  if (scrollTriggerInstance) {
    scrollTriggerInstance.kill();
    scrollTriggerInstance = null;
  }
  
  // 清理 Lenis 和 ticker
  if (lenis) {
    gsap.ticker.remove(lenisTicker);
    lenis.destroy();
    lenis = null;
    lenisTicker = null;
  }
});
</script>

<style scoped>
/* 引入外部字体 */
@import url("https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap");

.spotlight-wrapper {
  font-family: "Instrument Serif", serif;
}

.spotlight-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.spotlight-wrapper h1 {
  font-size: clamp(2rem, 10vw, 5rem);
  font-weight: 500;
  letter-spacing: -0.1rem;
  line-height: 0.9;
}

section {
  position: relative;
  width: 100%;
  height: 100svh;
  padding: 1rem;
  align-content: center;
  overflow: hidden;
}

section h1 {
  width: 50%;
  margin: 0 auto;
  text-align: center;
  color: #141414;
}

.intro,
.outro {
  background-color: #d7dbd2;
}

.spotlight {
  background-color: #edf1e8;
}

.spotlight-images {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.spotlight-img {
  position: absolute;
  top: 50%;
  left: 50%;
  width: clamp(20rem, 25vw, 40rem);
  aspect-ratio: 7/5;
  border-radius: 0.5rem;
  transform: translate(-50%, 200%);
  will-change: transform;
  overflow: hidden;
}

@media (max-width: 1000px) {
  section h1 {
    width: 100%;
  }
}
</style>