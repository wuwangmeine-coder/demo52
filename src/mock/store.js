const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let storeProfile = {
  id: 'STORE-001',
  name: 'Example Store',
  description: 'Your one-stop shop for quality products at great prices',
  logo: '/images/store/logo.png',
  banner: '/images/store/banner.jpg',
  email: 'support@examplestore.com',
  phone: '+1 (555) 123-4567',
  address: {
    street: '123 Commerce Street',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'USA'
  },
  businessHours: {
    monday: { open: '09:00', close: '18:00' },
    tuesday: { open: '09:00', close: '18:00' },
    wednesday: { open: '09:00', close: '18:00' },
    thursday: { open: '09:00', close: '18:00' },
    friday: { open: '09:00', close: '18:00' },
    saturday: { open: '10:00', close: '16:00' },
    sunday: { open: 'closed', close: 'closed' }
  },
  socialMedia: {
    facebook: 'https://facebook.com/examplestore',
    twitter: 'https://twitter.com/examplestore',
    instagram: 'https://instagram.com/examplestore',
    linkedin: 'https://linkedin.com/company/examplestore'
  },
  settings: {
    currency: 'USD',
    timezone: 'America/New_York',
    language: 'en',
    taxIncluded: false,
    defaultTaxRate: 8.25
  },
  createdAt: '2023-01-15T10:00:00Z',
  updatedAt: '2024-01-10T14:30:00Z'
};

export const mockStore = {
  async getProfile() {
    await delay(250);
    return { success: true, data: storeProfile };
  },

  async update(updateData) {
    await delay(400);
    storeProfile = {
      ...storeProfile,
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    return { success: true, data: storeProfile };
  },

  async updateBusinessHours(businessHours) {
    await delay(350);
    storeProfile.businessHours = businessHours;
    storeProfile.updatedAt = new Date().toISOString();
    return { success: true, data: storeProfile };
  },

  async updateSocialMedia(socialMedia) {
    await delay(350);
    storeProfile.socialMedia = {
      ...storeProfile.socialMedia,
      ...socialMedia
    };
    storeProfile.updatedAt = new Date().toISOString();
    return { success: true, data: storeProfile };
  },

  async updateSettings(settings) {
    await delay(350);
    storeProfile.settings = {
      ...storeProfile.settings,
      ...settings
    };
    storeProfile.updatedAt = new Date().toISOString();
    return { success: true, data: storeProfile };
  },

  async getBusinessHours() {
    await delay(200);
    return { success: true, data: storeProfile.businessHours };
  },

  async getContactInfo() {
    await delay(200);
    return {
      success: true,
      data: {
        email: storeProfile.email,
        phone: storeProfile.phone,
        address: storeProfile.address
      }
    };
  },

  async updateContactInfo(contactData) {
    await delay(350);
    if (contactData.email) storeProfile.email = contactData.email;
    if (contactData.phone) storeProfile.phone = contactData.phone;
    if (contactData.address) storeProfile.address = contactData.address;
    storeProfile.updatedAt = new Date().toISOString();
    return { success: true, data: storeProfile };
  }
};
