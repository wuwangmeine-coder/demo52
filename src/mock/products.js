const products = [
  {
    id: 'P001',
    name: 'Wireless Bluetooth Headphones',
    description: 'High-quality wireless headphones with noise cancellation',
    price: 99.99,
    salePrice: null,
    category: 'Electronics',
    tags: ['wireless', 'audio', 'bluetooth'],
    sku: 'WH-001',
    stock: 150,
    sales: 342,
    lowStockThreshold: 10,
    images: ['https://picsum.photos/seed/headphones/80/80'],
    modelUrl: '/models/purple_planet.glb',
    weight: 0.35,
    dimensions: { length: 20, width: 15, height: 8 },
    status: 'active',
    visibility: ['online', 'search'],
    seo: {
      metaTitle: 'Wireless Bluetooth Headphones',
      metaDescription: 'High-quality wireless headphones',
      urlHandle: 'wireless-bluetooth-headphones'
    },
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:20:00Z'
  },
  {
    id: 'P002',
    name: 'Smart Watch Pro',
    description: 'Advanced smartwatch with health monitoring',
    price: 199.99,
    salePrice: 179.99,
    category: 'Electronics',
    tags: ['smartwatch', 'fitness', 'health'],
    sku: 'SW-002',
    stock: 85,
    sales: 128,
    lowStockThreshold: 15,
    images: ['https://picsum.photos/seed/watch/80/80'],
    modelUrl: '/models/blackhole.glb',
    weight: 0.08,
    dimensions: { length: 5, width: 5, height: 1 },
    status: 'active',
    visibility: ['online', 'search'],
    seo: {
      metaTitle: 'Smart Watch Pro',
      metaDescription: 'Advanced smartwatch',
      urlHandle: 'smart-watch-pro'
    },
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-18T11:30:00Z'
  },
  {
    id: 'P003',
    name: 'Organic Cotton T-Shirt',
    description: 'Comfortable and eco-friendly cotton t-shirt',
    price: 29.99,
    salePrice: 24.99,
    category: 'Clothing',
    tags: ['organic', 'cotton', 'eco-friendly'],
    sku: 'TS-003',
    stock: 200,
    sales: 856,
    lowStockThreshold: 20,
    images: ['https://picsum.photos/seed/tshirt/80/80'],
    modelUrl: '/models/monstera_deliciosa_potted_mid-century_plant.glb',
    weight: 0.2,
    dimensions: { length: 30, width: 20, height: 2 },
    status: 'active',
    visibility: ['online', 'search'],
    seo: {
      metaTitle: 'Organic Cotton T-Shirt',
      metaDescription: 'Eco-friendly cotton t-shirt',
      urlHandle: 'organic-cotton-tshirt'
    },
    createdAt: '2024-01-12T09:00:00Z',
    updatedAt: '2024-01-19T10:00:00Z'
  },
  {
    id: 'P004',
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated water bottle keeps drinks cold for 24 hours',
    price: 34.99,
    salePrice: null,
    category: 'Home & Garden',
    tags: ['insulated', 'eco-friendly', 'reusable'],
    sku: 'WB-004',
    stock: 5,
    sales: 67,
    lowStockThreshold: 10,
    images: ['https://picsum.photos/seed/bottle/80/80'],
    modelUrl: '/models/march_bouquet_2018.glb',
    weight: 0.4,
    dimensions: { length: 25, width: 8, height: 8 },
    status: 'active',
    visibility: ['online'],
    seo: {
      metaTitle: 'Stainless Steel Water Bottle',
      metaDescription: 'Insulated water bottle',
      urlHandle: 'stainless-steel-water-bottle'
    },
    createdAt: '2024-01-14T11:00:00Z',
    updatedAt: '2024-01-21T15:30:00Z'
  },
  {
    id: 'P005',
    name: 'Yoga Mat Premium',
    description: 'Non-slip yoga mat with carrying strap',
    price: 49.99,
    salePrice: 39.99,
    category: 'Sports',
    tags: ['yoga', 'fitness', 'exercise'],
    sku: 'YM-005',
    stock: 0,
    sales: 234,
    lowStockThreshold: 15,
    images: ['https://picsum.photos/seed/yogamat/80/80'],
    modelUrl: '/models/devongreen_stylized_plant.glb',
    weight: 1.2,
    dimensions: { length: 180, width: 60, height: 6 },
    status: 'active',
    visibility: ['online', 'search'],
    seo: {
      metaTitle: 'Yoga Mat Premium',
      metaDescription: 'Non-slip yoga mat',
      urlHandle: 'yoga-mat-premium'
    },
    createdAt: '2024-01-11T14:00:00Z',
    updatedAt: '2024-01-22T09:00:00Z'
  },
  {
    id: 'P006',
    name: 'LED Desk Lamp',
    description: 'Adjustable LED desk lamp with USB charging port',
    price: 45.99,
    salePrice: null,
    category: 'Home & Garden',
    tags: ['LED', 'desk', 'lighting'],
    sku: 'DL-006',
    stock: 120,
    sales: 412,
    lowStockThreshold: 20,
    images: ['https://picsum.photos/seed/desklamp/80/80'],
    modelUrl: '/models/wrapped_flower_bouquet.glb',
    weight: 0.8,
    dimensions: { length: 40, width: 15, height: 15 },
    status: 'active',
    visibility: ['online', 'search'],
    seo: {
      metaTitle: 'LED Desk Lamp',
      metaDescription: 'Adjustable LED desk lamp',
      urlHandle: 'led-desk-lamp'
    },
    createdAt: '2024-01-13T16:00:00Z',
    updatedAt: '2024-01-20T12:00:00Z'
  }
];

const generateId = () => 'P' + Date.now();

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockProducts = {
  async fetchAll(filters = {}) {
    await delay(300);
    let result = [...products];
    
    if (filters.category) {
      result = result.filter(p => p.category === filters.category);
    }
    if (filters.status) {
      result = result.filter(p => p.status === filters.status);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search)
      );
    }
    
    return { success: true, data: result, total: result.length };
  },

  async fetchById(id) {
    await delay(200);
    const product = products.find(p => p.id === id);
    if (!product) {
      return { success: false, message: 'Product not found' };
    }
    return { success: true, data: product };
  },

  async create(productData) {
    await delay(400);
    const newProduct = {
      ...productData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    products.push(newProduct);
    return { success: true, data: newProduct };
  },

  async update(id, productData) {
    await delay(400);
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
      return { success: false, message: 'Product not found' };
    }
    products[index] = {
      ...products[index],
      ...productData,
      updatedAt: new Date().toISOString()
    };
    return { success: true, data: products[index] };
  },

  async delete(id) {
    await delay(300);
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
      return { success: false, message: 'Product not found' };
    }
    products.splice(index, 1);
    return { success: true };
  },

  async updateStock(id, quantity) {
    await delay(200);
    const product = products.find(p => p.id === id);
    if (!product) {
      return { success: false, message: 'Product not found' };
    }
    product.stock = quantity;
    product.updatedAt = new Date().toISOString();
    return { success: true, data: product };
  }
};
