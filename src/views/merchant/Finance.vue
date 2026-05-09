<template>
  <div class="merchant-dashboard-content">
    <div class="dashboard-content">
      <!-- Page Header -->
      <div class="content-header">
        <div class="header-left">
          <h2 class="section-title">Financial Management</h2>
          <p class="section-subtitle">Track your revenue, transactions, and payouts</p>
        </div>
        <div class="header-right">
          <div class="date-range-picker">
            <div class="date-input-group">
              <input
                type="date"
                class="date-input"
                v-model="dateRange.start"
                @change="applyDateRange"
              />
              <span class="date-separator">to</span>
              <input
                type="date"
                class="date-input"
                v-model="dateRange.end"
                @change="applyDateRange"
              />
            </div>
            <button class="export-btn" @click="toggleExportDropdown">
              <svg class="export-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export
              <svg class="chevron-icon" :class="{ 'is-open': showExportDropdown }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <transition name="dropdown">
              <div v-if="showExportDropdown" class="export-dropdown">
                <button class="export-option" @click="exportToCSV">
                  <svg class="option-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                  Export to CSV
                </button>
                <button class="export-option" @click="exportToPDF">
                  <svg class="option-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M9 15l2 2 4-4" />
                  </svg>
                  Export to PDF
                </button>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>Loading financial data...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-container">
        <p class="error-message">{{ error }}</p>
        <button class="retry-btn" @click="loadFinanceData">Retry</button>
      </div>

      <!-- Dashboard Content -->
      <template v-else>
        <!-- Revenue Summary Cards -->
        <section class="summary-section">
          <div class="summary-grid">
            <div class="summary-card" v-for="card in revenueCards" :key="card.id">
              <div class="card-header">
                <div class="card-icon" :style="{ background: card.iconBg }">
                  <component :is="card.icon" />
                </div>
                <span class="card-label">{{ card.label }}</span>
              </div>
              <div class="card-body">
                <div class="card-value">{{ card.value }}</div>
                <div v-if="card.comparison" class="card-comparison" :class="card.trend">
                  <svg v-if="card.trend === 'up'" class="trend-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                  <svg v-else class="trend-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                  <span class="comparison-value">{{ card.comparison }}</span>
                  <span class="comparison-label">vs last period</span>
                </div>
                <div v-if="card.subtext" class="card-subtext">{{ card.subtext }}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Financial Charts Section -->
        <section class="charts-section">
          <div class="charts-grid">
            <!-- Revenue Trend Chart -->
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">Revenue Trend (Last 30 Days)</h3>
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
                        :d="revenueLinePath"
                        fill="none"
                        stroke="#A87BFF"
                        stroke-width="2"
                        class="chart-line"
                      />
                      <path
                        :d="revenueAreaPath"
                        fill="url(#revenueGradient)"
                        class="chart-area-fill"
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
                    </div>
                  </div>
                  <div class="chart-x-axis">
                    <span v-for="label in chartXLabels" :key="label">{{ label }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Revenue by Payment Method Chart -->
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">Revenue by Payment Method</h3>
              </div>
              <div class="chart-body">
                <div class="payment-method-chart">
                  <div
                    v-for="(method, index) in paymentMethodData"
                    :key="method.name"
                    class="method-item"
                  >
                    <div class="method-header">
                      <div class="method-info">
                        <span class="method-dot" :style="{ background: paymentMethodColors[index] }"></span>
                        <span class="method-name">{{ method.name }}</span>
                      </div>
                      <div class="method-stats">
                        <span class="method-amount">${{ method.amount.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
                        <span class="method-percentage">{{ method.percentage }}%</span>
                      </div>
                    </div>
                    <div class="method-bar-container">
                      <div
                        class="method-bar-fill"
                        :style="{ width: method.percentage + '%', background: paymentMethodColors[index] }"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Transaction History Table -->
        <section class="table-section">
          <div class="table-card">
            <div class="table-header">
              <h3 class="table-title">Transaction History</h3>
              <div class="table-filters">
                <select class="filter-select" v-model="transactionFilters.type" @change="filterTransactions">
                  <option value="">All Types</option>
                  <option value="sale">Sales</option>
                  <option value="refund">Refunds</option>
                  <option value="payout">Payouts</option>
                </select>
                <select class="filter-select" v-model="transactionFilters.status" @change="filterTransactions">
                  <option value="">All Statuses</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
            <div class="table-body">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Payment Method</th>
                    <th>Status</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="transaction in paginatedTransactions"
                    :key="transaction.id"
                    class="transaction-row"
                    @click="viewTransactionDetails(transaction)"
                  >
                    <td>
                      <span class="transaction-id">{{ transaction.id }}</span>
                    </td>
                    <td>
                      <span class="transaction-date">{{ formatDate(transaction.date) }}</span>
                    </td>
                    <td>
                      <div class="type-cell">
                        <svg v-if="transaction.type === 'sale'" class="type-icon sale" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <line x1="12" y1="1" x2="12" y2="23" />
                          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                        <svg v-else-if="transaction.type === 'refund'" class="type-icon refund" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="9 14 4 9 9 4" />
                          <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
                        </svg>
                        <svg v-else-if="transaction.type === 'payout'" class="type-icon payout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                          <line x1="1" y1="10" x2="23" y2="10" />
                        </svg>
                        <span class="type-label">{{ formatTransactionType(transaction.type) }}</span>
                      </div>
                    </td>
                    <td>
                      <span class="amount-cell" :class="{ negative: transaction.amount < 0 }">
                        {{ transaction.amount < 0 ? '-' : '' }}${{ Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}
                      </span>
                    </td>
                    <td>
                      <span class="payment-method">{{ transaction.paymentMethod }}</span>
                    </td>
                    <td>
                      <span class="status-badge" :class="transaction.status">
                        {{ formatStatus(transaction.status) }}
                      </span>
                    </td>
                    <td>
                      <span class="description-cell">{{ transaction.description }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <!-- Pagination -->
            <div class="table-pagination" v-if="totalPages > 1">
              <button
                class="pagination-btn"
                :disabled="currentPage === 1"
                @click="currentPage--"
              >
                Previous
              </button>
              <span class="pagination-info">
                Page {{ currentPage }} of {{ totalPages }}
              </span>
              <button
                class="pagination-btn"
                :disabled="currentPage === totalPages"
                @click="currentPage++"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <!-- Payout Information Section -->
        <section class="payout-section">
          <div class="payout-grid">
            <div class="payout-info-card">
              <div class="card-header">
                <h3 class="card-title">Payout Information</h3>
              </div>
              <div class="card-body">
                <div class="payout-details">
                  <div class="detail-row">
                    <span class="detail-label">Next Payout Date:</span>
                    <span class="detail-value highlight">{{ formatPayoutDate() }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Payout Method:</span>
                    <span class="detail-value">
                      <svg class="bank-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                        <line x1="1" y1="10" x2="23" y2="10" />
                      </svg>
                      Bank Transfer (xxxxx1234)
                    </span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Available Balance:</span>
                    <span class="detail-value balance">${{ revenueSummary.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Pending Payout:</span>
                    <span class="detail-value">${{ revenueSummary.pendingPayout.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</span>
                  </div>
                </div>
                <button class="request-payout-btn" @click="handleRequestPayout" :disabled="loading || revenueSummary.availableBalance < 50">
                  <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <polyline points="19 12 12 19 5 12" />
                  </svg>
                  Request Payout
                </button>
              </div>
            </div>

            <div class="payout-history-card">
              <div class="card-header">
                <h3 class="card-title">Payout History</h3>
                <router-link to="/merchant/finance/payouts" class="view-all-link">View All</router-link>
              </div>
              <div class="card-body">
                <div class="payout-history-list">
                  <div
                    v-for="payout in recentPayouts"
                    :key="payout.id"
                    class="payout-history-item"
                  >
                    <div class="payout-info">
                      <span class="payout-id">{{ payout.id }}</span>
                      <span class="payout-date">{{ formatDate(payout.date) }}</span>
                    </div>
                    <div class="payout-amount">${{ payout.amount.toLocaleString('en-US', { minimumFractionDigits: 2 }) }}</div>
                    <span class="payout-status completed">Completed</span>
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
import { ref, computed, onMounted, onUnmounted, h } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

// State
const loading = ref(false)
const error = ref(null)
const showExportDropdown = ref(false)
const showTooltip = ref(false)
const tooltipData = ref({ date: '', revenue: 0 })
const tooltipStyle = ref({})
const currentPage = ref(1)
const itemsPerPage = 10

const dateRange = ref({
  start: '',
  end: ''
})

const transactionFilters = ref({
  type: '',
  status: ''
})

// Icon Components
const RevenueIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('line', { x1: '12', y1: '1', x2: '12', y2: '23' }),
      h('path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
    ])
  }
}

const PayoutIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('rect', { x: '1', y: '4', width: '22', height: '16', rx: '2', ry: '2' }),
      h('line', { x1: '1', y1: '10', x2: '23', y2: '10' })
    ])
  }
}

const BalanceIcon = {
  render() {
    return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
      h('path', { d: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
    ])
  }
}

// Computed Properties
const revenueSummary = computed(() => store.state.finance.revenueSummary || {
  totalRevenue: 0,
  pendingPayout: 0,
  availableBalance: 0
})

const transactions = computed(() => store.state.finance.transactions || [])
const payouts = computed(() => store.state.finance.payouts || [])

const revenueCards = computed(() => [
  {
    id: 1,
    label: 'Total Revenue',
    value: `$${revenueSummary.value.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    comparison: '+12.5%',
    trend: 'up',
    icon: RevenueIcon,
    iconBg: 'rgba(168, 123, 255, 0.1)'
  },
  {
    id: 2,
    label: 'Pending Payout',
    value: `$${revenueSummary.value.pendingPayout.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    subtext: 'Amount waiting to be transferred',
    icon: PayoutIcon,
    iconBg: 'rgba(241, 196, 15, 0.1)'
  },
  {
    id: 3,
    label: 'Available Balance',
    value: `$${revenueSummary.value.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    subtext: 'Ready for payout',
    icon: BalanceIcon,
    iconBg: 'rgba(46, 204, 113, 0.1)'
  }
])

const revenueTrend = computed(() => {
  const last30Days = []
  const today = new Date()
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split('T')[0]
    
    const dayTransactions = transactions.value.filter(t => {
      const tDate = new Date(t.date).toISOString().split('T')[0]
      return tDate === dateStr && t.type === 'sale' && t.status === 'completed'
    })
    
    const revenue = dayTransactions.reduce((sum, t) => sum + t.amount, 0)
    last30Days.push({
      date: dateStr,
      revenue: revenue
    })
  }
  
  return last30Days
})

const paymentMethodData = computed(() => {
  const methodMap = {}
  
  transactions.value.forEach(t => {
    if (t.type === 'sale' && t.status === 'completed') {
      if (!methodMap[t.paymentMethod]) {
        methodMap[t.paymentMethod] = 0
      }
      methodMap[t.paymentMethod] += t.amount
    }
  })
  
  const total = Object.values(methodMap).reduce((sum, amount) => sum + amount, 0)
  
  return Object.entries(methodMap).map(([name, amount]) => ({
    name,
    amount,
    percentage: total > 0 ? ((amount / total) * 100).toFixed(1) : 0
  })).sort((a, b) => b.amount - a.amount)
})

const paymentMethodColors = [
  '#A87BFF',
  '#3498db',
  '#27ae60',
  '#f39c12',
  '#e74c3c'
]

const filteredTransactions = computed(() => {
  let result = [...transactions.value]
  
  if (transactionFilters.value.type) {
    result = result.filter(t => t.type === transactionFilters.value.type)
  }
  
  if (transactionFilters.value.status) {
    result = result.filter(t => t.status === transactionFilters.value.status)
  }
  
  if (dateRange.value.start) {
    result = result.filter(t => new Date(t.date) >= new Date(dateRange.value.start))
  }
  
  if (dateRange.value.end) {
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)
    result = result.filter(t => new Date(t.date) <= endDate)
  }
  
  return result.sort((a, b) => new Date(b.date) - new Date(a.date))
})

const paginatedTransactions = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredTransactions.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(filteredTransactions.value.length / itemsPerPage))

const recentPayouts = computed(() => {
  return payouts.value.slice(0, 5)
})

const chartYTicks = computed(() => {
  if (revenueTrend.value.length === 0) return ['$0', '$500', '$1k', '$1.5k', '$2k']
  const maxRevenue = Math.max(...revenueTrend.value.map(d => d.revenue))
  const roundedMax = Math.ceil(maxRevenue / 500) * 500
  
  if (roundedMax >= 1000) {
    return ['$0', '$500', '$1k', '$1.5k', '$2k']
  }
  return ['$0', '$250', '$500', '$750', '$1k']
})

const chartXLabels = computed(() => {
  if (revenueTrend.value.length === 0) return []
  return revenueTrend.value.map((d, i) => {
    if (i % 5 === 0) {
      const date = new Date(d.date)
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }
    return ''
  })
})

const revenueLinePath = computed(() => {
  if (revenueTrend.value.length === 0) return ''
  
  const maxRevenue = Math.max(...revenueTrend.value.map(d => d.revenue), 1)
  const points = revenueTrend.value.map((d, i) => {
    const x = (i / (revenueTrend.value.length - 1)) * 600
    const y = 200 - (d.revenue / maxRevenue) * 200
    return `${x},${y}`
  })
  return `M ${points.join(' L ')}`
})

const revenueAreaPath = computed(() => {
  if (!revenueLinePath.value) return ''
  return `${revenueLinePath.value} L 600,200 L 0,200 Z`
})

// Methods
const loadFinanceData = async () => {
  loading.value = true
  error.value = null
  
  try {
    const result = await store.dispatch('finance/fetchFinanceData')
    if (!result.success) {
      error.value = result.message || 'Failed to load financial data'
      console.error(error.value)
    }
  } catch (err) {
    error.value = 'Failed to load financial data. Please try again.'
    console.error(error.value)
  } finally {
    loading.value = false
  }
}

const toggleExportDropdown = () => {
  showExportDropdown.value = !showExportDropdown.value
}

const exportToCSV = () => {
  showExportDropdown.value = false
  console.log('Exporting to CSV...')
  console.log('Export to CSV', {
    startDate: dateRange.value.start,
    endDate: dateRange.value.end,
    transactions: filteredTransactions.value
  })
}

const exportToPDF = () => {
  showExportDropdown.value = false
  console.log('Exporting to PDF...')
  console.log('Export to PDF', {
    startDate: dateRange.value.start,
    endDate: dateRange.value.end,
    transactions: filteredTransactions.value
  })
}

const applyDateRange = () => {
  currentPage.value = 1
  console.log('Date range applied')
}

const filterTransactions = () => {
  currentPage.value = 1
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatPayoutDate = () => {
  if (revenueSummary.value.nextPayout) {
    const date = new Date(revenueSummary.value.nextPayout.estimatedDate)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
  return 'Not scheduled'
}

const formatTransactionType = (type) => {
  const types = {
    sale: 'Sale',
    refund: 'Refund',
    payout: 'Payout'
  }
  return types[type] || type
}

const formatStatus = (status) => {
  const statuses = {
    completed: 'Completed',
    pending: 'Pending',
    failed: 'Failed'
  }
  return statuses[status] || status
}

const viewTransactionDetails = (transaction) => {
  console.log(`Viewing transaction: ${transaction.id}`)
  console.log('Transaction details:', transaction)
}

const handleRequestPayout = async () => {
  if (revenueSummary.value.availableBalance < 50) {
    console.warn('Minimum payout amount is $50')
    return
  }
  
  loading.value = true
  try {
    const result = await store.dispatch('finance/requestPayout')
    if (result.success) {
      console.log(`Payout request submitted successfully! Amount: $${result.data.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`)
      await loadFinanceData()
    } else {
      console.error(result.message || 'Failed to request payout')
    }
  } catch (err) {
    console.error('Failed to request payout:', err)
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
  if (!event.target.closest('.date-range-picker')) {
    showExportDropdown.value = false
  }
}

onMounted(() => {
  loadFinanceData()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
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

.header-right {
  display: flex;
  gap: 12px;
}

.date-range-picker {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
}

.date-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #FFFFFF;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.date-input {
  padding: 6px 8px;
  border: none;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #333333;
  background: transparent;
  cursor: pointer;
}

.date-input:focus {
  outline: none;
}

.date-separator {
  font-size: 0.75rem;
  color: #999;
}

.export-btn {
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

.export-btn:hover {
  border-color: #A87BFF;
  box-shadow: 0 2px 8px rgba(168, 123, 255, 0.15);
}

.export-icon {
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

.export-dropdown {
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

.export-option {
  display: flex;
  align-items: center;
  gap: 12px;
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

.export-option:hover {
  background: rgba(168, 123, 255, 0.08);
  color: #A87BFF;
}

.option-icon {
  width: 16px;
  height: 16px;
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

.summary-section {
  margin-bottom: 24px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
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

.card-subtext {
  font-size: 0.75rem;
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

.payment-method-chart {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.method-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.method-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.method-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.method-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.method-name {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333333;
}

.method-stats {
  display: flex;
  gap: 16px;
  align-items: center;
}

.method-amount {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #333333;
}

.method-percentage {
  font-size: 0.75rem;
  color: #999;
  min-width: 50px;
  text-align: right;
}

.method-bar-container {
  height: 8px;
  background: #F5F5F5;
  border-radius: 4px;
  overflow: hidden;
}

.method-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.table-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.table-filters {
  display: flex;
  gap: 12px;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 6px;
  font-size: 0.8125rem;
  color: #333333;
  background: #FFFFFF;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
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
  cursor: pointer;
}

.transaction-row {
  transition: background 0.2s ease;
}

.transaction-id {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #A87BFF;
  font-family: 'Courier New', monospace;
}

.transaction-date {
  font-size: 0.8125rem;
  color: #666;
}

.type-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.type-icon {
  width: 16px;
  height: 16px;
}

.type-icon.sale {
  color: #27ae60;
}

.type-icon.refund {
  color: #e74c3c;
}

.type-icon.payout {
  color: #3498db;
}

.type-label {
  font-size: 0.8125rem;
  color: #333333;
}

.amount-cell {
  font-size: 0.8125rem;
  font-weight: 600;
}

.amount-cell.negative {
  color: #e74c3c;
}

.payment-method {
  font-size: 0.8125rem;
  color: #333333;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.completed {
  background: rgba(39, 174, 96, 0.1);
  color: #27ae60;
}

.status-badge.pending {
  background: rgba(243, 156, 18, 0.1);
  color: #f39c12;
}

.status-badge.failed {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
}

.description-cell {
  font-size: 0.8125rem;
  color: #666;
  max-width: 250px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.pagination-btn {
  padding: 8px 16px;
  background: #FFFFFF;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333333;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #A87BFF;
  color: #A87BFF;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 0.8125rem;
  color: #666;
}

.payout-section {
  margin-bottom: 24px;
}

.payout-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.payout-info-card,
.payout-history-card {
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.payout-info-card .card-header,
.payout-history-card .card-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.payout-history-card .card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.card-body {
  padding: 24px;
}

.payout-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  font-size: 0.8125rem;
  color: #666;
}

.detail-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-value.highlight {
  color: #A87BFF;
  font-weight: 600;
}

.detail-value.balance {
  color: #27ae60;
  font-weight: 600;
}

.bank-icon {
  width: 16px;
  height: 16px;
  color: #A87BFF;
}

.request-payout-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px 24px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.request-payout-btn:hover:not(:disabled) {
  background: #9665ff;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
  transform: translateY(-2px);
}

.request-payout-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon {
  width: 18px;
  height: 18px;
}

.payout-history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payout-history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #F8F9FA;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.payout-history-item:hover {
  background: #F0F1F3;
}

.payout-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.payout-id {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #333333;
  font-family: 'Courier New', monospace;
}

.payout-date {
  font-size: 0.75rem;
  color: #999;
}

.payout-amount {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333333;
}

.payout-status {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: capitalize;
}

.payout-status.completed {
  background: rgba(39, 174, 96, 0.1);
  color: #27ae60;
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
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .payout-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 992px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .content-header {
    flex-direction: column;
    align-items: stretch;
  }

  .header-right {
    display: flex;
    justify-content: flex-end;
  }

  .date-range-picker {
    flex-direction: column;
    align-items: stretch;
  }

  .date-input-group {
    width: 100%;
  }

  .export-btn {
    width: 100%;
    justify-content: center;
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

  .table-filters {
    flex-direction: column;
    width: 100%;
  }

  .filter-select {
    width: 100%;
  }

  .data-table th,
  .data-table td {
    padding: 12px 16px;
  }

  .payout-history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .chart-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .data-table {
    font-size: 0.75rem;
  }

  .data-table th,
  .data-table td {
    padding: 10px 12px;
  }

  .description-cell {
    max-width: 150px;
  }
}
</style>
