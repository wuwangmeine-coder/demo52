<script setup>
import { ref, computed } from 'vue'
import { useStore } from 'vuex'

const store = useStore()
const configuration = computed(() => store.state.customization.configuration)

const flowerTypes = [
  { id: 'rose_red', name: '红玫瑰', colorHex: '#E74C3C', description: '经典热情，爱的宣言', basePrice: 15, image: '/photos/flowers/rose.png' },
  { id: 'rose_white', name: '白玫瑰', colorHex: '#FFFFFF', description: '纯洁优雅，真挚的爱', basePrice: 18 },
  { id: 'rose_pink', name: '粉玫瑰', colorHex: '#FFB6C1', description: '甜蜜温馨，初恋般的感觉', basePrice: 16 },
  { id: 'tulip', name: '郁金香', colorHex: '#FF6347', description: '高贵典雅，爱的告白', basePrice: 12, image: '/photos/flowers/tulips.png' },
  { id: 'sunflower', name: '向日葵', colorHex: '#FFD700', description: '阳光活力，积极向上', basePrice: 10, image: '/photos/flowers/sunflowers.png' },
  { id: 'lavender', name: '薰衣草', colorHex: '#9B59B6', description: '浪漫梦幻，等待爱情', basePrice: 14 },
  { id: 'lily', name: '百合', colorHex: '#FAFAFA', description: '百年好合，纯洁祝福', basePrice: 20 },
  { id: 'carnation', name: '康乃馨', colorHex: '#FF69B4', description: '温馨感恩，母爱之花', basePrice: 8 },
  { id: 'hydrangea', name: '绣球花', colorHex: '#6C5CE7', description: '希望美满，团团圆圆', basePrice: 25 },
  { id: 'gypsophila', name: '满天星', colorHex: '#F0F0F0', description: '思念关怀，真心喜欢', basePrice: 6 }
]

const selectType = (type) => {
  store.commit('customization/SET_CONFIGURATION', { flowerType: type.id })
}
</script>

<template>
  <div class="step-select-flower-type">
    <div class="step-header">
      <h2>选择您喜欢的花卉类型</h2>
      <p class="step-description">我们将根据您的选择推荐最佳搭配方案</p>
    </div>

    <div class="flower-type-grid">
      <div
        v-for="type in flowerTypes"
        :key="type.id"
        :class="['type-card', { selected: configuration.flowerType === type.id }]"
        @click="selectType(type)"
      >
        <div class="type-image" :style="{ backgroundColor: type.colorHex }">
          <img v-if="type.image" :src="type.image" :alt="type.name" />
        </div>
        <div class="type-info">
          <h3>{{ type.name }}</h3>
          <p>{{ type.description }}</p>
          <span class="type-price">¥{{ type.basePrice }}/朵起</span>
        </div>
        <div v-if="configuration.flowerType === type.id" class="selected-badge">✓</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step-select-flower-type {
  padding: 8px 0;
}

.step-header {
  text-align: center;
  margin-bottom: 32px;
}

.step-header h2 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  color: #131b2e;
}

.step-description {
  margin: 0;
  color: #505f76;
  font-size: 16px;
}

.flower-type-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.type-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  border: 2px solid #e8ecf4;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.type-card:hover {
  border-color: rgba(168, 123, 255, 0.4);
  box-shadow: 0 8px 24px rgba(168, 123, 255, 0.12);
  transform: translateY(-4px);
}

.type-card.selected {
  border-color: #a87bff;
  box-shadow: 0 8px 32px rgba(168, 123, 255, 0.25);
}

.type-image {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.type-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.type-info {
  padding: 16px;
}

.type-info h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: #131b2e;
}

.type-info p {
  margin: 0 0 8px;
  font-size: 13px;
  color: #505f76;
  line-height: 1.4;
}

.type-price {
  font-size: 14px;
  font-weight: 700;
  color: #a87bff;
}

.selected-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #27ae60, #229954);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4);
}
</style>
