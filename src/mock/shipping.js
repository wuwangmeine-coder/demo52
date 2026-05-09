const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let shippingZones = [
  {
    id: 'ZONE-001',
    name: 'North America',
    countries: ['USA', 'Canada', 'Mexico'],
    methods: [
      {
        id: 'METHOD-001',
        name: 'Standard Shipping',
        type: 'flat_rate',
        cost: 5.99,
        minWeight: 0,
        maxWeight: 10,
        estimatedDays: '5-7'
      },
      {
        id: 'METHOD-002',
        name: 'Express Shipping',
        type: 'flat_rate',
        cost: 15.99,
        minWeight: 0,
        maxWeight: 10,
        estimatedDays: '2-3'
      },
      {
        id: 'METHOD-003',
        name: 'Free Shipping',
        type: 'free_threshold',
        cost: 0,
        minOrderValue: 75.00,
        estimatedDays: '5-7'
      }
    ]
  },
  {
    id: 'ZONE-002',
    name: 'Europe',
    countries: ['UK', 'Germany', 'France', 'Spain', 'Italy', 'Netherlands'],
    methods: [
      {
        id: 'METHOD-004',
        name: 'Standard International',
        type: 'flat_rate',
        cost: 12.99,
        minWeight: 0,
        maxWeight: 10,
        estimatedDays: '7-14'
      },
      {
        id: 'METHOD-005',
        name: 'Express International',
        type: 'flat_rate',
        cost: 29.99,
        minWeight: 0,
        maxWeight: 10,
        estimatedDays: '3-5'
      }
    ]
  },
  {
    id: 'ZONE-003',
    name: 'Asia Pacific',
    countries: ['Australia', 'Japan', 'South Korea', 'Singapore'],
    methods: [
      {
        id: 'METHOD-006',
        name: 'Standard Asia Pacific',
        type: 'flat_rate',
        cost: 14.99,
        minWeight: 0,
        maxWeight: 10,
        estimatedDays: '7-14'
      },
      {
        id: 'METHOD-007',
        name: 'Weight Based',
        type: 'weight_based',
        tiers: [
          { maxWeight: 1, cost: 8.99 },
          { maxWeight: 5, cost: 15.99 },
          { maxWeight: 10, cost: 24.99 }
        ],
        estimatedDays: '7-14'
      }
    ]
  },
  {
    id: 'ZONE-004',
    name: 'Rest of World',
    countries: ['*'],
    methods: [
      {
        id: 'METHOD-008',
        name: 'International Standard',
        type: 'flat_rate',
        cost: 19.99,
        minWeight: 0,
        maxWeight: 10,
        estimatedDays: '14-21'
      }
    ]
  }
];

const generateId = (prefix) => prefix + '-' + Date.now();

export const mockShipping = {
  async fetchAllZones() {
    await delay(300);
    return { success: true, data: shippingZones };
  },

  async fetchZoneById(id) {
    await delay(200);
    const zone = shippingZones.find(z => z.id === id);
    if (!zone) {
      return { success: false, message: 'Shipping zone not found' };
    }
    return { success: true, data: zone };
  },

  async createZone(zoneData) {
    await delay(400);
    const newZone = {
      ...zoneData,
      id: generateId('ZONE')
    };
    shippingZones.push(newZone);
    return { success: true, data: newZone };
  },

  async updateZone(id, zoneData) {
    await delay(400);
    const index = shippingZones.findIndex(z => z.id === id);
    if (index === -1) {
      return { success: false, message: 'Shipping zone not found' };
    }
    shippingZones[index] = {
      ...shippingZones[index],
      ...zoneData
    };
    return { success: true, data: shippingZones[index] };
  },

  async deleteZone(id) {
    await delay(300);
    const index = shippingZones.findIndex(z => z.id === id);
    if (index === -1) {
      return { success: false, message: 'Shipping zone not found' };
    }
    shippingZones.splice(index, 1);
    return { success: true };
  },

  async addMethodToZone(zoneId, methodData) {
    await delay(350);
    const zone = shippingZones.find(z => z.id === zoneId);
    if (!zone) {
      return { success: false, message: 'Shipping zone not found' };
    }
    const newMethod = {
      ...methodData,
      id: generateId('METHOD')
    };
    zone.methods.push(newMethod);
    return { success: true, data: zone };
  },

  async updateMethodInZone(zoneId, methodId, methodData) {
    await delay(350);
    const zone = shippingZones.find(z => z.id === zoneId);
    if (!zone) {
      return { success: false, message: 'Shipping zone not found' };
    }
    const method = zone.methods.find(m => m.id === methodId);
    if (!method) {
      return { success: false, message: 'Shipping method not found' };
    }
    Object.assign(method, methodData);
    return { success: true, data: zone };
  },

  async deleteMethodFromZone(zoneId, methodId) {
    await delay(300);
    const zone = shippingZones.find(z => z.id === zoneId);
    if (!zone) {
      return { success: false, message: 'Shipping zone not found' };
    }
    const index = zone.methods.findIndex(m => m.id === methodId);
    if (index === -1) {
      return { success: false, message: 'Shipping method not found' };
    }
    zone.methods.splice(index, 1);
    return { success: true, data: zone };
  },

  async calculateShipping(zoneId, methodId, weight, orderValue) {
    await delay(250);
    const zone = shippingZones.find(z => z.id === zoneId);
    if (!zone) {
      return { success: false, message: 'Shipping zone not found' };
    }
    const method = zone.methods.find(m => m.id === methodId);
    if (!method) {
      return { success: false, message: 'Shipping method not found' };
    }

    let cost = method.cost;
    
    if (method.type === 'free_threshold' && orderValue >= method.minOrderValue) {
      cost = 0;
    } else if (method.type === 'weight_based' && method.tiers) {
      const applicableTier = method.tiers.find(t => weight <= t.maxWeight);
      if (applicableTier) {
        cost = applicableTier.cost;
      }
    }

    return { success: true, data: { cost, method: method.name, estimatedDays: method.estimatedDays } };
  }
};
