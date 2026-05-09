const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let afterSalesRequests = [
  {
    id: 'ASR-2024-001',
    orderId: 'ORD-2024-001',
    customerId: 'U001',
    type: 'return',
    reason: 'Product defective - headphones not charging',
    amount: 99.99,
    status: 'pending',
    items: [
      { productId: 'P001', name: 'Wireless Bluetooth Headphones', quantity: 1, reason: 'Defective' }
    ],
    timeline: [
      { status: 'requested', time: '2024-01-18T10:30:00Z', note: 'Return request submitted' }
    ],
    createdAt: '2024-01-18T10:30:00Z',
    updatedAt: '2024-01-18T10:30:00Z'
  },
  {
    id: 'ASR-2024-002',
    orderId: 'ORD-2024-004',
    customerId: 'U004',
    type: 'refund',
    reason: 'Changed mind - item unopened',
    amount: 179.99,
    status: 'approved',
    items: [
      { productId: 'P002', name: 'Smart Watch Pro', quantity: 1, reason: 'Changed mind' }
    ],
    timeline: [
      { status: 'requested', time: '2024-01-14T15:00:00Z', note: 'Refund request submitted' },
      { status: 'approved', time: '2024-01-15T09:00:00Z', note: 'Refund approved by support team' },
      { status: 'processing', time: '2024-01-15T14:00:00Z', note: 'Refund being processed' }
    ],
    createdAt: '2024-01-14T15:00:00Z',
    updatedAt: '2024-01-15T14:00:00Z'
  },
  {
    id: 'ASR-2024-003',
    orderId: 'ORD-2024-002',
    customerId: 'U002',
    type: 'exchange',
    reason: 'Wrong size - need medium instead of large',
    amount: 24.99,
    status: 'completed',
    items: [
      { productId: 'P003', name: 'Organic Cotton T-Shirt', quantity: 1, reason: 'Size exchange' }
    ],
    timeline: [
      { status: 'requested', time: '2024-01-17T11:00:00Z', note: 'Exchange request submitted' },
      { status: 'approved', time: '2024-01-17T16:00:00Z', note: 'Exchange approved' },
      { status: 'shipped', time: '2024-01-18T10:00:00Z', note: 'Replacement item shipped' },
      { status: 'completed', time: '2024-01-20T14:00:00Z', note: 'Exchange completed successfully' }
    ],
    createdAt: '2024-01-17T11:00:00Z',
    updatedAt: '2024-01-20T14:00:00Z'
  },
  {
    id: 'ASR-2024-004',
    orderId: 'ORD-2024-003',
    customerId: 'U003',
    type: 'return',
    reason: 'Product damaged during shipping',
    amount: 34.99,
    status: 'rejected',
    items: [
      { productId: 'P004', name: 'Stainless Steel Water Bottle', quantity: 1, reason: 'Damaged' }
    ],
    timeline: [
      { status: 'requested', time: '2024-01-18T09:00:00Z', note: 'Return request submitted' },
      { status: 'under_review', time: '2024-01-18T14:00:00Z', note: 'Under review by support team' },
      { status: 'rejected', time: '2024-01-19T10:00:00Z', note: 'Insufficient evidence of damage' }
    ],
    createdAt: '2024-01-18T09:00:00Z',
    updatedAt: '2024-01-19T10:00:00Z'
  },
  {
    id: 'ASR-2024-005',
    orderId: 'ORD-2024-001',
    customerId: 'U001',
    type: 'refund',
    reason: 'Item not as described',
    amount: 20.00,
    status: 'pending',
    items: [
      { productId: 'P002', name: 'Phone Case Premium', quantity: 2, reason: 'Not as described' }
    ],
    timeline: [
      { status: 'requested', time: '2024-01-19T16:00:00Z', note: 'Partial refund request submitted' }
    ],
    createdAt: '2024-01-19T16:00:00Z',
    updatedAt: '2024-01-19T16:00:00Z'
  }
];

const generateId = () => 'ASR-' + Date.now();

export const mockAfterSales = {
  async fetchAll(filters = {}) {
    await delay(300);
    let result = [...afterSalesRequests];
    
    if (filters.status) {
      result = result.filter(r => r.status === filters.status);
    }
    if (filters.type) {
      result = result.filter(r => r.type === filters.type);
    }
    if (filters.orderId) {
      result = result.filter(r => r.orderId === filters.orderId);
    }
    if (filters.customerId) {
      result = result.filter(r => r.customerId === filters.customerId);
    }
    
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return { success: true, data: result, total: result.length };
  },

  async fetchById(id) {
    await delay(200);
    const request = afterSalesRequests.find(r => r.id === id);
    if (!request) {
      return { success: false, message: 'After-sales request not found' };
    }
    return { success: true, data: request };
  },

  async create(requestData) {
    await delay(400);
    const newRequest = {
      ...requestData,
      id: generateId(),
      status: 'pending',
      timeline: [
        { status: 'requested', time: new Date().toISOString(), note: requestData.reason || 'Request submitted' }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    afterSalesRequests.push(newRequest);
    return { success: true, data: newRequest };
  },

  async updateStatus(id, status, note = '') {
    await delay(350);
    const request = afterSalesRequests.find(r => r.id === id);
    if (!request) {
      return { success: false, message: 'After-sales request not found' };
    }
    request.status = status;
    request.timeline.push({
      status,
      time: new Date().toISOString(),
      note
    });
    request.updatedAt = new Date().toISOString();
    return { success: true, data: request };
  },

  async approveRequest(id, note = 'Request approved') {
    await delay(350);
    const request = afterSalesRequests.find(r => r.id === id);
    if (!request) {
      return { success: false, message: 'After-sales request not found' };
    }
    request.status = 'approved';
    request.timeline.push({
      status: 'approved',
      time: new Date().toISOString(),
      note
    });
    request.updatedAt = new Date().toISOString();
    return { success: true, data: request };
  },

  async rejectRequest(id, note = 'Request rejected') {
    await delay(350);
    const request = afterSalesRequests.find(r => r.id === id);
    if (!request) {
      return { success: false, message: 'After-sales request not found' };
    }
    request.status = 'rejected';
    request.timeline.push({
      status: 'rejected',
      time: new Date().toISOString(),
      note
    });
    request.updatedAt = new Date().toISOString();
    return { success: true, data: request };
  },

  async addNote(id, note) {
    await delay(250);
    const request = afterSalesRequests.find(r => r.id === id);
    if (!request) {
      return { success: false, message: 'After-sales request not found' };
    }
    request.timeline.push({
      status: request.status,
      time: new Date().toISOString(),
      note
    });
    request.updatedAt = new Date().toISOString();
    return { success: true, data: request };
  },

  async getStatistics() {
    await delay(300);
    const total = afterSalesRequests.length;
    const pending = afterSalesRequests.filter(r => r.status === 'pending').length;
    const approved = afterSalesRequests.filter(r => r.status === 'approved').length;
    const rejected = afterSalesRequests.filter(r => r.status === 'rejected').length;
    const completed = afterSalesRequests.filter(r => r.status === 'completed').length;
    
    const byType = {
      return: afterSalesRequests.filter(r => r.type === 'return').length,
      refund: afterSalesRequests.filter(r => r.type === 'refund').length,
      exchange: afterSalesRequests.filter(r => r.type === 'exchange').length
    };
    
    return {
      success: true,
      data: {
        total,
        pending,
        approved,
        rejected,
        completed,
        byType
      }
    };
  }
};
