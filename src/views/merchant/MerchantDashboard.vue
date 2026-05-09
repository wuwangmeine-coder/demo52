<template>
  <div class="merchant-dashboard-content">
    <div class="dashboard-content">
        <!-- Page Header with Time Range Selector -->
        <div class="content-header">
          <div class="header-left">
            <h2 class="section-title">Overview</h2>
            <p class="section-subtitle">Track your store performance and analytics</p>
          </div>
          <div class="header-right">
            <div class="time-range-selector">
              <button class="time-range-btn" @click="toggleTimeDropdown">
                <svg class="calendar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{{ selectedTimeRange }}</span>
                <svg class="chevron-icon" :class="{ 'is-open': showTimeDropdown }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <transition name="dropdown">
                <div v-if="showTimeDropdown" class="time-dropdown">
                  <button
                    v-for="range in timeRanges"
                    :key="range.value"
                    class="time-option"
                    :class="{ active: selectedTimeRange === range.label }"
                    @click="selectTimeRange(range)"
                  >
                    {{ range.label }}
                  </button>
                </div>
              </transition>
            </div>
          </div>
        </div>

        <!-- Summary Cards -->
        <section class="summary-section">
          <div class="summary-grid">
            <div
              v-for="card in summaryCards"
              :key="card.id"
              class="summary-card"
            >
              <div class="card-header">
                <div class="card-icon" :style="{ background: card.iconBg }">
                  <component :is="card.icon" />
                </div>
                <span class="card-label">{{ card.label }}</span>
              </div>
              <div class="card-body">
                <div class="card-value">{{ card.value }}</div>
                <div class="card-comparison" :class="card.trend">
                  <svg v-if="card.trend === 'up'" class="trend-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                  <svg v-else class="trend-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                  <span class="comparison-value">{{ card.comparison }}</span>
                  <span class="comparison-label">vs last period</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Charts Section -->
        <section class="charts-section">
          <div class="charts-grid">
            <!-- Sales Trend Chart -->
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">Sales Trend Over Time</h3>
                <div class="chart-legend">
                  <span class="legend-item">
                    <span class="legend-dot revenue"></span>
                    Revenue
                  </span>
                  <span class="legend-item">
                    <span class="legend-dot orders"></span>
                    Orders
                  </span>
                </div>
              </div>
              <div class="chart-body">
                <div class="line-chart">
                  <div class="chart-y-axis">
                    <span v-for="tick in chartYTicks" :key="tick">{{ tick }}</span>
                  </div>
                  <div class="chart-area">
                    <div class="chart-grid">
                      <div v-for="i in 5" :key="i" class="grid-line"></div>
                    </div>
                    <svg class="chart-svg" viewBox="0 0 600 200" preserveAspectRatio="none">
                      <!-- Revenue Line -->
                      <path
                        :d="revenueLinePath"
                        fill="none"
                        stroke="#A87BFF"
                        stroke-width="2"
                        class="chart-line revenue-line"
                      />
                      <!-- Revenue Area -->
                      <path
                        :d="revenueAreaPath"
                        fill="url(#revenueGradient)"
                        class="chart-area-fill"
                      />
                      <!-- Orders Line -->
                      <path
                        :d="ordersLinePath"
                        fill="none"
                        stroke="#3498db"
                        stroke-width="2"
                        stroke-dasharray="5,5"
                        class="chart-line orders-line"
                      />
                      <defs>
                        <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" style="stop-color: #A87BFF; stop-opacity: 0.3" />
                          <stop offset="100%" style="stop-color: #A87BFF; stop-opacity: 0" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div class="chart-tooltip" v-if="showTooltip" :style="tooltipStyle">
                      <div class="tooltip-date">{{ tooltipData.date }}</div>
                      <div class="tooltip-value">Revenue: ${{ tooltipData.revenue }}</div>
                      <div class="tooltip-value">Orders: {{ tooltipData.orders }}</div>
                    </div>
                  </div>
                  <div class="chart-x-axis">
                    <span v-for="label in chartXLabels" :key="label">{{ label }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Top Selling Products Chart -->
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">Top Selling Products</h3>
                <router-link to="/merchant/products" class="view-all-link">
                  View All
                </router-link>
              </div>
              <div class="chart-body">
                <div class="bar-chart">
                  <div
                    v-for="(product, index) in topProducts"
                    :key="product.id"
                    class="bar-item"
                    @mouseenter="showBarTooltip($event, product)"
                    @mouseleave="hideBarTooltip"
                  >
                    <div class="bar-label">
                      <span class="product-rank">{{ index + 1 }}</span>
                      <span class="product-name">{{ product.name }}</span>
                    </div>
                    <div class="bar-container">
                      <div
                        class="bar-fill"
                        :style="{ width: product.percentage + '%' }"
                      ></div>
                    </div>
                    <div class="bar-value">{{ product.sales }} sold</div>
                  </div>
                </div>
                <div class="bar-tooltip" v-if="showBarTooltipData" :style="barTooltipStyle">
                  <div class="tooltip-title">{{ barTooltipData.name }}</div>
                  <div class="tooltip-row">
                    <span>Sales:</span>
                    <span>{{ barTooltipData.sales }}</span>
                  </div>
                  <div class="tooltip-row">
                    <span>Revenue:</span>
                    <span>${{ barTooltipData.revenue }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Action Button -->
        <section class="action-section">
          <button class="detailed-reports-btn" @click="goToDetailedReports">
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            Go to Detailed Reports
          </button>
        </section>
      </div>
    </div>
</template>

<script setup>
import { ref, computed, h, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

// Time Range Selector
const showTimeDropdown = ref(false)
const selectedTimeRange = ref('Last 7 Days')

const timeRanges = [
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 Days', value: 'last7days' },
  { label: 'This Month', value: 'thisMonth' },
  { label: 'Custom Range', value: 'custom' }
]

const toggleTimeDropdown = () => {
  showTimeDropdown.value = !showTimeDropdown.value
}

const selectTimeRange = (range) => {
  selectedTimeRange.value = range.label
  showTimeDropdown.value = false
}

// Icon Components
const RevenueIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('line', { x1: '12', y1: '1', x2: '12', y2: '23' }),
      h('path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
    ])
  }
}

const OrdersIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z' }),
      h('line', { x1: '3', y1: '6', x2: '21', y2: '6' }),
      h('path', { d: 'M16 10a4 4 0 0 1-8 0' })
    ])
  }
}

const VisitorsIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
      h('circle', { cx: '9', cy: '7', r: '4' }),
      h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
      h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
    ])
  }
}

const ConversionIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('polyline', { points: '22 12 18 12 15 21 9 3 6 12 2 12' })
    ])
  }
}

const AOVIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('rect', { x: '1', y: '4', width: '22', height: '16', rx: '2', ry: '2' }),
      h('line', { x1: '1', y1: '10', x2: '23', y2: '10' })
    ])
  }
}

// Summary Cards Data
const summaryCards = ref([
  {
    id: 1,
    label: 'Total Sales Revenue',
    value: '$24,580.00',
    comparison: '+12.5%',
    trend: 'up',
    icon: RevenueIcon,
    iconBg: 'rgba(168, 123, 255, 0.1)'
  },
  {
    id: 2,
    label: 'Total Orders',
    value: '1,248',
    comparison: '+8.2%',
    trend: 'up',
    icon: OrdersIcon,
    iconBg: 'rgba(52, 152, 219, 0.1)'
  },
  {
    id: 3,
    label: 'Visitors',
    value: '15,847',
    comparison: '+23.1%',
    trend: 'up',
    icon: VisitorsIcon,
    iconBg: 'rgba(46, 204, 113, 0.1)'
  },
  {
    id: 4,
    label: 'Conversion Rate',
    value: '7.87%',
    comparison: '-1.2%',
    trend: 'down',
    icon: ConversionIcon,
    iconBg: 'rgba(241, 196, 15, 0.1)'
  },
  {
    id: 5,
    label: 'Average Order Value',
    value: '$19.69',
    comparison: '+4.3%',
    trend: 'up',
    icon: AOVIcon,
    iconBg: 'rgba(231, 76, 60, 0.1)'
  }
])

// Chart Data
const chartYTicks = ['$30k', '$20k', '$10k', '$5k', '$0']
const chartXLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const salesData = ref([
  { date: 'Mon', revenue: 12500, orders: 85 },
  { date: 'Tue', revenue: 18200, orders: 112 },
  { date: 'Wed', revenue: 15800, orders: 98 },
  { date: 'Thu', revenue: 22400, orders: 145 },
  { date: 'Fri', revenue: 28900, orders: 178 },
  { date: 'Sat', revenue: 24580, orders: 156 },
  { date: 'Sun', revenue: 19200, orders: 124 }
])

// Chart Tooltip
const showTooltip = ref(false)
const tooltipData = ref({ date: '', revenue: 0, orders: 0 })
const tooltipStyle = ref({})

// Computed paths for line chart
const revenueLinePath = computed(() => {
  const maxRevenue = 30000
  const points = salesData.value.map((d, i) => {
    const x = (i / (salesData.value.length - 1)) * 600
    const y = 200 - (d.revenue / maxRevenue) * 200
    return `${x},${y}`
  })
  return `M ${points.join(' L ')}`
})

const revenueAreaPath = computed(() => {
  const linePath = revenueLinePath.value
  return `${linePath} L 600,200 L 0,200 Z`
})

const ordersLinePath = computed(() => {
  const maxOrders = 200
  const points = salesData.value.map((d, i) => {
    const x = (i / (salesData.value.length - 1)) * 600
    const y = 200 - (d.orders / maxOrders) * 200
    return `${x},${y}`
  })
  return `M ${points.join(' L ')}`
})

// Top Products Data
const topProducts = ref([
  { id: 1, name: 'Wireless Bluetooth Headphones', sales: 245, revenue: 12250, percentage: 100 },
  { id: 2, name: 'Smart Watch Pro', sales: 189, revenue: 18900, percentage: 77 },
  { id: 3, name: 'USB-C Charging Cable', sales: 156, revenue: 1560, percentage: 64 },
  { id: 4, name: 'Portable Power Bank', sales: 134, revenue: 4020, percentage: 55 },
  { id: 5, name: 'Phone Case Premium', sales: 98, revenue: 1960, percentage: 40 }
])

// Bar Chart Tooltip
const showBarTooltipData = ref(false)
const barTooltipData = ref({})
const barTooltipStyle = ref({})

const showBarTooltip = (event, product) => {
  barTooltipData.value = product
  showBarTooltipData.value = true
  
  const rect = event.currentTarget.getBoundingClientRect()
  barTooltipStyle.value = {
    top: `${rect.top - 80}px`,
    left: `${rect.left + rect.width / 2}px`,
    transform: 'translateX(-50%)'
  }
}

const hideBarTooltip = () => {
  showBarTooltipData.value = false
}

// Navigation
const goToDetailedReports = () => {
  router.push('/merchant/reports')
}

const handleMobileSidebar = () => {
}

// Click outside handler
const handleClickOutside = (event) => {
  if (!event.target.closest('.time-range-selector')) {
    showTimeDropdown.value = false
  }
}

onMounted(() => {
  try {
    // Load dashboard data
    store.dispatch('analytics/fetchAnalytics', { period: '7d', topProductsLimit: 5 })
      .catch(err => {
        console.error('Failed to load dashboard data:', err)
      })
    
    document.addEventListener('click', handleClickOutside)
  } catch (error) {
    console.error('Error in MerchantDashboard onMounted:', error)
  }
})

onUnmounted(() => {
  try {
    document.removeEventListener('click', handleClickOutside)
  } catch (error) {
    console.error('Error in MerchantDashboard onUnmounted:', error)
  }
})
</script>

<style scoped>
.merchant-dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.content-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.section-subtitle {
  font-size: 0.875rem;
  color: #999;
  margin: 0;
}

.time-range-selector {
  position: relative;
}

.time-range-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #FFFFFF;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.time-range-btn:hover {
  border-color: #A87BFF;
  box-shadow: 0 2px 8px rgba(168, 123, 255, 0.15);
}

.calendar-icon {
  width: 16px;
  height: 16px;
  color: #A87BFF;
}

.chevron-icon {
  width: 16px;
  height: 16px;
  color: #999;
  transition: transform 0.2s ease;
}

.chevron-icon.is-open {
  transform: rotate(180deg);
}

.time-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 180px;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(0, 0, 0, 0.06);
  overflow: hidden;
  z-index: 100;
}

.time-option {
  display: block;
  width: 100%;
  padding: 12px 16px;
  font-size: 0.875rem;
  color: #333333;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
}

.time-option:hover {
  background: rgba(168, 123, 255, 0.08);
  color: #A87BFF;
}

.time-option.active {
  background: rgba(168, 123, 255, 0.12);
  color: #A87BFF;
  font-weight: 500;
}

.summary-section {
  margin-bottom: 24px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.summary-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.summary-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
}

.card-icon svg {
  width: 20px;
  height: 20px;
  color: #A87BFF;
}

.card-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #999;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333333;
}

.card-comparison {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
}

.card-comparison.up {
  color: #27ae60;
}

.card-comparison.down {
  color: #e74c3c;
}

.trend-icon {
  width: 14px;
  height: 14px;
}

.comparison-value {
  font-weight: 600;
}

.comparison-label {
  color: #999;
}

.charts-section {
  margin-bottom: 24px;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 24px;
}

.chart-card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.chart-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: #666;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.revenue {
  background: #A87BFF;
}

.legend-dot.orders {
  background: #3498db;
}

.view-all-link {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #A87BFF;
  text-decoration: none;
  transition: color 0.2s ease;
}

.view-all-link:hover {
  color: #9665ff;
}

.chart-body {
  padding: 24px;
}

.line-chart {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chart-y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: absolute;
  left: 0;
  top: 0;
  bottom: 40px;
  padding-right: 12px;
  font-size: 0.6875rem;
  color: #999;
}

.chart-area {
  position: relative;
  height: 200px;
  margin-left: 50px;
}

.chart-grid {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.grid-line {
  height: 1px;
  background: rgba(0, 0, 0, 0.04);
}

.chart-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.chart-line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.chart-area-fill {
  opacity: 0.5;
}

.chart-x-axis {
  display: flex;
  justify-content: space-between;
  margin-left: 50px;
  padding-top: 12px;
  font-size: 0.75rem;
  color: #999;
}

.chart-tooltip {
  position: fixed;
  background: #333333;
  color: #FFFFFF;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.75rem;
  pointer-events: none;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.tooltip-date {
  font-weight: 600;
  margin-bottom: 8px;
}

.tooltip-value {
  opacity: 0.9;
}

.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bar-item {
  display: grid;
  grid-template-columns: 1fr 2fr auto;
  align-items: center;
  gap: 16px;
  cursor: pointer;
}

.bar-label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}

.product-name {
  font-size: 0.8125rem;
  color: #333333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}

.bar-container {
  height: 8px;
  background: #F5F5F5;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #A87BFF 0%, #9665ff 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.bar-value {
  font-size: 0.75rem;
  color: #999;
  min-width: 60px;
  text-align: right;
}

.bar-tooltip {
  position: fixed;
  background: #333333;
  color: #FFFFFF;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.75rem;
  pointer-events: none;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.tooltip-title {
  font-weight: 600;
  margin-bottom: 8px;
  white-space: nowrap;
}

.tooltip-row {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  opacity: 0.9;
}

.action-section {
  display: flex;
  justify-content: center;
}

.detailed-reports-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 32px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
}

.detailed-reports-btn:hover {
  background: #9665ff;
  box-shadow: 0 6px 20px rgba(168, 123, 255, 0.4);
  transform: translateY(-2px);
}

.btn-icon {
  width: 18px;
  height: 18px;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1400px) {
  .summary-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1200px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 992px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .merchant-dashboard-content {
  }

  .content-header {
    flex-direction: column;
    align-items: stretch;
  }

  .header-right {
    display: flex;
    justify-content: flex-end;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .chart-area {
    margin-left: 40px;
  }

  .chart-x-axis {
    margin-left: 40px;
  }

  .bar-item {
    grid-template-columns: 1fr 1fr auto;
    gap: 12px;
  }

  .product-name {
    max-width: 120px;
  }
}

@media (max-width: 480px) {
  .bar-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .bar-container {
    order: 3;
  }

  .bar-value {
    order: 2;
    text-align: left;
  }
}
</style>
