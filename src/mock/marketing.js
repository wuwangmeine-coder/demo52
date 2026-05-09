const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let campaigns = [
  {
    id: 'CMP-001',
    name: 'Summer Sale 2024',
    type: 'email',
    status: 'active',
    budget: 5000.00,
    spent: 3250.75,
    startDate: '2024-01-01T00:00:00Z',
    endDate: '2024-03-31T23:59:59Z',
    performance: {
      impressions: 125000,
      clicks: 8500,
      conversions: 425,
      ctr: 6.8,
      conversionRate: 5.0
    }
  },
  {
    id: 'CMP-002',
    name: 'New Year Promotion',
    type: 'social_media',
    status: 'completed',
    budget: 3000.00,
    spent: 2890.50,
    startDate: '2023-12-20T00:00:00Z',
    endDate: '2024-01-05T23:59:59Z',
    performance: {
      impressions: 85000,
      clicks: 5200,
      conversions: 312,
      ctr: 6.1,
      conversionRate: 6.0
    }
  },
  {
    id: 'CMP-003',
    name: 'Flash Sale - Electronics',
    type: 'paid_search',
    status: 'active',
    budget: 2500.00,
    spent: 1125.25,
    startDate: '2024-01-10T00:00:00Z',
    endDate: '2024-01-20T23:59:59Z',
    performance: {
      impressions: 45000,
      clicks: 3200,
      conversions: 185,
      ctr: 7.1,
      conversionRate: 5.8
    }
  },
  {
    id: 'CMP-004',
    name: 'Spring Collection Launch',
    type: 'display',
    status: 'scheduled',
    budget: 4000.00,
    spent: 0,
    startDate: '2024-02-01T00:00:00Z',
    endDate: '2024-02-28T23:59:59Z',
    performance: {
      impressions: 0,
      clicks: 0,
      conversions: 0,
      ctr: 0,
      conversionRate: 0
    }
  },
  {
    id: 'CMP-005',
    name: 'Loyalty Program Awareness',
    type: 'email',
    status: 'paused',
    budget: 1500.00,
    spent: 875.00,
    startDate: '2024-01-05T00:00:00Z',
    endDate: '2024-01-25T23:59:59Z',
    performance: {
      impressions: 35000,
      clicks: 1800,
      conversions: 95,
      ctr: 5.1,
      conversionRate: 5.3
    }
  }
];

const generateId = () => 'CMP-' + Date.now();

export const mockMarketing = {
  async fetchAll(filters = {}) {
    await delay(300);
    let result = [...campaigns];
    
    if (filters.status) {
      result = result.filter(c => c.status === filters.status);
    }
    if (filters.type) {
      result = result.filter(c => c.type === filters.type);
    }
    
    return { success: true, data: result, total: result.length };
  },

  async fetchById(id) {
    await delay(200);
    const campaign = campaigns.find(c => c.id === id);
    if (!campaign) {
      return { success: false, message: 'Campaign not found' };
    }
    return { success: true, data: campaign };
  },

  async create(campaignData) {
    await delay(400);
    const newCampaign = {
      ...campaignData,
      id: generateId(),
      performance: {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        ctr: 0,
        conversionRate: 0
      }
    };
    campaigns.push(newCampaign);
    return { success: true, data: newCampaign };
  },

  async update(id, campaignData) {
    await delay(400);
    const index = campaigns.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, message: 'Campaign not found' };
    }
    campaigns[index] = {
      ...campaigns[index],
      ...campaignData
    };
    return { success: true, data: campaigns[index] };
  },

  async delete(id) {
    await delay(300);
    const index = campaigns.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, message: 'Campaign not found' };
    }
    campaigns.splice(index, 1);
    return { success: true };
  },

  async updatePerformance(id, performanceData) {
    await delay(250);
    const campaign = campaigns.find(c => c.id === id);
    if (!campaign) {
      return { success: false, message: 'Campaign not found' };
    }
    campaign.performance = { ...campaign.performance, ...performanceData };
    return { success: true, data: campaign };
  }
};
