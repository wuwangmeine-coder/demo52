const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const salesOverview = {
  revenue: 45678.90,
  orders: 1234,
  averageOrderValue: 37.02,
  growthPercentage: 12.5
};

const salesTrend = [
  { date: '2024-01-01', sales: 1250.50, orders: 45 },
  { date: '2024-01-02', sales: 1380.75, orders: 52 },
  { date: '2024-01-03', sales: 1120.25, orders: 38 },
  { date: '2024-01-04', sales: 1560.00, orders: 61 },
  { date: '2024-01-05', sales: 1890.50, orders: 73 },
  { date: '2024-01-06', sales: 2100.25, orders: 85 },
  { date: '2024-01-07', sales: 1950.75, orders: 78 },
  { date: '2024-01-08', sales: 1680.00, orders: 65 },
  { date: '2024-01-09', sales: 1420.50, orders: 55 },
  { date: '2024-01-10', sales: 1750.25, orders: 68 },
  { date: '2024-01-11', sales: 1980.75, orders: 76 },
  { date: '2024-01-12', sales: 2250.00, orders: 89 },
  { date: '2024-01-13', sales: 2450.50, orders: 95 },
  { date: '2024-01-14', sales: 2180.25, orders: 82 }
];

const categoryPerformance = [
  { category: 'Electronics', revenue: 18500.00, orders: 425, growth: 15.2 },
  { category: 'Clothing', revenue: 12300.50, orders: 380, growth: 8.7 },
  { category: 'Home & Garden', revenue: 8900.25, orders: 245, growth: 22.1 },
  { category: 'Sports', revenue: 5978.15, orders: 184, growth: -3.5 }
];

const topProducts = [
  { productId: 'P001', name: 'Wireless Bluetooth Headphones', sales: 285, revenue: 28497.15 },
  { productId: 'P002', name: 'Smart Watch Pro', sales: 198, revenue: 35638.02 },
  { productId: 'P003', name: 'Organic Cotton T-Shirt', sales: 356, revenue: 10676.44 },
  { productId: 'P006', name: 'LED Desk Lamp', sales: 245, revenue: 11267.55 },
  { productId: 'P004', name: 'Stainless Steel Water Bottle', sales: 189, revenue: 6613.11 }
];

const customerInsights = {
  totalCustomers: 2845,
  newCustomers: 312,
  returningCustomers: 2533,
  averageCustomerLifetimeValue: 156.78,
  topCustomerSegments: [
    { segment: 'High Spenders', count: 245, revenue: 25600.00 },
    { segment: 'Frequent Buyers', count: 580, revenue: 18900.50 },
    { segment: 'New Customers', count: 312, revenue: 8500.25 }
  ]
};

export const mockAnalytics = {
  async getSalesOverview() {
    await delay(200);
    return { success: true, data: salesOverview };
  },

  async getSalesTrend(period = '14d') {
    await delay(250);
    let data = [...salesTrend];
    if (period === '7d') {
      data = data.slice(-7);
    } else if (period === '30d') {
      data = [...data, ...data.slice(-2)];
    }
    return { success: true, data };
  },

  async getCategoryPerformance() {
    await delay(300);
    return { success: true, data: categoryPerformance };
  },

  async getTopProducts(limit = 5) {
    await delay(250);
    return { success: true, data: topProducts.slice(0, limit) };
  },

  async getCustomerInsights() {
    await delay(300);
    return { success: true, data: customerInsights };
  },

  async getDashboardSummary() {
    await delay(350);
    return {
      success: true,
      data: {
        salesOverview,
        recentTrend: salesTrend.slice(-7),
        topCategories: categoryPerformance.slice(0, 3),
        customerHighlights: {
          totalCustomers: customerInsights.totalCustomers,
          newCustomers: customerInsights.newCustomers
        }
      }
    };
  }
};
