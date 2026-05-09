import api from '@/api'
import {
  parseMediaList,
  parseModelList,
  serializeMediaList,
  serializeModelList
} from '@/utils/productMedia'

const DEFAULT_CATEGORY_ID = 1

const parseCsv = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value.filter(Boolean)

  return String(value)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
}

const parseDimensions = (value) => {
  if (!value || typeof value !== 'string') {
    return { length: 0, width: 0, height: 0 }
  }

  const [length, width, height] = value.split('x').map(Number)

  return {
    length: Number.isFinite(length) ? length : 0,
    width: Number.isFinite(width) ? width : 0,
    height: Number.isFinite(height) ? height : 0
  }
}

const parseJsonObject = (value) => {
  if (!value) return {}
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value
  }

  if (typeof value !== 'string') {
    return {}
  }

  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

const mapBackendStatusToUi = (status) => {
  const mapping = {
    PUBLISHED: 'active',
    DRAFT: 'draft',
    OFFLINE: 'off_sale',
    DELETED: 'deleted'
  }

  return mapping[status] || 'draft'
}

const mapUiStatusToBackend = (status) => {
  const mapping = {
    active: 'PUBLISHED',
    on_sale: 'PUBLISHED',
    draft: 'DRAFT',
    sold_out: 'OFFLINE',
    off_sale: 'OFFLINE'
  }

  return mapping[status] || 'DRAFT'
}

const normalizeStoreId = (product) => {
  const rawStoreId = product?.storeId ?? product?.store?.id ?? product?.store?.storeId ?? null
  const parsedStoreId = Number(rawStoreId)

  return Number.isFinite(parsedStoreId) && parsedStoreId > 0 ? parsedStoreId : null
}

const normalizeStoreName = (product) => {
  return product?.storeName || product?.store?.name || product?.store?.storeName || ''
}

const resolvePrimarySku = (skus) => {
  if (!Array.isArray(skus) || !skus.length) {
    return {}
  }

  return skus.find(sku => sku && sku.price != null) || skus[0] || {}
}

const resolveBasePrice = (productData) => {
  const explicitPrice = Number(productData?.price)
  if (Number.isFinite(explicitPrice) && explicitPrice >= 0) {
    return explicitPrice
  }

  if (Array.isArray(productData?.skus)) {
    const firstSkuWithPrice = productData.skus.find(sku => sku && sku.price != null && sku.price !== '')
    if (firstSkuWithPrice) {
      const skuPrice = Number(firstSkuWithPrice.price)
      if (Number.isFinite(skuPrice) && skuPrice >= 0) {
        return skuPrice
      }
    }
  }

  return 0
}

const buildSkuCode = (productData, sku, index) => {
  if (sku?.skuCode) {
    return sku.skuCode
  }

  const baseCode = String(productData?.sku || `AUTO-${Date.now()}`).trim()
  return `${baseCode}-${index + 1}`
}

const normalizeProduct = (product) => {
  const primarySku = resolvePrimarySku(product?.skus)
  const images = parseMediaList(product?.images)
  const models = parseModelList(product?.modelUrl)
  const seo = parseJsonObject(product?.seo)
  const salePrice = seo?.salePrice == null || seo?.salePrice === ''
    ? null
    : Number(seo.salePrice)

  return {
    ...product,
    storeId: normalizeStoreId(product),
    storeName: normalizeStoreName(product),
    category: product?.categoryName || product?.category?.name || '',
    categoryId: product?.categoryId ?? DEFAULT_CATEGORY_ID,
    brand: product?.brandName || product?.brand?.name || '',
    brandId: product?.brandId ?? null,
    tags: parseCsv(product?.tags),
    sku: primarySku.skuCode || '',
    price: Number(primarySku.price ?? product?.basePrice ?? 0),
    salePrice: Number.isFinite(salePrice) ? salePrice : null,
    stock: Number(primarySku.stockQuantity ?? 0),
    lowStockThreshold: Number(primarySku.lowStockThreshold ?? 10),
    thumbnail: product?.thumbnail || product?.imageUrl || '',
    images,
    models,
    weight: product?.weight == null ? null : Number(product.weight),
    dimensions: parseDimensions(product?.dimensions),
    status: mapBackendStatusToUi(product?.status),
    visibility: parseCsv(product?.visibility),
    seo,
    sales: Number(product?.sales ?? 0),
    basePrice: Number(product?.basePrice ?? primarySku.price ?? 0)
  }
}

const buildProductPayload = (productData) => {
  const seo = parseJsonObject(productData.seo)
  const nextSeo = {
    ...seo,
    salePrice: productData.salePrice == null || productData.salePrice === ''
      ? null
      : Number(productData.salePrice)
  }

  const basePrice = resolveBasePrice(productData)

  return {
    storeId: productData.storeId ? Number(productData.storeId) : undefined,
    name: productData.name,
    description: productData.description,
    basePrice,
    categoryId: productData.categoryId ? Number(productData.categoryId) : undefined,
    brandId: productData.brandId ? Number(productData.brandId) : undefined,
    categoryName: productData.category || '',
    brandName: productData.brand || '',
    status: mapUiStatusToBackend(productData.status),
    tags: parseCsv(productData.tags).join(','),
    thumbnail: productData.thumbnail || undefined,
    images: serializeMediaList(productData.images),
    modelUrl: serializeModelList(productData.models),
    weight: productData.weight == null || productData.weight === '' ? undefined : Number(productData.weight),
    dimensions: `${productData.dimensions.length || 0}x${productData.dimensions.width || 0}x${productData.dimensions.height || 0}`,
    visibility: parseCsv(productData.visibility).join(','),
    seo: JSON.stringify(nextSeo),
    skus: Array.isArray(productData.skus) && productData.skus.length > 0
      ? productData.skus.map((sku, index) => ({
          skuCode: buildSkuCode(productData, sku, index),
          name: sku.name || '',
          description: sku.description || '',
          price: sku.price != null ? Number(sku.price) : 0,
          stockQuantity: sku.stockQuantity != null ? Number(sku.stockQuantity) : 0,
          lowStockThreshold: sku.lowStockThreshold != null ? Number(sku.lowStockThreshold) : 10,
          imageUrl: sku.imageUrl || '',
          modelUrl: sku.modelUrl || '',
          active: sku.active != null ? sku.active : true
        }))
      : [{
          skuCode: productData.sku || '',
          name: '',
          description: '',
          price: Number(productData.price || 0),
          stockQuantity: Number(productData.stock || 0),
          lowStockThreshold: Number(productData.lowStockThreshold || 10),
          imageUrl: '',
          modelUrl: '',
          active: true
        }]
  }
}

const state = {
  products: [],
  currentProduct: null,
  loading: false,
  error: null,
  filters: {
    category: null,
    status: null,
    search: '',
    minPrice: null,
    maxPrice: null,
    sortBy: 'default'
  }
}

const getters = {
  filteredProducts: state => {
    let products = [...state.products]

    if (state.filters.category) {
      products = products.filter(product => product.category === state.filters.category)
    }

    if (state.filters.status) {
      products = products.filter(product => product.status === state.filters.status)
    }

    if (state.filters.search) {
      const search = state.filters.search.toLowerCase()
      products = products.filter(product =>
        product.name.toLowerCase().includes(search) ||
        String(product.id).toLowerCase().includes(search) ||
        (product.sku && product.sku.toLowerCase().includes(search))
      )
    }

    if (state.filters.minPrice !== null) {
      products = products.filter(product => product.price >= state.filters.minPrice)
    }

    if (state.filters.maxPrice !== null) {
      products = products.filter(product => product.price <= state.filters.maxPrice)
    }

    switch (state.filters.sortBy) {
      case 'price_asc':
        products.sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        products.sort((a, b) => b.price - a.price)
        break
      case 'name':
        products.sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        break
    }

    return products
  },

  productById: state => id => {
    return state.products.find(product => product.id === id)
  },

  lowStockProducts: state => {
    return state.products.filter(product => product.stock <= product.lowStockThreshold)
  }
}

const mutations = {
  SET_PRODUCTS(state, products) {
    state.products = products
  },

  SET_CURRENT_PRODUCT(state, product) {
    state.currentProduct = product
  },

  SET_LOADING(state, loading) {
    state.loading = loading
  },

  SET_ERROR(state, error) {
    state.error = error
  },

  SET_FILTERS(state, filters) {
    state.filters = { ...state.filters, ...filters }
  },

  ADD_PRODUCT(state, product) {
    state.products.unshift(product)
  },

  UPDATE_PRODUCT(state, updatedProduct) {
    const index = state.products.findIndex(p => p.id === updatedProduct.id)
    if (index !== -1) {
      state.products.splice(index, 1, updatedProduct)
    }
  },

  DELETE_PRODUCT(state, id) {
    state.products = state.products.filter(p => p.id !== id)
  },

  UPDATE_PRODUCT_STOCK(state, { id, quantity }) {
    const product = state.products.find(p => p.id === id)
    if (product) {
      product.stock = quantity
      product.updatedAt = new Date().toISOString()
    }
  }
}

const actions = {
  async fetchProducts({ commit }, params = {}) {
    const showLoading = params.showLoading !== false;
    if (showLoading) {
      commit('SET_LOADING', true)
    }
    commit('SET_ERROR', null)

    try {
      const query = new URLSearchParams()
      Object.keys(params).forEach(key => {
        if (key !== 'showLoading' && params[key] !== null && params[key] !== undefined && params[key] !== '') {
          query.append(key, params[key])
        }
      })
      const queryString = query.toString()
      const url = `/products${queryString ? '?' + queryString : ''}`
      
      const response = await api.get(url)

      if (response.success) {
        const rawProducts = Array.isArray(response.data)
          ? response.data
          : (response.data?.items || [])
        const products = rawProducts.map(normalizeProduct)
        commit('SET_PRODUCTS', products)
        return { success: true, products }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      if (showLoading) {
        commit('SET_LOADING', false)
      }
    }
  },

  async fetchMerchantProducts({ commit }, params = {}) {
    const showLoading = params.showLoading !== false;
    if (showLoading) {
      commit('SET_LOADING', true)
    }
    commit('SET_ERROR', null)

    try {
      const query = new URLSearchParams()
      Object.keys(params).forEach(key => {
        if (key !== 'showLoading' && params[key] !== null && params[key] !== undefined && params[key] !== '') {
          query.append(key, params[key])
        }
      })
      const queryString = query.toString()
      const url = `/merchant/products${queryString ? '?' + queryString : ''}`
      
      const response = await api.get(url)

      if (response.success) {
        const rawProducts = Array.isArray(response.data)
          ? response.data
          : (response.data?.items || [])
        const products = rawProducts.map(normalizeProduct)
        commit('SET_PRODUCTS', products)
        return { success: true, products }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      if (showLoading) {
        commit('SET_LOADING', false)
      }
    }
  },

  async fetchProduct({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    commit('SET_CURRENT_PRODUCT', null)

    try {
      const response = await api.get(`/products/${id}`)

      if (response.success) {
        const product = normalizeProduct(response.data)
        commit('SET_CURRENT_PRODUCT', product)
        return { success: true, product }
      } else {
        commit('SET_ERROR', response.message)
        commit('SET_CURRENT_PRODUCT', null)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      commit('SET_CURRENT_PRODUCT', null)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async fetchMerchantProduct({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    commit('SET_CURRENT_PRODUCT', null)

    try {
      const response = await api.get(`/merchant/products/${id}`)

      if (response.success) {
        const product = normalizeProduct(response.data)
        commit('SET_CURRENT_PRODUCT', product)
        return { success: true, product }
      } else {
        commit('SET_ERROR', response.message)
        commit('SET_CURRENT_PRODUCT', null)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      commit('SET_CURRENT_PRODUCT', null)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async createProduct({ commit }, productData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post('/merchant/products', buildProductPayload(productData))

      if (response.success) {
        const product = normalizeProduct(response.data)
        commit('ADD_PRODUCT', product)
        return { success: true, product }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async updateProduct({ commit }, { id, data }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/products/${id}`, buildProductPayload(data))

      if (response.success) {
        const normalizedProduct = normalizeProduct(response.data)
        const product = {
          ...data,
          ...normalizedProduct,
          storeId: normalizedProduct.storeId ?? normalizeStoreId(data),
          storeName: normalizedProduct.storeName || normalizeStoreName(data)
        }
        commit('UPDATE_PRODUCT', product)
        return { success: true, product }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async publishProduct({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.post(`/merchant/products/${id}/publish`)

      if (response.success) {
        const product = normalizeProduct(response.data)
        commit('UPDATE_PRODUCT', product)
        return { success: true, product }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async deleteProduct({ commit }, id) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.delete(`/merchant/products/${id}`)

      if (response.success) {
        commit('DELETE_PRODUCT', id)
        return { success: true }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async updateStock({ commit }, { id, quantity }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)

    try {
      const response = await api.put(`/merchant/inventory/${id}/stock`, { stockQuantity: quantity })

      if (response.success) {
        commit('UPDATE_PRODUCT_STOCK', { id, quantity })
        return { success: true, product: response.data }
      } else {
        commit('SET_ERROR', response.message)
        return { success: false, message: response.message }
      }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async searchProducts({ commit, dispatch }, query) {
    commit('SET_FILTERS', { search: query })
    return dispatch('fetchProducts')
  },

  setFilters({ commit }, filters) {
    commit('SET_FILTERS', filters)
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
