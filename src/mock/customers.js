const customers = [
  {
    id: 'U001',
    name: 'TestConsumer',
    email: 'consumer@test.com',
    phone: '+1 234 567 8900',
    avatar: '/photos/avatars/user1.jpg',
    group: 'regular',
    tags: ['vip', 'frequent_buyer'],
    totalOrders: 15,
    totalSpent: 1250.50,
    registeredAt: '2023-06-15T10:30:00Z',
    lastOrderDate: '2024-01-15T14:30:00Z',
    addresses: [
      {
        id: 'A001',
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U002',
    name: 'John Doe',
    email: 'john.doe@test.com',
    phone: '+1 234 567 8901',
    avatar: '/photos/avatars/user2.jpg',
    group: 'regular',
    tags: ['new_customer'],
    totalOrders: 3,
    totalSpent: 350.00,
    registeredAt: '2023-09-20T14:00:00Z',
    lastOrderDate: '2024-01-16T10:15:00Z',
    addresses: [
      {
        id: 'A002',
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90001',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U003',
    name: 'Jane Smith',
    email: 'jane.smith@test.com',
    phone: '+1 234 567 8902',
    avatar: '/photos/avatars/user3.jpg',
    group: 'vip',
    tags: ['vip', 'high_value'],
    totalOrders: 25,
    totalSpent: 3500.75,
    registeredAt: '2023-03-10T09:00:00Z',
    lastOrderDate: '2024-01-17T09:30:00Z',
    addresses: [
      {
        id: 'A003',
        street: '789 Pine Rd',
        city: 'Chicago',
        state: 'IL',
        zip: '60601',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U004',
    name: 'Bob Wilson',
    email: 'bob.wilson@test.com',
    phone: '+1 234 567 8903',
    avatar: '/photos/avatars/user4.jpg',
    group: 'regular',
    tags: [],
    totalOrders: 8,
    totalSpent: 890.25,
    registeredAt: '2023-07-22T11:30:00Z',
    lastOrderDate: '2024-01-10T11:00:00Z',
    addresses: [
      {
        id: 'A004',
        street: '321 Elm St',
        city: 'Houston',
        state: 'TX',
        zip: '77001',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U005',
    name: 'Alice Brown',
    email: 'alice.brown@test.com',
    phone: '+1 234 567 8904',
    avatar: '/photos/avatars/user5.jpg',
    group: 'regular',
    tags: ['price_sensitive'],
    totalOrders: 5,
    totalSpent: 420.00,
    registeredAt: '2023-11-05T16:00:00Z',
    lastOrderDate: '2024-01-14T16:45:00Z',
    addresses: [
      {
        id: 'A005',
        street: '654 Maple Dr',
        city: 'Phoenix',
        state: 'AZ',
        zip: '85001',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U006',
    name: 'Charlie Davis',
    email: 'charlie.davis@test.com',
    phone: '+1 234 567 8905',
    avatar: '/photos/avatars/user6.jpg',
    group: 'vip',
    tags: ['vip', 'early_adopter'],
    totalOrders: 30,
    totalSpent: 4200.00,
    registeredAt: '2023-01-15T08:00:00Z',
    lastOrderDate: '2024-01-18T13:20:00Z',
    addresses: [
      {
        id: 'A006',
        street: '987 Cedar Ln',
        city: 'Philadelphia',
        state: 'PA',
        zip: '19101',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U007',
    name: 'Diana Evans',
    email: 'diana.evans@test.com',
    phone: '+1 234 567 8906',
    avatar: '/photos/avatars/user7.jpg',
    group: 'regular',
    tags: ['newsletter_subscriber'],
    totalOrders: 6,
    totalSpent: 580.50,
    registeredAt: '2023-08-12T10:45:00Z',
    lastOrderDate: '2024-01-12T15:00:00Z',
    addresses: [
      {
        id: 'A007',
        street: '246 Birch St',
        city: 'San Antonio',
        state: 'TX',
        zip: '78201',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U008',
    name: 'Edward Foster',
    email: 'edward.foster@test.com',
    phone: '+1 234 567 8907',
    avatar: '/photos/avatars/user8.jpg',
    group: 'regular',
    tags: [],
    totalOrders: 2,
    totalSpent: 180.00,
    registeredAt: '2023-12-01T14:30:00Z',
    lastOrderDate: '2024-01-08T11:00:00Z',
    addresses: [
      {
        id: 'A008',
        street: '135 Walnut Ave',
        city: 'San Diego',
        state: 'CA',
        zip: '92101',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U009',
    name: 'Fiona Garcia',
    email: 'fiona.garcia@test.com',
    phone: '+1 234 567 8908',
    avatar: '/photos/avatars/user9.jpg',
    group: 'vip',
    tags: ['vip', 'influencer'],
    totalOrders: 20,
    totalSpent: 2800.00,
    registeredAt: '2023-04-18T09:15:00Z',
    lastOrderDate: '2024-01-19T10:30:00Z',
    addresses: [
      {
        id: 'A009',
        street: '864 Spruce Rd',
        city: 'Dallas',
        state: 'TX',
        zip: '75201',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  },
  {
    id: 'U010',
    name: 'George Harris',
    email: 'george.harris@test.com',
    phone: '+1 234 567 8909',
    avatar: '/photos/avatars/user10.jpg',
    group: 'regular',
    tags: ['returning_customer'],
    totalOrders: 10,
    totalSpent: 950.75,
    registeredAt: '2023-05-25T12:00:00Z',
    lastOrderDate: '2024-01-11T14:45:00Z',
    addresses: [
      {
        id: 'A010',
        street: '753 Ash Blvd',
        city: 'San Jose',
        state: 'CA',
        zip: '95101',
        country: 'USA',
        isDefault: true
      }
    ],
    status: 'active'
  }
];

const generateId = () => 'U' + Date.now();

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockCustomers = {
  async fetchAll(filters = {}) {
    await delay(300);
    let result = [...customers];
    
    if (filters.group) {
      result = result.filter(c => c.group === filters.group);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search)
      );
    }
    
    return { success: true, data: result, total: result.length };
  },

  async fetchById(id) {
    await delay(200);
    const customer = customers.find(c => c.id === id);
    if (!customer) {
      return { success: false, message: 'Customer not found' };
    }
    return { success: true, data: customer };
  },

  async create(customerData) {
    await delay(400);
    const newCustomer = {
      ...customerData,
      id: generateId(),
      totalOrders: 0,
      totalSpent: 0,
      registeredAt: new Date().toISOString(),
      lastOrderDate: null,
      status: 'active'
    };
    customers.push(newCustomer);
    return { success: true, data: newCustomer };
  },

  async update(id, customerData) {
    await delay(400);
    const index = customers.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, message: 'Customer not found' };
    }
    customers[index] = {
      ...customers[index],
      ...customerData
    };
    return { success: true, data: customers[index] };
  },

  async delete(id) {
    await delay(300);
    const index = customers.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, message: 'Customer not found' };
    }
    customers.splice(index, 1);
    return { success: true };
  },

  async getCustomerStats(id) {
    await delay(200);
    const customer = customers.find(c => c.id === id);
    if (!customer) {
      return { success: false, message: 'Customer not found' };
    }
    return {
      success: true,
      data: {
        totalOrders: customer.totalOrders,
        totalSpent: customer.totalSpent,
        averageOrderValue: customer.totalOrders > 0 ? customer.totalSpent / customer.totalOrders : 0,
        lastOrderDate: customer.lastOrderDate
      }
    };
  }
};
