<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import priceCalculator from '@/utils/pricing/priceCalculator'

const store = useStore()
const configuration = computed(() => store.state.customization.configuration)
const totalPrice = computed(() => priceCalculator.calculate(configuration.value))
const breakdown = computed(() => priceCalculator.getPriceBreakdown(configuration.value))

const flowerTypeLabels = {
  rose_red: '红玫瑰', rose_white: '白玫瑰', rose_pink: '粉玫瑰',
  tulip: '郁金香', sunflower: '向日葵', lavender: '薰衣草',
  lily: '百合', carnation: '康乃馨', hydrangea: '绣球花', gypsophila: '满天星'
}

const sizeLabels = { S: '小束', M: '中束', L: '大束', XL: '超大束' }

const saveScheme = async () => {
  const result = await store.dispatch('customization/saveScheme')
  if (result.success) {
    alert('方案已保存！')
  }
}
</script>

<template>
  <div class="step-preview-order">
    <div class="step-header">
      <h2>预览确认</h2>
      <p class="step-description">确认您的定制方案和价格</p>
    </div>

    <div class="preview-layout">
      <div class="preview-summary">
        <div class="summary-section">
          <h3>花卉信息</h3>
          <div class="summary-row">
            <span>主花类型</span>
            <strong>{{ flowerTypeLabels[configuration.flowerType] || configuration.flowerType }}</strong>
          </div>
          <div class="summary-row">
            <span>花卉数量</span>
            <strong>{{ configuration.flowers.length }} 种 / {{ configuration.quantity }} 朵</strong>
          </div>
          <div class="summary-row">
            <span>花束尺寸</span>
            <strong>{{ sizeLabels[configuration.bouquetSize] || configuration.bouquetSize }}</strong>
          </div>
        </div>

        <div class="summary-section">
          <h3>包装信息</h3>
          <div v-if="configuration.packaging" class="summary-row">
            <span>包装样式</span>
            <strong>{{ configuration.packaging.styleId ? `样式 #${configuration.packaging.styleId}` : '未选择' }}</strong>
          </div>
          <div v-else class="summary-row">
            <span>包装样式</span>
            <strong class="text-muted">未选择</strong>
          </div>
        </div>

        <div class="summary-section pricing">
          <h3>价格明细</h3>
          <div class="summary-row">
            <span>花卉费用</span>
            <strong>¥{{ breakdown.flowerCost.toFixed(2) }}</strong>
          </div>
          <div class="summary-row">
            <span>包装费用</span>
            <strong>¥{{ breakdown.packagingCost.toFixed(2) }}</strong>
          </div>
          <div class="summary-row">
            <span>装饰费用</span>
            <strong>¥{{ breakdown.decorationCost.toFixed(2) }}</strong>
          </div>
          <div v-if="breakdown.discount > 0" class="summary-row discount">
            <span>数量折扣</span>
            <strong>-¥{{ breakdown.discount.toFixed(2) }}</strong>
          </div>
          <div class="summary-row total">
            <span>总计</span>
            <strong>¥{{ totalPrice.toFixed(2) }}</strong>
          </div>
        </div>
      </div>
    </div>

    <div class="preview-actions">
      <button class="save-btn" @click="saveScheme">保存方案</button>
    </div>
  </div>
</template>

<style scoped>
.step-preview-order {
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

.preview-layout {
  max-width: 600px;
  margin: 0 auto;
}

.preview-summary {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(204, 195, 213, 0.3);
  overflow: hidden;
}

.summary-section {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
}

.summary-section:last-child {
  border-bottom: none;
}

.summary-section h3 {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 600;
  color: #131b2e;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  font-size: 14px;
}

.summary-row span {
  color: #505f76;
}

.summary-row strong {
  color: #131b2e;
}

.text-muted {
  color: #999 !important;
}

.summary-row.discount strong {
  color: #27ae60;
}

.summary-row.total {
  padding-top: 12px;
  margin-top: 8px;
  border-top: 1px solid rgba(204, 195, 213, 0.3);
}

.summary-row.total strong {
  font-size: 22px;
  color: #a87bff;
}

.preview-actions {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

.save-btn {
  padding: 12px 32px;
  border-radius: 8px;
  border: 2px solid #a87bff;
  background: rgba(168, 123, 255, 0.08);
  color: #7042c4;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-btn:hover {
  background: rgba(168, 123, 255, 0.14);
  transform: translateY(-1px);
}
</style>
