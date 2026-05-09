const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const revenueSummary = {
  totalRevenue: 45678.90,
  pendingPayout: 3250.75,
  availableBalance: 12450.50,
  lastPayout: {
    amount: 8500.00,
    date: '2024-01-10T10:00:00Z',
    status: 'completed'
  },
  nextPayout: {
    estimatedAmount: 3250.75,
    estimatedDate: '2024-01-25T10:00:00Z'
  }
};

let transactions = [
  {
    id: 'TXN-2024-001',
    date: '2024-01-15T14:35:00Z',
    type: 'sale',
    amount: 146.79,
    status: 'completed',
    description: 'Order ORD-2024-001',
    orderId: 'ORD-2024-001',
    paymentMethod: 'Credit Card',
    fee: 4.55
  },
  {
    id: 'TXN-2024-002',
    date: '2024-01-16T10:20:00Z',
    type: 'sale',
    amount: 88.97,
    status: 'completed',
    description: 'Order ORD-2024-002',
    orderId: 'ORD-2024-002',
    paymentMethod: 'PayPal',
    fee: 3.60
  },
  {
    id: 'TXN-2024-003',
    date: '2024-01-17T09:35:00Z',
    type: 'pending',
    amount: 129.97,
    status: 'pending',
    description: 'Order ORD-2024-003 - Payment pending',
    orderId: 'ORD-2024-003',
    paymentMethod: 'Bank Transfer',
    fee: 0
  },
  {
    id: 'TXN-2024-004',
    date: '2024-01-10T11:05:00Z',
    type: 'sale',
    amount: 171.99,
    status: 'completed',
    description: 'Order ORD-2024-004',
    orderId: 'ORD-2024-004',
    paymentMethod: 'Credit Card',
    fee: 5.29
  },
  {
    id: 'TXN-2024-005',
    date: '2024-01-15T10:05:00Z',
    type: 'refund',
    amount: -44.99,
    status: 'completed',
    description: 'Refund for Order ORD-2024-005',
    orderId: 'ORD-2024-005',
    paymentMethod: 'Credit Card',
    fee: -1.30
  },
  {
    id: 'TXN-2024-006',
    date: '2024-01-10T10:00:00Z',
    type: 'payout',
    amount: -8500.00,
    status: 'completed',
    description: 'Payout to bank account',
    reference: 'PAYOUT-2024-001',
    paymentMethod: 'Bank Transfer',
    fee: 0
  },
  {
    id: 'TXN-2024-007',
    date: '2024-01-14T16:00:00Z',
    type: 'sale',
    amount: 234.50,
    status: 'completed',
    description: 'Order ORD-2024-006',
    orderId: 'ORD-2024-006',
    paymentMethod: 'Credit Card',
    fee: 7.10
  },
  {
    id: 'TXN-2024-008',
    date: '2024-01-13T11:30:00Z',
    type: 'sale',
    amount: 89.99,
    status: 'completed',
    description: 'Order ORD-2024-007',
    orderId: 'ORD-2024-007',
    paymentMethod: 'PayPal',
    fee: 3.64
  }
];

const payoutHistory = [
  {
    id: 'PAYOUT-2024-001',
    amount: 8500.00,
    date: '2024-01-10T10:00:00Z',
    status: 'completed',
    bankAccount: 'xxxxx1234',
    processedDate: '2024-01-12T10:00:00Z'
  },
  {
    id: 'PAYOUT-2023-012',
    amount: 7250.50,
    date: '2023-12-28T10:00:00Z',
    status: 'completed',
    bankAccount: 'xxxxx1234',
    processedDate: '2023-12-30T10:00:00Z'
  },
  {
    id: 'PAYOUT-2023-011',
    amount: 9100.25,
    date: '2023-12-15T10:00:00Z',
    status: 'completed',
    bankAccount: 'xxxxx1234',
    processedDate: '2023-12-17T10:00:00Z'
  }
];

export const mockFinance = {
  async getRevenueSummary() {
    await delay(250);
    return { success: true, data: revenueSummary };
  },

  async getTransactionHistory(filters = {}) {
    await delay(300);
    let result = [...transactions];
    
    if (filters.type) {
      result = result.filter(t => t.type === filters.type);
    }
    if (filters.status) {
      result = result.filter(t => t.status === filters.status);
    }
    if (filters.startDate) {
      result = result.filter(t => new Date(t.date) >= new Date(filters.startDate));
    }
    if (filters.endDate) {
      result = result.filter(t => new Date(t.date) <= new Date(filters.endDate));
    }
    
    result.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    return { success: true, data: result, total: result.length };
  },

  async getTransactionById(id) {
    await delay(200);
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) {
      return { success: false, message: 'Transaction not found' };
    }
    return { success: true, data: transaction };
  },

  async getPayoutHistory() {
    await delay(250);
    return { success: true, data: payoutHistory };
  },

  async getPayoutInfo() {
    await delay(200);
    return {
      success: true,
      data: {
        pendingPayout: revenueSummary.pendingPayout,
        nextPayoutDate: revenueSummary.nextPayout.estimatedDate,
        payoutSchedule: 'bi-weekly',
        minimumPayout: 50.00
      }
    };
  },

  async requestPayout() {
    await delay(400);
    if (revenueSummary.availableBalance < 50) {
      return { success: false, message: 'Insufficient balance for payout' };
    }
    const payoutAmount = revenueSummary.availableBalance;
    return {
      success: true,
      message: 'Payout request submitted successfully',
      data: {
        amount: payoutAmount,
        estimatedArrival: '2-3 business days'
      }
    };
  },

  async getFinancialReport(period = 'monthly') {
    await delay(350);
    const sales = transactions.filter(t => t.type === 'sale' && t.status === 'completed');
    const refunds = transactions.filter(t => t.type === 'refund' && t.status === 'completed');
    
    const totalSales = sales.reduce((sum, t) => sum + t.amount, 0);
    const totalRefunds = Math.abs(refunds.reduce((sum, t) => sum + t.amount, 0));
    const totalFees = transactions.reduce((sum, t) => sum + t.fee, 0);
    
    return {
      success: true,
      data: {
        period,
        totalSales,
        totalRefunds,
        netRevenue: totalSales - totalRefunds,
        totalFees: Math.abs(totalFees),
        transactionCount: transactions.length,
        averageTransactionValue: totalSales / sales.length
      }
    };
  }
};
