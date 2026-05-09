const orders = [
  {
    id: 'ORD-2024-001',
    status: 'shipped',
    paymentStatus: 'paid',
    orderDate: '2024-01-15T14:30:00Z',
    customer: {
      id: 'U001',
      name: 'TestConsumer',
      email: 'consumer@test.com',
      phone: '+1 234 567 8900'
    },
    shippingAddress: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001',
      country: 'USA'
    },
    billingAddress: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001',
      country: 'USA'
    },
    items: [
      {
        productId: 'P001',
        name: 'Wireless Bluetooth Headphones',
        sku: 'WH-001',
        quantity: 1,
        unitPrice: 99.99,
        image: '/photos/products/headphones-1.jpg'
      },
      {
        productId: 'P002',
        name: 'Phone Case Premium',
        sku: 'PC-002',
        quantity: 2,
        unitPrice: 20.00,
        image: '/photos/products/phonecase-1.jpg'
      }
    ],
    pricing: {
      subtotal: 139.99,
      shipping: 5.00,
      discount: 8.20,
      tax: 10.00,
      total: 146.79
    },
    timeline: [
      { status: 'pending_payment', time: '2024-01-15T14:30:00Z', note: 'Order placed' },
      { status: 'paid', time: '2024-01-15T14:32:00Z', note: 'Payment received' },
      { status: 'processing', time: '2024-01-15T16:00:00Z', note: 'Item packed' },
      { status: 'shipped', time: '2024-01-16T09:00:00Z', note: 'Shipped via FedEx', tracking: '123456' }
    ],
    notes: []
  },
  {
    id: 'ORD-2024-002',
    status: 'processing',
    paymentStatus: 'paid',
    orderDate: '2024-01-16T10:15:00Z',
    customer: {
      id: 'U002',
      name: 'John Doe',
      email: 'john.doe@test.com',
      phone: '+1 234 567 8901'
    },
    shippingAddress: {
      street: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zip: '90001',
      country: 'USA'
    },
    billingAddress: {
      street: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zip: '90001',
      country: 'USA'
    },
    items: [
      {
        productId: 'P003',
        name: 'Organic Cotton T-Shirt',
        sku: 'TS-003',
        quantity: 3,
        unitPrice: 24.99,
        image: '/photos/products/tshirt-1.jpg'
      }
    ],
    pricing: {
      subtotal: 74.97,
      shipping: 8.00,
      discount: 0,
      tax: 6.00,
      total: 88.97
    },
    timeline: [
      { status: 'pending_payment', time: '2024-01-16T10:15:00Z', note: 'Order placed' },
      { status: 'paid', time: '2024-01-16T10:17:00Z', note: 'Payment received' },
      { status: 'processing', time: '2024-01-16T14:00:00Z', note: 'Processing order' }
    ],
    notes: []
  },
  {
    id: 'ORD-2024-003',
    status: 'pending_payment',
    paymentStatus: 'unpaid',
    orderDate: '2024-01-17T09:30:00Z',
    customer: {
      id: 'U003',
      name: 'Jane Smith',
      email: 'jane.smith@test.com',
      phone: '+1 234 567 8902'
    },
    shippingAddress: {
      street: '789 Pine Rd',
      city: 'Chicago',
      state: 'IL',
      zip: '60601',
      country: 'USA'
    },
    billingAddress: {
      street: '789 Pine Rd',
      city: 'Chicago',
      state: 'IL',
      zip: '60601',
      country: 'USA'
    },
    items: [
      {
        productId: 'P004',
        name: 'Stainless Steel Water Bottle',
        sku: 'WB-004',
        quantity: 2,
        unitPrice: 34.99,
        image: '/photos/products/bottle-1.jpg'
      },
      {
        productId: 'P006',
        name: 'LED Desk Lamp',
        sku: 'DL-006',
        quantity: 1,
        unitPrice: 45.99,
        image: '/photos/products/desklamp-1.jpg'
      }
    ],
    pricing: {
      subtotal: 115.97,
      shipping: 10.00,
      discount: 5.00,
      tax: 9.00,
      total: 129.97
    },
    timeline: [
      { status: 'pending_payment', time: '2024-01-17T09:30:00Z', note: 'Order placed' }
    ],
    notes: []
  },
  {
    id: 'ORD-2024-004',
    status: 'delivered',
    paymentStatus: 'paid',
    orderDate: '2024-01-10T11:00:00Z',
    customer: {
      id: 'U004',
      name: 'Bob Wilson',
      email: 'bob.wilson@test.com',
      phone: '+1 234 567 8903'
    },
    shippingAddress: {
      street: '321 Elm St',
      city: 'Houston',
      state: 'TX',
      zip: '77001',
      country: 'USA'
    },
    billingAddress: {
      street: '321 Elm St',
      city: 'Houston',
      state: 'TX',
      zip: '77001',
      country: 'USA'
    },
    items: [
      {
        productId: 'P002',
        name: 'Smart Watch Pro',
        sku: 'SW-002',
        quantity: 1,
        unitPrice: 179.99,
        image: '/photos/products/smartwatch-1.jpg'
      }
    ],
    pricing: {
      subtotal: 179.99,
      shipping: 0,
      discount: 20.00,
      tax: 12.00,
      total: 171.99
    },
    timeline: [
      { status: 'pending_payment', time: '2024-01-10T11:00:00Z', note: 'Order placed' },
      { status: 'paid', time: '2024-01-10T11:02:00Z', note: 'Payment received' },
      { status: 'processing', time: '2024-01-10T15:00:00Z', note: 'Item packed' },
      { status: 'shipped', time: '2024-01-11T09:00:00Z', note: 'Shipped via UPS', tracking: '789012' },
      { status: 'delivered', time: '2024-01-13T14:30:00Z', note: 'Delivered successfully' }
    ],
    notes: []
  },
  {
    id: 'ORD-2024-005',
    status: 'cancelled',
    paymentStatus: 'refunded',
    orderDate: '2024-01-14T16:45:00Z',
    customer: {
      id: 'U005',
      name: 'Alice Brown',
      email: 'alice.brown@test.com',
      phone: '+1 234 567 8904'
    },
    shippingAddress: {
      street: '654 Maple Dr',
      city: 'Phoenix',
      state: 'AZ',
      zip: '85001',
      country: 'USA'
    },
    billingAddress: {
      street: '654 Maple Dr',
      city: 'Phoenix',
      state: 'AZ',
      zip: '85001',
      country: 'USA'
    },
    items: [
      {
        productId: 'P005',
        name: 'Yoga Mat Premium',
        sku: 'YM-005',
        quantity: 1,
        unitPrice: 39.99,
        image: '/photos/products/yogamat-1.jpg'
      }
    ],
    pricing: {
      subtotal: 39.99,
      shipping: 5.00,
      discount: 0,
      tax: 3.00,
      total: 44.99
    },
    timeline: [
      { status: 'pending_payment', time: '2024-01-14T16:45:00Z', note: 'Order placed' },
      { status: 'paid', time: '2024-01-14T16:47:00Z', note: 'Payment received' },
      { status: 'cancelled', time: '2024-01-15T10:00:00Z', note: 'Cancelled by customer request' }
    ],
    notes: []
  }
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockOrders = {
  async fetchAll(filters = {}) {
    await delay(300);
    let result = [...orders];
    
    if (filters.status) {
      result = result.filter(o => o.status === filters.status);
    }
    if (filters.customerId) {
      result = result.filter(o => o.customer.id === filters.customerId);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(o => 
        o.id.toLowerCase().includes(search) ||
        o.customer.name.toLowerCase().includes(search)
      );
    }
    
    return { success: true, data: result, total: result.length };
  },

  async fetchById(id) {
    await delay(200);
    const order = orders.find(o => o.id === id);
    if (!order) {
      return { success: false, message: 'Order not found' };
    }
    return { success: true, data: order };
  },

  async updateStatus(id, status, note = '') {
    await delay(300);
    const order = orders.find(o => o.id === id);
    if (!order) {
      return { success: false, message: 'Order not found' };
    }
    order.status = status;
    order.timeline.push({
      status,
      time: new Date().toISOString(),
      note
    });
    return { success: true, data: order };
  },

  async addNote(id, note) {
    await delay(200);
    const order = orders.find(o => o.id === id);
    if (!order) {
      return { success: false, message: 'Order not found' };
    }
    order.notes.push({
      content: note,
      time: new Date().toISOString()
    });
    return { success: true };
  }
};
