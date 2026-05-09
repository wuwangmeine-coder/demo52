const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let customerGroups = [
  {
    id: 'GRP-001',
    name: 'VIP',
    description: 'High-value customers with exclusive benefits',
    memberCount: 245,
    discountRate: 15,
    benefits: ['Free shipping', 'Early access to sales', 'Dedicated support', 'Birthday gifts'],
    minPurchase: 1000.00,
    createdAt: '2023-06-15T10:00:00Z'
  },
  {
    id: 'GRP-002',
    name: 'Regular',
    description: 'Standard customer group',
    memberCount: 2100,
    discountRate: 0,
    benefits: ['Loyalty points', 'Newsletter subscription'],
    minPurchase: 0,
    createdAt: '2023-01-15T10:00:00Z'
  },
  {
    id: 'GRP-003',
    name: 'New',
    description: 'First-time customers',
    memberCount: 500,
    discountRate: 10,
    benefits: ['Welcome discount', 'Free shipping on first order'],
    minPurchase: 0,
    createdAt: '2023-01-15T10:00:00Z'
  },
  {
    id: 'GRP-004',
    name: 'Wholesale',
    description: 'Bulk buyers and business customers',
    memberCount: 85,
    discountRate: 25,
    benefits: ['Bulk pricing', 'Dedicated account manager', 'Extended payment terms'],
    minPurchase: 5000.00,
    createdAt: '2023-03-20T10:00:00Z'
  },
  {
    id: 'GRP-005',
    name: 'Student',
    description: 'Verified students with valid ID',
    memberCount: 320,
    discountRate: 12,
    benefits: ['Student discount', 'Back-to-school promotions'],
    minPurchase: 0,
    createdAt: '2023-08-01T10:00:00Z'
  }
];

const generateId = () => 'GRP-' + Date.now();

export const mockCustomerGroups = {
  async fetchAll() {
    await delay(300);
    return { success: true, data: customerGroups };
  },

  async fetchById(id) {
    await delay(200);
    const group = customerGroups.find(g => g.id === id);
    if (!group) {
      return { success: false, message: 'Customer group not found' };
    }
    return { success: true, data: group };
  },

  async create(groupData) {
    await delay(400);
    const newGroup = {
      ...groupData,
      id: generateId(),
      memberCount: 0,
      createdAt: new Date().toISOString()
    };
    customerGroups.push(newGroup);
    return { success: true, data: newGroup };
  },

  async update(id, groupData) {
    await delay(400);
    const index = customerGroups.findIndex(g => g.id === id);
    if (index === -1) {
      return { success: false, message: 'Customer group not found' };
    }
    customerGroups[index] = {
      ...customerGroups[index],
      ...groupData
    };
    return { success: true, data: customerGroups[index] };
  },

  async delete(id) {
    await delay(300);
    const index = customerGroups.findIndex(g => g.id === id);
    if (index === -1) {
      return { success: false, message: 'Customer group not found' };
    }
    
    if (customerGroups[index].memberCount > 0) {
      return { 
        success: false, 
        message: `Cannot delete group with ${customerGroups[index].memberCount} members. Please reassign members first.` 
      };
    }
    
    customerGroups.splice(index, 1);
    return { success: true };
  },

  async addMember(groupId) {
    await delay(250);
    const group = customerGroups.find(g => g.id === groupId);
    if (!group) {
      return { success: false, message: 'Customer group not found' };
    }
    group.memberCount++;
    return { success: true, data: group };
  },

  async removeMember(groupId) {
    await delay(250);
    const group = customerGroups.find(g => g.id === groupId);
    if (!group) {
      return { success: false, message: 'Customer group not found' };
    }
    if (group.memberCount > 0) {
      group.memberCount--;
    }
    return { success: true, data: group };
  },

  async getMembers(groupId) {
    await delay(300);
    const group = customerGroups.find(g => g.id === groupId);
    if (!group) {
      return { success: false, message: 'Customer group not found' };
    }
    return { 
      success: true, 
      data: { 
        groupId: group.id,
        groupName: group.name,
        memberCount: group.memberCount
      } 
    };
  }
};
