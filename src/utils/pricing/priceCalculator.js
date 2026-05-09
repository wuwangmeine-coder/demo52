class PriceCalculator {
  constructor() {
    this.flowerPriceList = {
      rose_red: 15, rose_white: 18, rose_pink: 16,
      tulip: 12, sunflower: 10, lavender: 14,
      lily: 20, carnation: 8, hydrangea: 25, gypsophila: 6
    }
    this.packagingPriceMap = {}
  }

  updatePackagingPrices(prices) {
    this.packagingPriceMap = { ...this.packagingPriceMap, ...prices }
  }

  calculate(configuration) {
    let total = 0

    total += this.calculateFlowerCost(configuration.flowers)
    total += this.calculatePackagingCost(configuration.packaging)
    total += this.calculateDecorationCost(configuration.decorations)

    total = this.applyQuantityDiscount(total, configuration.quantity || 12)
    total = this.applyComboDiscount(total, configuration)

    return Math.round(total * 100) / 100
  }

  calculateFlowerCost(flowers) {
    if (!Array.isArray(flowers)) return 0
    return flowers.reduce((sum, flower) => {
      const unitPrice = this.getFlowerUnitPrice(flower.type)
      return sum + (unitPrice * (flower.quantity || 1))
    }, 0)
  }

  calculatePackagingCost(packaging) {
    if (!packaging || !packaging.styleId) return 0

    const stylePrice = this.packagingPriceMap[packaging.styleId]
    let cost = stylePrice != null ? stylePrice : 15

    if (packaging.premiumMaterial) {
      cost *= 1.2
    }

    return cost
  }

  calculateDecorationCost(decorations) {
    if (!Array.isArray(decorations)) return 0
    return decorations.reduce((sum, deco) => {
      const basePrice = deco.type === 'ribbon' ? 5 : deco.type === 'card' ? 3 : 8
      return sum + basePrice
    }, 0)
  }

  applyQuantityDiscount(price, quantity) {
    if (quantity >= 50) return price * 0.85
    if (quantity >= 30) return price * 0.9
    if (quantity >= 20) return price * 0.95
    return price
  }

  applyComboDiscount(price, config) {
    if (!config || !Array.isArray(config.flowers)) return price

    const flowerTypes = config.flowers.map(f => f.type)
    if (flowerTypes.includes('rose_red') && flowerTypes.includes('lavender')) {
      price -= 10
    }

    return Math.max(0, price)
  }

  getFlowerUnitPrice(flowerType) {
    return this.flowerPriceList[flowerType] || 15
  }

  getPriceBreakdown(configuration) {
    const flowerCost = this.calculateFlowerCost(configuration.flowers)
    const packagingCost = this.calculatePackagingCost(configuration.packaging)
    const decorationCost = this.calculateDecorationCost(configuration.decorations)
    const subtotal = flowerCost + packagingCost + decorationCost
    const quantity = configuration.quantity || 12
    const discountRate = quantity >= 50 ? 0.85 : quantity >= 30 ? 0.9 : quantity >= 20 ? 0.95 : 1
    const discount = subtotal * (1 - discountRate)
    const total = this.calculate(configuration)

    return { flowerCost, packagingCost, decorationCost, subtotal, discount, total, quantity }
  }
}

const priceCalculator = new PriceCalculator()
export default priceCalculator
