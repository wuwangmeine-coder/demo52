<script setup>
import { computed } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  coupons: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'use-coupon', 'skip'])

const coupon = computed(() => props.coupons[0] || null)

const discountDisplay = computed(() => {
  if (!coupon.value) return ''
  if (coupon.value.discountType === 'percentage') {
    return coupon.value.value + '%'
  }
  return '$' + Number(coupon.value.value).toFixed(2)
})

const conditionText = computed(() => {
  if (!coupon.value) return ''
  const min = coupon.value.minPurchase
  if (!min || min <= 0) return 'No minimum'
  return 'Min. spend $' + Number(min).toFixed(2)
})

const expiryFormatted = computed(() => {
  if (!coupon.value?.expiryDate) return ''
  const d = new Date(coupon.value.expiryDate)
  return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
})

const handleUseCoupon = () => {
  if (coupon.value) {
    emit('use-coupon', coupon.value)
  }
}

const handleSkip = () => {
  emit('skip')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="show" class="coupon-modal-overlay" @click.self="handleSkip">
      <div class="coupon-modal">
        <div class="modal-header">
          <div class="modal-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="#A87BFF" stroke-width="1.8">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
          </div>
          <h3 class="modal-title">You've got a coupon!</h3>
          <p class="modal-subtitle">Claim this exclusive offer for your purchase</p>
        </div>

        <div v-if="loading" class="modal-loading">
          <div class="loading-spinner"></div>
          <p>Loading available coupons...</p>
        </div>

        <div v-else-if="coupon" class="coupon-display-card">
          <div class="coupon-card-left">
            <div class="coupon-amount">{{ discountDisplay }}</div>
            <div class="coupon-condition">{{ conditionText }}</div>
          </div>
          <div class="coupon-divider-dash"></div>
          <div class="coupon-card-right">
            <div class="coupon-card-name">{{ coupon.productName || 'Product Coupon' }}</div>
            <div class="coupon-card-code">{{ coupon.code }}</div>
            <div class="coupon-card-expiry">Expires: {{ expiryFormatted }}</div>
          </div>
        </div>

        <div v-else class="modal-empty">
          <p>No coupons available for this product</p>
        </div>

        <div class="modal-actions">
          <button
            v-if="coupon && !loading"
            type="button"
            class="btn-use"
            @click="handleUseCoupon"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Use Now
          </button>
          <button
            type="button"
            class="btn-skip"
            @click="handleSkip"
          >
            {{ loading ? 'Close' : 'Skip for now' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.coupon-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.coupon-modal {
  width: 100%;
  max-width: 440px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slideUp {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.modal-header {
  text-align: center;
  padding: 28px 24px 16px;
}

.modal-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(168, 123, 255, 0.1);
  margin-bottom: 14px;
}

.modal-icon svg {
  width: 28px;
  height: 28px;
}

.modal-title {
  margin: 0 0 6px;
  font-size: 1.35rem;
  font-weight: 700;
  color: #131b2e;
}

.modal-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: #7c8595;
}

.modal-loading,
.modal-empty {
  text-align: center;
  padding: 32px 24px;
  color: #7c8595;
  font-size: 0.9rem;
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid rgba(168, 123, 255, 0.2);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 12px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.coupon-display-card {
  display: flex;
  margin: 0 24px 24px;
  background: linear-gradient(135deg, #faf5ff 0%, #ffffff 100%);
  border: 2px dashed #A87BFF;
  border-radius: 14px;
  overflow: hidden;
  animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
}

@keyframes popIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.coupon-card-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 22px 18px;
  min-width: 110px;
  background: linear-gradient(135deg, #A87BFF 0%, #9B6BFF 100%);
  color: #fff;
}

.coupon-amount {
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1;
}

.coupon-condition {
  font-size: 0.7rem;
  margin-top: 6px;
  opacity: 0.9;
}

.coupon-divider-dash {
  width: 2px;
  background: repeating-linear-gradient(
    to bottom,
    transparent,
    transparent 5px,
    #A87BFF 5px,
    #A87BFF 10px
  );
}

.coupon-card-right {
  flex: 1;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.coupon-card-name {
  font-size: 0.95rem;
  font-weight: 600;
  color: #131b2e;
}

.coupon-card-code {
  font-size: 0.78rem;
  color: #A87BFF;
  font-weight: 600;
  letter-spacing: 0.03em;
  font-family: monospace;
}

.coupon-card-expiry {
  font-size: 0.75rem;
  color: #999;
}

.modal-actions {
  display: flex;
  gap: 12px;
  padding: 0 24px 24px;
}

.btn-use {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 20px;
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 14px rgba(168, 123, 255, 0.35);
}

.btn-use:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(168, 123, 255, 0.45);
}

.btn-skip {
  padding: 13px 24px;
  background: #f5f5f5;
  color: #666;
  border: none;
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-skip:hover {
  background: #eee;
  color: #333;
}
</style>
