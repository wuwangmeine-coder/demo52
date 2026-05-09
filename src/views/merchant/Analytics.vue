<template>
  <div class="merchant-dashboard-content">
    <div class="dashboard-content">
      <!-- Page Header -->
      <div class="content-header">
        <div class="header-left">
          <h2 class="section-title">Analytics & Reports</h2>
          <p class="section-subtitle">Comprehensive insights into your store performance</p>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>Loading analytics data...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-container">
        <p class="error-message">{{ error }}</p>
        <button class="retry-btn" @click="loadAnalytics">Retry</button>
      </div>

      <!-- Dashboard Content -->
      <template v-else>
        <!-- Sales Overview Cards -->
        <section class="overview-section">
          <div class="overview-grid">
            <div class="overview-card" v-for="card in overviewCards" :key="card.id">
              <div class="card-header">
                <div class="card-icon" :style="{ background: card.iconBg }">
                  <component :is="card.icon" />
                </div>
                <span class="card-label">{{ card.label }}</span>
              </div>
              <div class="card-body">
                <div class="card-value">{{ card.value }}</div>
                <div class="card-growth" :class="card.growth >= 0 ? 'positive' : 'negative'">
                  <svg v-if="card.growth >= 0" class="growth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                  <svg v-else class="growth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                  <span class="growth-percentage">{{ Math.abs(card.growth) }}%</span>
                  <span class="growth-label">vs last period</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Sales Trend Chart -->
        <section class="chart-section">
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Sales Trend</h3>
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
                    <path
                      :d="salesLinePath"
                      fill="none"
                      stroke="#A87BFF"
                      stroke-width="2"
                      class="chart-line"
                    />
                    <path
                      :d="salesAreaPath"
                      fill="url(#salesGradient)"
                      class="chart-area-fill"
                    />
                    <defs>
                      <linearGradient id="salesGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color: #A87BFF; stop-opacity: 0.3" />
                        <stop offset="100%" style="stop-color: #A87BFF; stop-opacity: 0" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div class="chart-tooltip" v-if="showTooltip" :style="tooltipStyle">
                    <div class="tooltip-date">{{ tooltipData.date }}</div>
                    <div class="tooltip-value">Sales: ${{ tooltipData.sales }}</div>
                    <div class="tooltip-value">Orders: {{ tooltipData.orders }}</div>
                  </div>
                </div>
                <div class="chart-x-axis">
                  <span v-for="label in chartXLabels" :key="label">{{ label }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Category Performance -->
        <section class="chart-section">
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">Category Performance</h3>
            </div>
            <div class="chart-body">
              <div class="bar-chart">
                <div
                  v-for="(category, index) in categoryPerformance"
                  :key="category.category"
                  class="bar-item"
                >
                  <div class="bar-label">
                    <span class="category-rank" :style="{ background: categoryColors[index] }">{{ index + 1 }}</span>
                    <span class="category-name">{{ category.category }}</span>
                  </div>
                  <div class="bar-container">
                    <div
                      class="bar-fill"
                      :style="{ width: categoryPercentage(index) + '%', background: categoryColors[index] }"
                    ></div>
                  </div>
                  <div class="bar-values">
                    <span class="bar-revenue">${{ category.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
                    <span class="bar-growth" :class="category.growth >= 0 ? 'positive' : 'negative'">
                      {{ category.growth >= 0 ? '+' : '' }}{{ category.growth }}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Top Products Table -->
        <section class="table-section">
          <div class="table-card">
            <div class="table-header">
              <h3 class="table-title">Top Products</h3>
            </div>
            <div class="table-body">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>SKU</th>
                    <th>Sales</th>
                    <th>Revenue</th>
                    <th>Stock Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="product in topProducts" :key="product.productId">
                    <td>
                      <div class="product-cell">
                        <span class="product-name">{{ product.name }}</span>
                      </div>
                    </td>
                    <td class="sku-cell">{{ product.productId }}</td>
                    <td class="sales-cell">{{ product.sales }}</td>
                    <td class="revenue-cell">${{ product.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</td>
                    <td>
                      <span class="status-tag" :class="getStockStatusClass(product.sales)">
                        {{ getStockStatus(product.sales) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Customer Insights -->
        <section class="insights-section">
          <div class="insights-grid">
            <div class="insights-card">
              <div class="card-header">
                <h3 class="card-title">Customer Insights</h3>
              </div>
              <div class="card-body">
                <div class="insights-grid-inner">
                  <div class="insight-item">
                    <div class="insight-label">Total Customers</div>
                    <div class="insight-value">{{ customerInsights.totalCustomers.toLocaleString() }}</div>
                  </div>
                  <div class="insight-item">
                    <div class="insight-label">New Customers</div>
                    <div class="insight-value positive">{{ customerInsights.newCustomers.toLocaleString() }}</div>
                  </div>
                  <div class="insight-item">
                    <div class="insight-label">Returning Customers</div>
                    <div class="insight-value">{{ customerInsights.returningCustomers.toLocaleString() }}</div>
                  </div>
                  <div class="insight-item">
                    <div class="insight-label">Avg Customer Lifetime Value</div>
                    <div class="insight-value">${{ customerInsights.averageCustomerLifetimeValue.toFixed(2) }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="insights-card">
              <div class="card-header">
                <h3 class="card-title">Top Customer Segments</h3>
              </div>
              <div class="card-body">
                <div class="segments-list">
                  <div
                    v-for="(segment, index) in customerInsights.topCustomerSegments"
                    :key="segment.segment"
                    class="segment-item"
                  >
                    <div class="segment-info">
                      <span class="segment-rank" :style="{ background: segmentColors[index] }">{{ index + 1 }}</span>
                      <span class="segment-name">{{ segment.segment }}</span>
                    </div>
                    <div class="segment-stats">
                      <span class="segment-count">{{ segment.count }} customers</span>
                      <span class="segment-revenue">${{ segment.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, h, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

// State
const loading = ref(false)
const error = ref(null)
const showTimeDropdown = ref(false)
const selectedTimeRange = ref('Last 14 Days')
const showTooltip = ref(false)
const tooltipData = ref({ date: '', sales: 0, orders: 0 })
const tooltipStyle = ref({})

const timeRanges = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 14 Days', value: '14d' },
  { label: 'Last 30 Days', value: '30d' }
]

const categoryColors = [
  'rgba(168, 123, 255, 0.8)',
  'rgba(52, 152, 219, 0.8)',
  'rgba(46, 204, 113, 0.8)',
  'rgba(241, 196, 15, 0.8)'
]

const segmentColors = [
  'rgba(168, 123, 255, 0.1)',
  'rgba(52, 152, 219, 0.1)',
  'rgba(46, 204, 113, 0.1)'
]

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

const AOVIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('rect', { x: '1', y: '4', width: '22', height: '16', rx: '2', ry: '2' }),
      h('line', { x1: '1', y1: '10', x2: '23', y2: '10' })
    ])
  }
}

const CustomersIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
      h('circle', { cx: '9', cy: '7', r: '4' }),
      h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
      h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
    ])
  }
}

// Computed Properties
const metrics = computed(() => store.getters['analytics/filteredMetrics'])
const salesTrend = computed(() => store.state.analytics.salesTrend)
const categoryPerformance = computed(() => store.state.analytics.categoryPerformance)
const topProducts = computed(() => store.getters['analytics/topProductsList'])
const customerInsights = computed(() => store.state.analytics.customerInsights)

const overviewCards = computed(() => {
  if (!metrics.value) return []
  
  return [
    {
      id: 1,
      label: 'Total Revenue',
      value: metrics.value.formattedRevenue,
      growth: metrics.value.growthPercentage,
      icon: RevenueIcon,
      iconBg: 'rgba(168, 123, 255, 0.1)'
    },
    {
      id: 2,
      label: 'Total Orders',
      value: metrics.value.orders.toLocaleString(),
      growth: 8.2,
      icon: OrdersIcon,
      iconBg: 'rgba(52, 152, 219, 0.1)'
    },
    {
      id: 3,
      label: 'Average Order Value',
      value: metrics.value.formattedAverageOrderValue,
      growth: 4.3,
      icon: AOVIcon,
      iconBg: 'rgba(241, 196, 15, 0.1)'
    },
    {
      id: 4,
      label: 'Total Customers',
      value: customerInsights.value ? customerInsights.value.totalCustomers.toLocaleString() : '0',
      growth: 12.8,
      icon: CustomersIcon,
      iconBg: 'rgba(46, 204, 113, 0.1)'
    }
  ]
})

const chartYTicks = computed(() => {
  if (salesTrend.value.length === 0) return ['$0', '$500', '$1k', '$1.5k', '$2k']
  const maxSales = Math.max(...salesTrend.value.map(d => d.sales))
  const roundedMax = Math.ceil(maxSales / 500) * 500
  
  if (roundedMax >= 1000) {
    return ['$0', '$500', '$1k', '$1.5k', '$2k']
  }
  return ['$0', '$250', '$500', '$750', '$1k']
})

const chartXLabels = computed(() => {
  if (salesTrend.value.length === 0) return []
  return salesTrend.value.map(d => {
    const date = new Date(d.date)
    return date.toLocaleDateString('en-US', { weekday: 'short' })
  })
})

const salesLinePath = computed(() => {
  if (salesTrend.value.length === 0) return ''
  
  const maxSales = Math.max(...salesTrend.value.map(d => d.sales))
  const points = salesTrend.value.map((d, i) => {
    const x = (i / (salesTrend.value.length - 1)) * 600
    const y = 200 - (d.sales / maxSales) * 200
    return `${x},${y}`
  })
  return `M ${points.join(' L ')}`
})

const salesAreaPath = computed(() => {
  if (!salesLinePath.value) return ''
  return `${salesLinePath.value} L 600,200 L 0,200 Z`
})

const categoryPercentage = (index) => {
  if (!categoryPerformance.value || categoryPerformance.value.length === 0) return 0
  if (index < 0 || index >= categoryPerformance.value.length) return 0
  const maxRevenue = Math.max(...categoryPerformance.value.map(c => c.revenue))
  if (maxRevenue === 0) return 0
  return (categoryPerformance.value[index].revenue / maxRevenue) * 100
}

const getStockStatus = (sales) => {
  if (sales >= 200) return 'In Stock'
  if (sales >= 100) return 'Low Stock'
  return 'Out of Stock'
}

const getStockStatusClass = (sales) => {
  if (sales >= 200) return 'in-stock'
  if (sales >= 100) return 'low-stock'
  return 'out-of-stock'
}

// Methods
const toggleTimeDropdown = () => {
  showTimeDropdown.value = !showTimeDropdown.value
}

const selectTimeRange = async (range) => {
  selectedTimeRange.value = range.label
  showTimeDropdown.value = false
  await loadAnalytics(range.value)
}

const loadAnalytics = async (period = '14d') => {
  loading.value = true
  error.value = null
  
  try {
    await store.dispatch('analytics/fetchAnalytics', { period, topProductsLimit: 5 })
  } catch (err) {
    error.value = 'Failed to load analytics data. Please try again.'
  } finally {
    loading.value = false
  }
}

const handleChartHover = (event, data) => {
  tooltipData.value = data
  showTooltip.value = true
  
  const rect = event.currentTarget.getBoundingClientRect()
  tooltipStyle.value = {
    top: `${rect.top - 80}px`,
    left: `${rect.left + rect.width / 2}px`,
    transform: 'translateX(-50%)'
  }
}

const hideTooltip = () => {
  showTooltip.value = false
}

const handleClickOutside = (event) => {
  if (!event.target.closest('.time-range-selector')) {
    showTimeDropdown.value = false
  }
}

onMounted(() => {
  try {
    loadAnalytics()
    document.addEventListener('click', handleClickOutside)
  } catch (error) {
    console.error('Error in Analytics onMounted:', error)
  }
})

onUnmounted(() => {
  try {
    document.removeEventListener('click', handleClickOutside)
  } catch (error) {
    console.error('Error in Analytics onUnmounted:', error)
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
  margin-bottom: 24px;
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

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(168, 123, 255, 0.2);
  border-top-color: #A87BFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-container p {
  color: #666;
  font-size: 0.875rem;
  margin: 0;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.error-message {
  color: #e74c3c;
  font-size: 0.9375rem;
  margin-bottom: 16px;
}

.retry-btn {
  padding: 10px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: #9665ff;
  transform: translateY(-2px);
}

.overview-section {
  margin-bottom: 24px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.overview-card {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.overview-card:hover {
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

.card-growth {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
}

.card-growth.positive {
  color: #27ae60;
}

.card-growth.negative {
  color: #e74c3c;
}

.growth-icon {
  width: 14px;
  height: 14px;
}

.growth-percentage {
  font-weight: 600;
}

.growth-label {
  color: #999;
}

.chart-section {
  margin-bottom: 24px;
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
  min-width: 160px;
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
  grid-template-columns: 1.5fr 2fr auto;
  align-items: center;
  gap: 16px;
}

.bar-label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.category-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #A87BFF;
}

.category-name {
  font-size: 0.8125rem;
  color: #333333;
  font-weight: 500;
}

.bar-container {
  height: 10px;
  background: #F5F5F5;
  border-radius: 5px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.3s ease;
}

.bar-values {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.bar-revenue {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #333333;
}

.bar-growth {
  font-size: 0.6875rem;
  font-weight: 600;
}

.bar-growth.positive {
  color: #27ae60;
}

.bar-growth.negative {
  color: #e74c3c;
}

.table-section {
  margin-bottom: 24px;
}

.table-card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.table-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.table-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.table-body {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background: #F8F9FA;
}

.data-table th {
  padding: 14px 24px;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table td {
  padding: 16px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.data-table tbody tr:hover {
  background: #F8F9FA;
}

.product-cell {
  display: flex;
  align-items: center;
}

.product-name {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333333;
}

.sku-cell {
  font-size: 0.75rem;
  color: #999;
  font-family: 'Courier New', monospace;
}

.sales-cell {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333333;
}

.revenue-cell {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #333333;
}

.status-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.6875rem;
  font-weight: 600;
}

.status-tag.in-stock {
  background: rgba(39, 174, 96, 0.1);
  color: #27ae60;
}

.status-tag.low-stock {
  background: rgba(243, 156, 18, 0.1);
  color: #f39c12;
}

.status-tag.out-of-stock {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.insights-section {
  margin-bottom: 24px;
}

.insights-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.insights-card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.insights-card .card-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.insights-card .card-body {
  padding: 24px;
}

.insights-grid-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.insight-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.insight-label {
  font-size: 0.75rem;
  color: #999;
  font-weight: 500;
}

.insight-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #333333;
}

.insight-value.positive {
  color: #27ae60;
}

.segments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.segment-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #F8F9FA;
  border-radius: 8px;
}

.segment-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.segment-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #A87BFF;
}

.segment-name {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333333;
}

.segment-stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.segment-count {
  font-size: 0.6875rem;
  color: #999;
}

.segment-revenue {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #A87BFF;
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
  .overview-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 992px) {
  .insights-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }

  .chart-area {
    margin-left: 40px;
  }

  .chart-x-axis {
    margin-left: 40px;
  }

  .bar-item {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .bar-values {
    grid-column: 1 / -1;
    flex-direction: row;
    justify-content: space-between;
  }

  .insights-grid-inner {
    grid-template-columns: 1fr;
  }

  .data-table th,
  .data-table td {
    padding: 12px 16px;
  }
}

@media (max-width: 480px) {
  .chart-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .time-range-selector {
    width: 100%;
  }

  .time-range-btn {
    width: 100%;
    justify-content: center;
  }

  .bar-item {
    grid-template-columns: 1fr;
  }

  .bar-container {
    order: 3;
  }

  .bar-values {
    order: 2;
  }

  .segment-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .segment-stats {
    align-items: flex-start;
  }

  .data-table {
    font-size: 0.75rem;
  }

  .data-table th,
  .data-table td {
    padding: 10px 12px;
  }
}
</style>
