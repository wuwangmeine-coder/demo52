<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'

const store = useStore()
const router = useRouter()
const message = useMessage()

const currentUser = computed(() => store.getters['auth/currentUser'])
const username = computed(() => currentUser.value?.nickname || 'user')

onMounted(() => {
  store.dispatch('consumerAssets/fetchAssetsData')
})

const activeTab = ref('coupons')
const activeCouponTab = ref('available')

const tabs = [
  { id: 'coupons', label: 'My Coupons', icon: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z' },
  { id: 'redpackets', label: 'My Red Packets', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  { id: 'points', label: 'My Points', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' }
]

const couponsData = computed(() => store.getters['consumerAssets/coupons'] || { available: [], used: [], expired: [] })
const redPackets = computed(() => store.getters['consumerAssets/redPackets'] || [])
const pointsData = computed(() => store.getters['consumerAssets/pointsData'] || { balance: 0, history: [] })

const couponTabs = computed(() => [
  { id: 'available', label: 'Available', count: couponsData.value.available?.length || 0 },
  { id: 'used', label: 'Used', count: couponsData.value.used?.length || 0 },
  { id: 'expired', label: 'Expired', count: couponsData.value.expired?.length || 0 }
])

const currentCoupons = computed(() => couponsData.value[activeCouponTab.value] || [])

const useCoupon = (coupon) => {
  if (coupon.code) {
    navigator.clipboard.writeText(coupon.code).then(() => {
      message.success(`Coupon code "${coupon.code}" copied! Go to cart to apply it.`)
    }).catch(() => {
      message.info(`Coupon code: ${coupon.code}`)
    })
  }
  const username = currentUser.value?.nickname || 'user'
  router.push(`/${username}/cart`)
}

const useRedPacket = (packet) => {
  console.log('Using red packet:', packet.id)
}

const getChangeColor = (change) => {
  return change.startsWith('+') ? '#10b981' : '#ef4444'
}
</script>

<template>
  <div class="my-assets-page">
    <div class="page-header">
      <h1 class="page-title">My Assets</h1>
    </div>

    <div class="tabs-container">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <svg class="tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="tab.icon" />
          </svg>
          <span>{{ tab.label }}</span>
        </button>
      </div>
    </div>

    <div class="tab-content">
      <div v-if="activeTab === 'coupons'" class="coupons-section">
        <div class="coupon-tabs">
          <button
            v-for="tab in couponTabs"
            :key="tab.id"
            class="coupon-tab-btn"
            :class="{ active: activeCouponTab === tab.id }"
            @click="activeCouponTab = tab.id"
          >
            {{ tab.label }}
            <span class="tab-count">{{ tab.count }}</span>
          </button>
        </div>

        <div v-if="currentCoupons.length > 0" class="coupons-list">
          <div
            v-for="coupon in currentCoupons"
            :key="coupon.id"
            class="coupon-card"
            :class="{ used: activeCouponTab === 'used', expired: activeCouponTab === 'expired' }"
          >
            <div class="coupon-left">
              <div class="coupon-discount">{{ coupon.discount }}</div>
              <div class="coupon-condition">{{ coupon.condition }}</div>
            </div>
            <div class="coupon-divider"></div>
            <div class="coupon-right">
              <h4 class="coupon-name">{{ coupon.name }}</h4>
              <p class="coupon-expiry">Expires: {{ coupon.expiry }}</p>
              <p v-if="coupon.usedDate" class="coupon-used-date">Used on: {{ coupon.usedDate }}</p>
              <button
                v-if="activeCouponTab === 'available'"
                class="use-btn"
                @click="useCoupon(coupon)"
              >
                Use Now
              </button>
            </div>
          </div>
        </div>

        <div v-else class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
          <h3 class="empty-title">No coupons available</h3>
          <p class="empty-text">Check back later for new coupons!</p>
        </div>
      </div>

      <div v-if="activeTab === 'redpackets'" class="redpackets-section">
        <div v-if="redPackets.length > 0" class="redpackets-list">
          <div
            v-for="packet in redPackets"
            :key="packet.id"
            class="redpacket-card"
          >
            <div class="redpacket-amount">${{ packet.amount.toFixed(2) }}</div>
            <div class="redpacket-info">
              <h4 class="redpacket-name">{{ packet.name }}</h4>
              <p class="redpacket-expiry">Expires: {{ packet.expiry }}</p>
              <button class="use-btn" @click="useRedPacket(packet)">Use Now</button>
            </div>
          </div>
        </div>

        <div v-else class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 class="empty-title">No red packets</h3>
          <p class="empty-text">You don't have any red packets yet</p>
        </div>
      </div>

      <div v-if="activeTab === 'points'" class="points-section">
        <div class="points-balance-card">
          <div class="balance-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
          <div class="balance-content">
            <span class="balance-label">Current Points Balance</span>
            <span class="balance-value">{{ pointsData.balance?.toLocaleString() || 0 }}</span>
          </div>
        </div>

        <div class="points-info-links">
          <a href="#" class="info-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            How to Earn Points
          </a>
          <a href="#" class="info-link">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            How to Use Points
          </a>
        </div>

        <div class="points-history-section">
          <h3 class="section-title">Points History</h3>
          <div class="history-table">
            <div class="history-header">
              <span class="col-date">Date</span>
              <span class="col-event">Event</span>
              <span class="col-change">Points Change</span>
            </div>
            <div class="history-body">
              <div
                v-for="record in pointsData.history"
                :key="record.id"
                class="history-row"
              >
                <span class="col-date">{{ record.date }}</span>
                <span class="col-event">{{ record.event }}</span>
                <span class="col-change" :style="{ color: getChangeColor(record.change) }">
                  {{ record.change }}
                </span>
              </div>
            </div>
          </div>

          <div v-if="pointsData.history.length === 0" class="empty-state">
            <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
            <h3 class="empty-title">No points earned yet</h3>
            <p class="empty-text">Start shopping to earn points!</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-assets-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.page-header {
  margin-bottom: 8px;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
}

.tabs-container {
  background: #fff;
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.tabs {
  display: flex;
  gap: 8px;
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #666;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  background: #f5f5f5;
  color: #A87BFF;
}

.tab-btn.active {
  background: #A87BFF;
  color: #fff;
}

.tab-icon {
  width: 20px;
  height: 20px;
}

.tab-content {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.coupon-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.coupon-tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #f5f5f5;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.coupon-tab-btn:hover {
  background: #ebe5ff;
  color: #A87BFF;
}

.coupon-tab-btn.active {
  background: #A87BFF;
  color: #fff;
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  font-size: 0.75rem;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 10px;
}

.coupon-tab-btn:not(.active) .tab-count {
  background: #e0e0e0;
}

.coupons-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.coupon-card {
  display: flex;
  background: linear-gradient(135deg, #faf5ff 0%, #fff 100%);
  border: 2px dashed #A87BFF;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s ease;
}

.coupon-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.2);
}

.coupon-card.used,
.coupon-card.expired {
  opacity: 0.6;
  border-style: solid;
  border-color: #e0e0e0;
  background: #f9f9f9;
}

.coupon-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  min-width: 140px;
  background: linear-gradient(135deg, #A87BFF 0%, #9B6BFF 100%);
  color: #fff;
}

.coupon-card.used .coupon-left,
.coupon-card.expired .coupon-left {
  background: #b0b0b0;
}

.coupon-discount {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.coupon-condition {
  font-size: 0.75rem;
  margin-top: 8px;
  opacity: 0.9;
}

.coupon-divider {
  width: 2px;
  background: repeating-linear-gradient(
    to bottom,
    transparent,
    transparent 4px,
    #A87BFF 4px,
    #A87BFF 8px
  );
}

.coupon-card.used .coupon-divider,
.coupon-card.expired .coupon-divider {
  background: repeating-linear-gradient(
    to bottom,
    transparent,
    transparent 4px,
    #b0b0b0 4px,
    #b0b0b0 8px
  );
}

.coupon-right {
  flex: 1;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.coupon-name {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.coupon-expiry,
.coupon-used-date {
  font-size: 0.8125rem;
  color: #999;
  margin: 0 0 12px 0;
}

.use-btn {
  align-self: flex-start;
  padding: 8px 20px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.use-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

.redpackets-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.redpacket-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #fee2e2 0%, #fff 100%);
  border: 2px solid #ef4444;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.redpacket-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
}

.redpacket-amount {
  font-size: 1.75rem;
  font-weight: 700;
  color: #ef4444;
  min-width: 80px;
}

.redpacket-info {
  flex: 1;
}

.redpacket-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.redpacket-expiry {
  font-size: 0.75rem;
  color: #999;
  margin: 0 0 8px 0;
}

.redpacket-card .use-btn {
  background: #ef4444;
}

.redpacket-card .use-btn:hover {
  background: #dc2626;
}

.points-balance-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 32px;
  background: linear-gradient(135deg, #A87BFF 0%, #9B6BFF 100%);
  border-radius: 12px;
  color: #fff;
  margin-bottom: 24px;
}

.balance-icon {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
}

.balance-icon svg {
  width: 32px;
  height: 32px;
}

.balance-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.balance-label {
  font-size: 0.875rem;
  opacity: 0.9;
}

.balance-value {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1;
}

.points-info-links {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.info-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
  border-radius: 8px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.info-link:hover {
  background: rgba(168, 123, 255, 0.2);
}

.info-link svg {
  width: 18px;
  height: 18px;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.history-table {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

.history-header {
  display: grid;
  grid-template-columns: 120px 1fr 120px;
  gap: 16px;
  padding: 12px 16px;
  background: #fafafa;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666;
}

.history-body {
  display: flex;
  flex-direction: column;
}

.history-row {
  display: grid;
  grid-template-columns: 120px 1fr 120px;
  gap: 16px;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
  font-size: 0.875rem;
}

.col-date {
  color: #666;
}

.col-event {
  color: #1a1a1a;
  font-weight: 500;
}

.col-change {
  font-weight: 700;
  text-align: right;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  width: 64px;
  height: 64px;
  color: #ddd;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.empty-text {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

@media (max-width: 1024px) {
  .tabs {
    flex-direction: column;
  }

  .redpackets-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .tab-content {
    padding: 16px;
  }

  .coupon-card {
    flex-direction: column;
  }

  .coupon-left {
    min-width: auto;
    padding: 16px;
  }

  .coupon-divider {
    width: 100%;
    height: 2px;
    background: repeating-linear-gradient(
      to right,
      transparent,
      transparent 4px,
      #A87BFF 4px,
      #A87BFF 8px
    );
  }

  .points-balance-card {
    flex-direction: column;
    text-align: center;
    padding: 24px;
  }

  .balance-value {
    font-size: 2rem;
  }

  .points-info-links {
    flex-direction: column;
  }

  .history-header,
  .history-row {
    grid-template-columns: 100px 1fr 100px;
    gap: 8px;
    padding: 12px;
    font-size: 0.75rem;
  }
}
</style>
