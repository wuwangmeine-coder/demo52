const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

let paymentMethods = [
  {
    id: 'PM-001',
    name: 'Credit Card',
    type: 'card',
    enabled: true,
    configuration: {
      apiKey: 'pk_live_xxxxxxxxxxxxxxxxxxxx',
      apiSecret: 'sk_live_xxxxxxxxxxxxxxxxxxxx',
      webhookUrl: 'https://store.example.com/webhooks/stripe',
      supportedCards: ['visa', 'mastercard', 'amex', 'discover']
    },
    transactionFee: {
      percentage: 2.9,
      fixed: 0.30
    },
    settings: {
      captureMethod: 'automatic',
      saveCards: true,
      requireCVV: true
    }
  },
  {
    id: 'PM-002',
    name: 'PayPal',
    type: 'digital_wallet',
    enabled: true,
    configuration: {
      clientId: 'AXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      clientSecret: 'ELxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      webhookId: 'WH-xxxxxxxxxxxxxxxxxxxxxxxxxx',
      environment: 'live'
    },
    transactionFee: {
      percentage: 3.49,
      fixed: 0.49
    },
    settings: {
      landingPage: 'billing',
      allowGuestCheckout: true
    }
  },
  {
    id: 'PM-003',
    name: 'Bank Transfer',
    type: 'bank_transfer',
    enabled: true,
    configuration: {
      bankName: 'First National Bank',
      accountName: 'Example Store LLC',
      accountNumber: 'xxxxx1234',
      routingNumber: 'xxxxx5678',
      swiftCode: 'FNBAUS33'
    },
    transactionFee: {
      percentage: 0,
      fixed: 0
    },
    settings: {
      instructions: 'Please include your order number in the transfer reference',
      processingDays: '2-3'
    }
  },
  {
    id: 'PM-004',
    name: 'Apple Pay',
    type: 'digital_wallet',
    enabled: false,
    configuration: {
      merchantId: 'merchant.com.example.store',
      certificatePath: '/certs/apple_pay.pem',
      environment: 'production'
    },
    transactionFee: {
      percentage: 2.9,
      fixed: 0.30
    },
    settings: {
      supportedNetworks: ['visa', 'mastercard', 'amex'],
      requireShipping: true
    }
  },
  {
    id: 'PM-005',
    name: 'Google Pay',
    type: 'digital_wallet',
    enabled: false,
    configuration: {
      merchantId: 'BCR2DNxxxxxxxxxxxxxx',
      gateway: 'stripe',
      gatewayMerchantId: 'xxxxxxxxxxxxxxxx'
    },
    transactionFee: {
      percentage: 2.9,
      fixed: 0.30
    },
    settings: {
      allowedCardNetworks: ['VISA', 'MASTERCARD', 'AMEX'],
      billingAddressRequired: true
    }
  }
];

export const mockPayments = {
  async fetchAll() {
    await delay(300);
    return { success: true, data: paymentMethods };
  },

  async fetchById(id) {
    await delay(200);
    const method = paymentMethods.find(m => m.id === id);
    if (!method) {
      return { success: false, message: 'Payment method not found' };
    }
    return { success: true, data: method };
  },

  async fetchByType(type) {
    await delay(250);
    const methods = paymentMethods.filter(m => m.type === type);
    return { success: true, data: methods };
  },

  async fetchEnabled() {
    await delay(200);
    const methods = paymentMethods.filter(m => m.enabled);
    return { success: true, data: methods };
  },

  async update(id, updateData) {
    await delay(400);
    const index = paymentMethods.findIndex(m => m.id === id);
    if (index === -1) {
      return { success: false, message: 'Payment method not found' };
    }
    paymentMethods[index] = {
      ...paymentMethods[index],
      ...updateData
    };
    return { success: true, data: paymentMethods[index] };
  },

  async toggleEnabled(id) {
    await delay(300);
    const method = paymentMethods.find(m => m.id === id);
    if (!method) {
      return { success: false, message: 'Payment method not found' };
    }
    method.enabled = !method.enabled;
    return { success: true, data: method };
  },

  async updateConfiguration(id, configData) {
    await delay(350);
    const method = paymentMethods.find(m => m.id === id);
    if (!method) {
      return { success: false, message: 'Payment method not found' };
    }
    method.configuration = {
      ...method.configuration,
      ...configData
    };
    return { success: true, data: method };
  },

  async updateSettings(id, settingsData) {
    await delay(350);
    const method = paymentMethods.find(m => m.id === id);
    if (!method) {
      return { success: false, message: 'Payment method not found' };
    }
    method.settings = {
      ...method.settings,
      ...settingsData
    };
    return { success: true, data: method };
  }
};
