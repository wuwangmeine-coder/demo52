<script setup>
import { computed } from 'vue'
import priceCalculator from '@/utils/pricing/priceCalculator'

const props = defineProps({
  configuration: { type: Object, required: true }
})

const totalPrice = computed(() => priceCalculator.calculate(props.configuration))
const breakdown = computed(() => priceCalculator.getPriceBreakdown(props.configuration))
</script>

<template>
  <div class="price-calculator">
    <div class="price-row">
      <span>花卉</span>
      <span>¥{{ breakdown.flowerCost.toFixed(2) }}</span>
    </div>
    <div class="price-row">
      <span>包装</span>
      <span>¥{{ breakdown.packagingCost.toFixed(2) }}</span>
    </div>
    <div class="price-row">
      <span>装饰</span>
      <span>¥{{ breakdown.decorationCost.toFixed(2) }}</span>
    </div>
    <div v-if="breakdown.discount > 0" class="price-row discount">
      <span>折扣</span>
      <span>-¥{{ breakdown.discount.toFixed(2) }}</span>
    </div>
    <div class="price-row total">
      <span>总计</span>
      <span>¥{{ totalPrice.toFixed(2) }}</span>
    </div>
  </div>
</template>

<style scoped>
.price-calculator {
  padding: 16px;
  background: rgba(168, 123, 255, 0.04);
  border-radius: 12px;
  border: 1px solid rgba(168, 123, 255, 0.12);
}

.price-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 14px;
  color: #505f76;
}

.price-row.discount span:last-child {
  color: #27ae60;
}

.price-row.total {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid rgba(168, 123, 255, 0.2);
  font-weight: 700;
  font-size: 16px;
  color: #131b2e;
}

.price-row.total span:last-child {
  color: #a87bff;
  font-size: 20px;
}
</style>
