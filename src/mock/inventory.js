import { mockProducts } from './products';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockInventory = {
  async fetchAll(filters = {}) {
    await delay(300);
    const result = await mockProducts.fetchAll(filters);
    
    if (result.success) {
      const inventory = result.data.map(product => ({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        currentStock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
        status: this.getStockStatus(product.stock, product.lowStockThreshold),
        lastUpdated: product.updatedAt,
        image: product.images[0] || null
      }));
      
      return { success: true, data: inventory, total: inventory.length };
    }
    
    return result;
  },

  async updateStock(productId, quantity) {
    await delay(200);
    const result = await mockProducts.updateStock(productId, quantity);
    
    if (result.success) {
      const product = result.data;
      return {
        success: true,
        data: {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          currentStock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
          status: this.getStockStatus(product.stock, product.lowStockThreshold),
          lastUpdated: product.updatedAt
        }
      };
    }
    
    return result;
  },

  async getLowStockAlerts(threshold = null) {
    await delay(200);
    const result = await mockProducts.fetchAll();
    
    if (result.success) {
      const lowStockProducts = result.data.filter(product => {
        const effectiveThreshold = threshold || product.lowStockThreshold;
        return product.stock <= effectiveThreshold;
      });
      
      const alerts = lowStockProducts.map(product => ({
        productId: product.id,
        name: product.name,
        sku: product.sku,
        currentStock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
        status: product.stock === 0 ? 'out_of_stock' : 'low_stock',
        recommendedRestock: product.lowStockThreshold * 3,
        lastUpdated: product.updatedAt
      }));
      
      return { success: true, data: alerts, total: alerts.length };
    }
    
    return result;
  },

  getStockStatus(stock, threshold) {
    if (stock === 0) return 'out_of_stock';
    if (stock <= threshold) return 'low_stock';
    return 'in_stock';
  },

  async getStockSummary() {
    await delay(200);
    const result = await mockProducts.fetchAll();
    
    if (result.success) {
      const totalProducts = result.data.length;
      const inStock = result.data.filter(p => p.stock > p.lowStockThreshold).length;
      const lowStock = result.data.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
      const outOfStock = result.data.filter(p => p.stock === 0).length;
      const totalValue = result.data.reduce((sum, p) => sum + (p.stock * p.price), 0);
      
      return {
        success: true,
        data: {
          totalProducts,
          inStock,
          lowStock,
          outOfStock,
          totalValue
        }
      };
    }
    
    return result;
  }
};
