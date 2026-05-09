class ConstraintEngine {
  constructor() {
    this.rules = []
    this.violations = []
  }

  loadRules(rules) {
    this.rules = rules
  }

  validate(configuration) {
    this.violations = []

    for (const rule of this.rules) {
      const result = this.evaluateRule(rule, configuration)
      if (!result.valid) {
        this.violations.push({
          ruleId: rule.id,
          message: result.message,
          severity: rule.severity || 'error',
          field: result.field
        })
      }
    }

    return {
      valid: this.violations.filter(v => v.severity === 'error').length === 0,
      warnings: this.violations.filter(v => v.severity === 'warning'),
      errors: this.violations.filter(v => v.severity === 'error'),
      violations: this.violations
    }
  }

  evaluateRule(rule, config) {
    switch (rule.type) {
      case 'max_flowers': return this.validateMaxFlowers(rule, config)
      case 'compatible_combination': return this.validateCombination(rule, config)
      case 'color_harmony': return this.validateColorHarmony(rule, config)
      case 'size_constraint': return this.validateSizeConstraint(rule, config)
      case 'packaging_compatibility': return this.validatePackagingCompatibility(rule, config)
      default: return { valid: true }
    }
  }

  validateMaxFlowers(rule, config) {
    const count = config.flowers?.length || 0
    if (count > rule.maxCount) {
      return { valid: false, message: `花卉数量不能超过${rule.maxCount}朵`, field: 'flowers' }
    }
    return { valid: true }
  }

  validateCombination(rule, config) {
    const flowerTypes = config.flowers?.map(f => f.type) || []
    const incompatible = rule.incompatibleCombinations?.find(combo =>
      combo.every(type => flowerTypes.includes(type))
    )
    if (incompatible) {
      return { valid: false, message: `${incompatible.join('和')}不宜搭配在一起`, field: 'flowers' }
    }
    return { valid: true }
  }

  validateColorHarmony(rule, config) {
    const colors = config.flowers?.map(f => f.colorHex).filter(Boolean) || []
    if (colors.length < 2) return { valid: true }

    const clashingPairs = (rule.clashingColors || []).filter(pair =>
      colors.includes(pair[0]) && colors.includes(pair[1])
    )

    if (clashingPairs.length > 0) {
      return { valid: false, message: '存在颜色冲突，建议调整配色方案', field: 'colors', severity: 'warning' }
    }
    return { valid: true }
  }

  validateSizeConstraint(rule, config) {
    const size = config.bouquetSize
    const maxFlowersForSize = { S: 6, M: 12, L: 24, XL: 36 }
    const actualCount = config.flowers?.length || 0
    const maxAllowed = maxFlowersForSize[size] || 12

    if (actualCount > maxAllowed) {
      return { valid: false, message: `${size}尺寸花束最多容纳${maxAllowed}朵花卉`, field: 'bouquetSize' }
    }
    return { valid: true }
  }

  validatePackagingCompatibility(rule, config) {
    if (!config.packaging) return { valid: true }

    const packagingType = config.packaging.type
    const incompatibleSizes = rule.incompatiblePackaging?.[packagingType]

    if (incompatibleSizes && incompatibleSizes.includes(config.bouquetSize)) {
      return { valid: false, message: `此包装不适合${config.bouquetSize}尺寸的花束`, field: 'packaging' }
    }
    return { valid: true }
  }
}

const PRESET_RULES = [
  { id: 'max_flowers_36', type: 'max_flowers', maxCount: 36, severity: 'error' },
  { id: 'incompatible_combos', type: 'compatible_combination', incompatibleCombinations: [['white_lily', 'red_rose']], severity: 'warning' },
  { id: 'color_clash', type: 'color_harmony', clashingColors: [['#FF0000', '#00FF00'], ['#0000FF', '#FFA500']], severity: 'warning' },
  { id: 'size_limits', type: 'size_constraint', severity: 'error' },
  { id: 'packaging_fit', type: 'packaging_compatibility', incompatiblePackaging: { small_box: ['L', 'XL'], paper_wrap: [] }, severity: 'error' }
]

const constraintEngine = new ConstraintEngine()
constraintEngine.loadRules(PRESET_RULES)
export default constraintEngine
