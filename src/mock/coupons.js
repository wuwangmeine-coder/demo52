const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let coupons = [
  {
    id: 'CPN-001',
    code: 'WELCOME10',
    discountType: 'percentage',
    value: 10,
    minPurchase: 50.00,
    maxDiscount: 25.00,
    usageLimit: 1000,
    usedCount: 456,
    status: 'active',
    expiryDate: '2024-12-31T23:59:59Z',
    description: 'Welcome discount for new customers',
    applicableCategories: ['all'],
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'CPN-002',
    code: 'SAVE20',
    discountType: 'percentage',
    value: 20,
    minPurchase: 100.00,
    maxDiscount: 50.00,
    usageLimit: 500,
    usedCount: 287,
    status: 'active',
    expiryDate: '2024-06-30T23:59:59Z',
    description: 'Summer savings promotion',
    applicableCategories: ['Electronics', 'Clothing'],
    createdAt: '2024-01-05T00:00:00Z'
  },
  {
    id: 'CPN-003',
    code: 'FREESHIP',
    discountType: 'fixed',
    value: 10.00,
    minPurchase: 75.00,
    maxDiscount: 10.00,
    usageLimit: 2000,
    usedCount: 1523,
    status: 'active',
    expiryDate: '2024-03-31T23:59:59Z',
    description: 'Free shipping on orders over $75',
    applicableCategories: ['all'],
    createdAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 'CPN-004',
    code: 'NEWYEAR25',
    discountType: 'percentage',
    value: 25,
    minPurchase: 150.00,
    maxDiscount: 75.00,
    usageLimit: 300,
    usedCount: 300,
    status: 'expired',
    expiryDate: '2024-01-10T23:59:59Z',
    description: 'New Year special discount',
    applicableCategories: ['all'],
    createdAt: '2023-12-20T00:00:00Z'
  },
  {
    id: 'CPN-005',
    code: 'FLASH15',
    discountType: 'percentage',
    value: 15,
    minPurchase: 30.00,
    maxDiscount: 30.00,
    usageLimit: 100,
    usedCount: 45,
    status: 'active',
    expiryDate: '2024-01-25T23:59:59Z',
    description: 'Flash sale discount',
    applicableCategories: ['Home & Garden', 'Sports'],
    createdAt: '2024-01-10T00:00:00Z'
  },
  {
    id: 'CPN-006',
    code: 'VIP50',
    discountType: 'fixed',
    value: 50.00,
    minPurchase: 200.00,
    maxDiscount: 50.00,
    usageLimit: 50,
    usedCount: 12,
    status: 'active',
    expiryDate: '2024-12-31T23:59:59Z',
    description: 'VIP customer exclusive discount',
    applicableCategories: ['all'],
    createdAt: '2024-01-08T00:00:00Z'
  }
];

const generateId = () => 'CPN-' + Date.now();

export const mockCoupons = {
  async fetchAll(filters = {}) {
    await delay(300);
    let result = [...coupons];
    
    if (filters.status) {
      result = result.filter(c => c.status === filters.status);
    }
    if (filters.discountType) {
      result = result.filter(c => c.discountType === filters.discountType);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(c => 
        c.code.toLowerCase().includes(search) ||
        c.description.toLowerCase().includes(search)
      );
    }
    
    return { success: true, data: result, total: result.length };
  },

  async fetchById(id) {
    await delay(200);
    const coupon = coupons.find(c => c.id === id);
    if (!coupon) {
      return { success: false, message: 'Coupon not found' };
    }
    return { success: true, data: coupon };
  },

  async findByCode(code) {
    await delay(200);
    const coupon = coupons.find(c => c.code === code);
    if (!coupon) {
      return { success: false, message: 'Coupon not found' };
    }
    if (coupon.status !== 'active') {
      return { success: false, message: 'Coupon is not active' };
    }
    if (new Date(coupon.expiryDate) < new Date()) {
      return { success: false, message: 'Coupon has expired' };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { success: false, message: 'Coupon usage limit reached' };
    }
    return { success: true, data: coupon };
  },

  async create(couponData) {
    await delay(400);
    const newCoupon = {
      ...couponData,
      id: generateId(),
      usedCount: 0,
      createdAt: new Date().toISOString()
    };
    coupons.push(newCoupon);
    return { success: true, data: newCoupon };
  },

  async update(id, couponData) {
    await delay(400);
    const index = coupons.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, message: 'Coupon not found' };
    }
    coupons[index] = {
      ...coupons[index],
      ...couponData
    };
    return { success: true, data: coupons[index] };
  },

  async delete(id) {
    await delay(300);
    const index = coupons.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, message: 'Coupon not found' };
    }
    coupons.splice(index, 1);
    return { success: true };
  },

  async incrementUsage(id) {
    await delay(250);
    const coupon = coupons.find(c => c.id === id);
    if (!coupon) {
      return { success: false, message: 'Coupon not found' };
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return { success: false, message: 'Usage limit reached' };
    }
    coupon.usedCount++;
    return { success: true, data: coupon };
  }
};
