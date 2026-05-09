<template>
  <div class="logo-cloud-container">
    <p class="logo-cloud-text"><span class="highlight-text">Over 2,000 large enterprises</span> have adopted Epitome to usher in a new era of business.</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';

onMounted(() => {
  // 可以在这里添加其他动画效果
});
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.logo-cloud-container {
  text-align: center;
  margin-top: -4rem;
}

.logo-cloud-text {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  font-size: 0.9rem;
  font-weight: 400;
  color: #000;
  margin-bottom: 0;
  position: relative;
  display: inline-block;
}

.logo-cloud-text::before,
.logo-cloud-text::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 300px;
  height: 2px;
  background: #000;
}

.logo-cloud-text::before {
  right: 100%;
  margin-right: 2.5rem;
}

.logo-cloud-text::after {
  left: 100%;
  margin-left: 2.5rem;
}

.highlight-text {
  color: #000;
  font-weight: 700;
}
</style>
