<template>
  <div class="product-form-content">
    <div class="form-header">
      <router-link to="/merchant/products" class="back-link">
        ← Back to Products
      </router-link>
      <h1 class="page-title">{{ isEdit ? 'Edit Product' : 'Add New Product' }}</h1>
    </div>

    <form @submit.prevent="handleSubmit" class="product-form">
      <!-- Product Information -->
      <div class="form-section">
        <h2 class="form-section-title">Product Information</h2>

        <div class="form-group">
          <label class="form-label required">Product Name</label>
          <input
            type="text"
            class="form-input"
            v-model="form.name"
            placeholder="Enter product name"
            required
          >
          <p class="form-hint">This name will be displayed in the product listing as the main title.</p>
        </div>

        <div class="form-group">
          <label class="form-label required">Description</label>
          <textarea
            class="form-textarea"
            v-model="form.description"
            rows="6"
            placeholder="Enter product description (This description will appear in the product listing under the main image)"
            required
          ></textarea>
          <p class="form-hint">This description will be displayed in the product listing page under the main thumbnail image.</p>
        </div>

        <div class="form-group">
          <label class="form-label" :class="{ required: hasMerchantStores }">Store</label>
          <select class="form-select" v-model.number="form.storeId" :required="hasMerchantStores">
            <option :value="null">Select store</option>
            <option v-for="merchantStore in merchantStores" :key="merchantStore.id" :value="merchantStore.id">
              {{ merchantStore.name }}
            </option>
          </select>
          <p class="form-hint" v-if="hasMerchantStores">New products will be added to the selected store.</p>
          <p class="form-hint" v-else>No store detected. A default store will be used when saving.</p>
        </div>

        <div class="form-row">
          <div class="form-group form-group-half">
            <label class="form-label required">Category</label>
            <select class="form-select" v-model.number="form.categoryId" required>
              <option :value="null">Select category</option>
              <option v-for="cat in categoryList" :key="cat.id" :value="cat.id">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <div class="form-group form-group-half">
            <label class="form-label required">Brand</label>
            <select class="form-select" v-model.number="form.brandId" required>
              <option :value="null">Select brand</option>
              <option v-for="brand in brandList" :key="brand.id" :value="brand.id">
                {{ brand.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group form-group-half">
            <label class="form-label">SKU</label>
            <input 
              type="text" 
              class="form-input" 
              v-model="form.sku"
              placeholder="Auto-generated"
            >
          </div>
        </div>

      </div>

      <!-- Media -->
      <div class="form-section">
        <h2 class="form-section-title">Media</h2>
        
        <div class="form-group">
          <label class="form-label required">Product Thumbnail</label>
          <div class="thumbnail-upload-container">
            <div 
              v-if="form.thumbnail" 
              class="thumbnail-preview"
            >
              <img :src="form.thumbnail" alt="Thumbnail Preview" />
              <button type="button" class="remove-media-btn" @click="removeThumbnail">×</button>
            </div>
            <label 
              v-if="!form.thumbnail" 
              class="thumbnail-upload-btn"
            >
              <input 
                type="file" 
                accept="image/*" 
                class="hidden-input" 
                @change="handleThumbnailUpload"
              >
              <div class="upload-icon">+</div>
              <span>Upload Thumbnail</span>
            </label>
          </div>
          <p class="form-hint">Upload 1 thumbnail image for product cover display. Recommended size: 800×800px. Supported formats: JPG, PNG, WebP.</p>
          <p v-if="uploadingThumbnail" class="form-hint">Uploading thumbnail...</p>
        </div>

      </div>

      <!-- Product Variants (Images + 3D Models) -->
      <div class="form-section">
        <h2 class="form-section-title">Product Variants</h2>
        <p class="form-hint">Create up to 3 variants. Each variant includes an image + 3D model combination that customers can choose from. <strong>Example: Red Rose (image + model), Pink Rose (image + model), White Rose (image + model)</strong></p>

        <div class="variants-container">
          <div v-for="(variant, index) in form.skus" :key="'variant-'+index" class="variant-card">
            <div class="variant-header">
              <span class="variant-badge">Option {{ index + 1 }}</span>
              <button 
                type="button" 
                class="btn-remove-variant" 
                @click="removeVariant(index)"
                v-if="form.skus.length > 1"
              >
                ✕ Remove
              </button>
            </div>

            <div class="variant-body">
              <div class="form-group">
                <label class="form-label required">Variant Name</label>
                <input
                  type="text"
                  class="form-input"
                  v-model="variant.name"
                  placeholder="Enter variant name"
                  required
                >
              </div>

              <div class="form-group">
                <label class="form-label required">Variant Description</label>
                <textarea
                  class="form-textarea variant-description"
                  v-model="variant.description"
                  rows="3"
                  placeholder="Enter description for this variant"
                  required
                ></textarea>
                <p class="form-hint">This description will be displayed in the product detail page for this specific variant.</p>
              </div>

              <div class="variant-media-grid">
                <!-- Variant Image -->
                <div class="media-upload-section">
                  <label class="media-label">Image</label>
                  <div class="media-upload-box" :class="{ 'has-media': variant.imageUrl }">
                    <div v-if="variant.imageUrl" class="media-preview-filled">
                      <img :src="variant.imageUrl" alt="Variant Image" />
                      <button type="button" class="remove-media-btn" @click="variant.imageUrl = ''">×</button>
                    </div>
                    <label v-else class="media-upload-label">
                      <input 
                        type="file" 
                        accept="image/*" 
                        class="hidden-input" 
                        @change="(e) => handleVariantImageUpload(e, index)"
                      >
                      <div class="upload-icon-large">📷</div>
                      <span>Upload Image</span>
                    </label>
                  </div>
                </div>

                <!-- Variant 3D Model -->
                <div class="media-upload-section">
                  <label class="media-label">3D Model</label>
                  <div class="media-upload-box model-box" :class="{ 'has-media': variant.modelUrl }">
                    <div v-if="variant.modelUrl" class="media-preview-filled model-preview-filled">
                      <div class="model-icon-large">3D</div>
                      <span class="model-filename">{{ getFileName(variant.modelUrl) }}</span>
                      <button type="button" class="remove-media-btn" @click="variant.modelUrl = ''">×</button>
                    </div>
                    <label v-else class="media-upload-label">
                      <input 
                        type="file" 
                        accept=".glb,.gltf,.obj" 
                        class="hidden-input" 
                        @change="(e) => handleVariantModelUpload(e, index)"
                      >
                      <div class="upload-icon-large">🎮</div>
                      <span>Upload 3D Model</span>
                    </label>
                  </div>
                </div>
              </div>

              <div class="variant-pricing-row">
                <div class="form-group">
                  <label class="form-label required">Price ($)</label>
                  <input 
                    type="number" 
                    class="form-input" 
                    v-model.number="variant.price"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    required
                  >
                </div>

                <div class="form-group">
                  <label class="form-label required">Stock</label>
                  <input 
                    type="number" 
                    class="form-input" 
                    v-model.number="variant.stockQuantity"
                    min="0"
                    placeholder="0"
                    required
                  >
                </div>
              </div>
            </div>
          </div>
        </div>

        <button 
          type="button" 
          class="btn-add-variant" 
          @click="addVariant"
          v-if="form.skus.length < 3"
        >
          <span>＋</span> Add Another Variant ({{ form.skus.length }}/3)
        </button>
      </div>

      <!-- Shipping -->
      <div class="form-section">
        <h2 class="form-section-title">Shipping</h2>
        
        <div class="form-row">
          <div class="form-group form-group-half">
            <label class="form-label">Weight</label>
            <div class="input-with-addon">
              <input 
                type="number" 
                class="form-input" 
                v-model.number="form.weight"
                step="0.01"
                min="0"
                placeholder="0.00"
              >
              <span class="input-addon">kg</span>
            </div>
          </div>

          <div class="form-group form-group-half">
            <label class="form-label">Dimensions (L × W × H)</label>
            <div class="dimensions-input">
              <input 
                type="number" 
                class="form-input-small" 
                v-model.number="form.dimensions.length"
                step="0.1"
                min="0"
                placeholder="L"
              >
              <input 
                type="number" 
                class="form-input-small" 
                v-model.number="form.dimensions.width"
                step="0.1"
                min="0"
                placeholder="W"
              >
              <input 
                type="number" 
                class="form-input-small" 
                v-model.number="form.dimensions.height"
                step="0.1"
                min="0"
                placeholder="H"
              >
              <span class="input-addon">cm</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Status -->
      <div class="form-section">
        <h2 class="form-section-title">Status</h2>
        
        <div class="form-row">
          <div class="form-group form-group-half">
            <label class="form-label">Product Status</label>
            <select class="form-select" v-model="form.status">
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <div class="form-group form-group-half">
            <label class="form-label">Visibility</label>
            <div class="checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="form.visibility" value="online">
                <span>Online Store</span>
              </label>
              <label class="checkbox-label">
                <input type="checkbox" v-model="form.visibility" value="search">
                <span>Search Results</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="form-actions">
        <button type="button" class="btn-secondary" @click="handleCancel">
          Cancel
        </button>
        <button 
          v-if="isEdit" 
          type="button" 
          class="btn-danger" 
          @click="handleDelete"
        >
          Delete Product
        </button>
        <button type="submit" class="btn-primary" :disabled="loading || isSubmitting || uploadingImages || uploadingModels || uploadingThumbnail">
          {{ loading || isSubmitting ? 'Saving...' : ((uploadingImages || uploadingModels || uploadingThumbnail) ? 'Uploading Media...' : 'Save Product') }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'
import api from '@/api'

const store = useStore()
const router = useRouter()
const route = useRoute()
const message = useMessage()

const isEdit = computed(() => !!route.params.id)
const loading = ref(false)
const isSubmitting = ref(false)
const merchantStores = computed(() => store.getters['storeProfile/storeList'] || [])
const hasMerchantStores = computed(() => merchantStores.value.length > 0)

const categoryList = ref([])
const brandList = ref([])

const createDefaultForm = () => ({
  storeId: null,
  name: '',
  description: '',
  category: '',
  categoryId: null,
  brandId: null,
  tags: [],
  sku: '',
  thumbnail: '',
  images: [],
  models: [],
  skus: [{
    name: '',
    description: '',
    skuCode: '',
    price: null,
    stockQuantity: null,
    lowStockThreshold: 10,
    imageUrl: '',
    modelUrl: ''
  }],
  weight: null,
  dimensions: { length: 0, width: 0, height: 0 },
  status: 'active',
  visibility: ['online', 'search'],
  seo: {}
})

const form = ref(createDefaultForm())
const uploadingImages = ref(false)
const uploadingModels = ref(false)
const uploadingThumbnail = ref(false)

const normalizeStoreId = (value) => {
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : null
}

const resolveStoreId = (product = {}) => {
  return normalizeStoreId(
    product?.storeId ??
    product?.store?.id ??
    route.query.storeId
  ) ?? (merchantStores.value.length === 1 ? merchantStores.value[0].id : null)
}

const normalizeFormProduct = (product = {}) => ({
  ...createDefaultForm(),
  ...product,
  storeId: resolveStoreId(product),
  name: product?.name || '',
  category: product?.category || '',
  categoryId: product?.categoryId ?? product?.category?.id ?? null,
  brandId: product?.brandId ?? product?.brand?.id ?? null,
  tags: Array.isArray(product?.tags) ? product.tags : [],
  thumbnail: product?.thumbnail || product?.imageUrl || '',
  images: Array.isArray(product?.images) ? product.images : [],
  models: Array.isArray(product?.models) ? product.models : [],
  skus: Array.isArray(product?.skus) && product.skus.length > 0 
    ? product.skus.map(sku => ({
        name: sku.name || 'Variant',
        description: sku.description || '',
        skuCode: sku.skuCode || '',
        price: sku.price ?? 0,
        stockQuantity: sku.stockQuantity ?? 0,
        lowStockThreshold: sku.lowStockThreshold ?? 10,
        imageUrl: sku.imageUrl || '',
        modelUrl: sku.modelUrl || ''
      }))
    : createDefaultForm().skus,
  weight: product?.weight == null ? null : Number(product.weight),
  dimensions: product?.dimensions || { length: 0, width: 0, height: 0 },
  visibility: Array.isArray(product?.visibility) && product.visibility.length ? product.visibility : ['online', 'search'],
  seo: product?.seo && typeof product.seo === 'object' ? product.seo : {}
})

const uploadMediaFiles = async (kind, files) => {
  console.log(`[Upload] Starting upload for kind: ${kind}, files:`, files)
  
  try {
    // Try NestJS endpoint first (if available)
    const formData = new FormData()
    files.forEach(file => formData.append('files', file))
    console.log(`[Upload] Trying NestJS endpoint: /merchant/products/media/upload?kind=${kind}`)
    const response = await api.postForm(`/merchant/products/media/upload?kind=${kind}`, formData)
    console.log(`[Upload] NestJS response:`, response)
    
    if (response.success && Array.isArray(response.data)) {
      console.log(`[Upload] Success from NestJS, returning data:`, response.data)
      return response.data
    }
  } catch (error) {
    console.warn(`[Upload] NestJS endpoint failed:`, error.message)
    
    // Fallback to Spring Boot endpoint
    console.log(`[Upload] Falling back to Spring Boot endpoint: /upload`)
    try {
      const results = []
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        const response = await api.postForm('/upload', formData)
        console.log(`[Upload] Spring Boot response for ${file.name}:`, response)
        
        if (response.success || response.data) {
          const url = response.data || response.url || ''
          if (url) {
            results.push({
              name: file.name,
              url: url,
              type: file.name.split('.').pop()?.toLowerCase() || ''
            })
          }
        }
      }
      
      if (results.length > 0) {
        console.log(`[Upload] Success from Spring Boot, returning:`, results)
        return results
      }
    } catch (fallbackError) {
      console.error(`[Upload] Spring Boot endpoint also failed:`, fallbackError.message)
    }
  }
  
  // If all uploads failed, return empty array (caller will handle fallback to local preview)
  console.warn(`[Upload] All upload endpoints failed, returning empty array`)
  return []
}

const createLocalPreviewUrl = (file) => {
  return URL.createObjectURL(file)
}

const isUploadEndpointUnavailable = (error) => {
  const messageText = String(error?.message || '')
  return messageText.includes('404') || messageText.includes('Failed to fetch') || messageText.includes('ERR_CONNECTION_RESET')
}

const isTemporaryMediaUrl = (value) => {
  const url = String(value || '')
  return url.startsWith('blob:') || url.startsWith('data:')
}

const hasPendingMediaUploads = () => {
  const hasPendingImages = (form.value.images || []).some(item => isTemporaryMediaUrl(item))
  const hasPendingModels = (form.value.models || []).some(item => isTemporaryMediaUrl(item?.url))
  const hasPendingThumbnail = isTemporaryMediaUrl(form.value.thumbnail)
  return hasPendingImages || hasPendingModels || hasPendingThumbnail
}

const handleThumbnailUpload = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  
  try {
    uploadingThumbnail.value = true
    const uploadedThumbnails = await uploadMediaFiles('thumbnail', [file])
    if (uploadedThumbnails.length > 0 && uploadedThumbnails[0].url) {
      form.value.thumbnail = uploadedThumbnails[0].url
    }
  } catch (error) {
    if (isUploadEndpointUnavailable(error)) {
      form.value.thumbnail = createLocalPreviewUrl(file)
      message.warning('缩略图上传接口当前不可用，已切换为本地预览模式。此时不要直接保存，请先确保后端上传接口可用后重新上传。')
    } else {
      message.error(error.message || 'Failed to upload thumbnail')
    }
  } finally {
    uploadingThumbnail.value = false
    event.target.value = ''
  }
}

const removeThumbnail = () => {
  form.value.thumbnail = ''
}

const handleImageUpload = async (event) => {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  
  const remainingSlots = 3 - form.value.images.length
  const filesToAdd = files.slice(0, remainingSlots)
  
  if (files.length > remainingSlots) {
    message.warning(`You can only upload a maximum of 3 images. ${files.length - remainingSlots} images were ignored.`)
  }

  try {
    uploadingImages.value = true
    const uploadedImages = await uploadMediaFiles('image', filesToAdd)
    form.value.images.push(...uploadedImages.map(item => item.url).filter(Boolean))
  } catch (error) {
    if (isUploadEndpointUnavailable(error)) {
      const fallbackImages = filesToAdd.map(file => createLocalPreviewUrl(file))
      form.value.images.push(...fallbackImages.filter(Boolean))
      message.warning('图片上传接口当前不可用，已切换为本地预览模式。此时不要直接保存，请先确保后端上传接口可用后重新上传。')
    } else {
      message.error(error.message || 'Failed to upload images')
    }
  } finally {
    uploadingImages.value = false
    event.target.value = ''
  }
}

const handleModelUpload = async (event) => {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  
  const remainingSlots = 3 - form.value.models.length
  const filesToAdd = files.slice(0, remainingSlots)
  
  if (files.length > remainingSlots) {
    message.warning(`You can only upload a maximum of 3 3D models. ${files.length - remainingSlots} models were ignored.`)
  }

  try {
    uploadingModels.value = true
    const uploadedModels = await uploadMediaFiles('model', filesToAdd)
    form.value.models.push(...uploadedModels.filter(item => item?.url))
  } catch (error) {
    if (isUploadEndpointUnavailable(error)) {
      const fallbackModels = filesToAdd.map((file) => ({
        name: file.name,
        url: createLocalPreviewUrl(file),
        type: file.name.split('.').pop()?.toLowerCase() || ''
      }))
      form.value.models.push(...fallbackModels.filter(item => item?.url))
      message.warning('3D 模型上传接口当前不可用，已切换为本地预览模式。此时不要直接保存，请先确保后端上传接口可用后重新上传。')
    } else {
      message.error(error.message || 'Failed to upload 3D models')
    }
  } finally {
    uploadingModels.value = false
    event.target.value = ''
  }
}

const removeImage = (index) => {
  form.value.images.splice(index, 1)
}

const removeModel = (index) => {
  form.value.models.splice(index, 1)
}

const addVariant = () => {
  if (form.value.skus.length >= 3) return

  form.value.skus.push({
    name: '',
    description: '',
    skuCode: '',
    price: null,
    stockQuantity: null,
    lowStockThreshold: 10,
    imageUrl: '',
    modelUrl: ''
  })
}

const removeVariant = (index) => {
  if (form.value.skus.length > 1) {
    form.value.skus.splice(index, 1)
  }
}

const handleVariantImageUpload = async (event, variantIndex) => {
  const file = event.target.files?.[0]
  if (!file) return
  
  try {
    const uploadedImages = await uploadMediaFiles('image', [file])
    if (uploadedImages.length > 0 && uploadedImages[0].url) {
      form.value.skus[variantIndex].imageUrl = uploadedImages[0].url
    }
  } catch (error) {
    if (isUploadEndpointUnavailable(error)) {
      form.value.skus[variantIndex].imageUrl = createLocalPreviewUrl(file)
      message.warning('图片上传接口当前不可用，已切换为本地预览模式')
    } else {
      message.error(error.message || 'Failed to upload image')
    }
  } finally {
    event.target.value = ''
  }
}

const handleVariantModelUpload = async (event, variantIndex) => {
  const file = event.target.files?.[0]
  if (!file) return
  
  try {
    const uploadedModels = await uploadMediaFiles('model', [file])
    if (uploadedModels.length > 0 && uploadedModels[0].url) {
      form.value.skus[variantIndex].modelUrl = uploadedModels[0].url
    }
  } catch (error) {
    if (isUploadEndpointUnavailable(error)) {
      form.value.skus[variantIndex].modelUrl = createLocalPreviewUrl(file)
      message.warning('3D模型上传接口当前不可用，已切换为本地预览模式')
    } else {
      message.error(error.message || 'Failed to upload 3D model')
    }
  } finally {
    event.target.value = ''
  }
}

const getFileName = (url) => {
  if (!url) return ''
  const parts = url.split('/')
  return parts[parts.length - 1] || 'model'
}

onMounted(async () => {
  try {
    const [filtersResponse, storeListResult] = await Promise.all([
      api.get('/filters/all'),
      store.dispatch('storeProfile/fetchStoreList')
    ])

    if (filtersResponse.success && filtersResponse.data) {
      categoryList.value = filtersResponse.data.categories || []
      brandList.value = filtersResponse.data.brands || []
    }

    if (!storeListResult.success) {
      message.warning('Failed to load store list, the default store will be used')
    }
  } catch (error) {
    console.error('Failed to fetch filters or stores:', error)
    message.error('Failed to load form data')
  }

  const presetStoreId = route.query.storeId ? Number(route.query.storeId) : null

  if (isEdit.value) {
    loading.value = true
    const result = await store.dispatch('product/fetchMerchantProduct', route.params.id)
    if (result.success) {
      console.log('Edit mode - Loaded product data:', result.product)
      console.log('Edit mode - SKUs data:', result.product?.skus)
      form.value = normalizeFormProduct({
        ...result.product,
        storeId: resolveStoreId(result.product) ?? presetStoreId
      })
      console.log('Edit mode - Form after normalize:', form.value.skus)
    } else {
      message.error('Failed to load product')
    }
    loading.value = false
  } else {
    form.value.sku = 'AUTO-' + Date.now()
    if (presetStoreId) {
      form.value.storeId = presetStoreId
    } else if (merchantStores.value.length === 1) {
      form.value.storeId = merchantStores.value[0].id
    }
  }
})

watch(merchantStores, (stores) => {
  if (!stores.length || form.value.storeId) {
    return
  }

  if (stores.length === 1) {
    form.value.storeId = stores[0].id
  }
}, { immediate: true })

const handleSubmit = async () => {
  if (isSubmitting.value) {
    console.log('[Submit] Already submitting, preventing duplicate submission')
    return
  }

  if (hasMerchantStores.value && !form.value.storeId) {
    message.error('Please select a store for this product')
    return
  }

  if (!form.value.categoryId) {
    message.error('Please select a category for this product')
    return
  }

  if (!form.value.brandId) {
    message.error('Please select a brand for this product')
    return
  }

  if (hasPendingMediaUploads()) {
    message.error('当前图片或 3D 模型还只是本地预览，未完成上传。请先重启后端上传接口后重新添加媒体，再保存商品。')
    return
  }

  isSubmitting.value = true

  console.log('[Submit] Form data before submission:', {
    name: form.value.name,
    thumbnail: form.value.thumbnail,
    skus: form.value.skus.map(sku => ({
      name: sku.name,
      imageUrl: sku.imageUrl,
      modelUrl: sku.modelUrl
    }))
  })

  loading.value = true

  let result
  try {
    if (isEdit.value) {
      result = await store.dispatch('product/updateProduct', {
        id: route.params.id,
        data: form.value
      })
    } else {
      result = await store.dispatch('product/createProduct', form.value)
    }

    console.log('[Submit] API response:', result)

    if (result.success) {
      message.success(isEdit.value ? 'Product updated successfully' : 'Product created successfully')
      router.push('/merchant/products')
    } else {
      message.error(result.message || 'Failed to save product')
    }
  } catch (error) {
    console.error('[Submit] Error during submission:', error)
    message.error(error.message || 'An error occurred while saving the product')
  } finally {
    loading.value = false
    isSubmitting.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/products')
}

const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this product?')) {
    loading.value = true
    const result = await store.dispatch('product/deleteProduct', route.params.id)
    loading.value = false
    
    if (result.success) {
      message.success('Product deleted successfully')
      router.push('/merchant/products')
    } else {
      message.error(result.message || 'Failed to delete product')
    }
  }
}
</script>

<style scoped>
.product-form-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Form sections with background */
.form-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.form-header {
  margin-bottom: 8px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  color: #A87BFF;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 12px;
}

.back-link:hover {
  text-decoration: underline;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333333;
  margin: 0;
}

.form-section {
  background: #FFFFFF;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.form-section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333333;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.form-group {
  margin-bottom: 20px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
  margin-bottom: 8px;
}

.form-label.required::after {
  content: ' *';
  color: #e74c3c;
}

.form-input,
.form-textarea,
.form-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:focus,
.form-textarea:focus,
.form-select:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
}

.variant-description {
  min-height: 80px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group-half {
  margin-bottom: 0;
}

.input-with-addon {
  display: flex;
  align-items: center;
}

.input-with-addon .form-input {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  flex: 1;
}

.input-addon {
  display: inline-flex;
  align-items: center;
  padding: 12px 16px;
  background: #F5F7FA;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-left: none;
  border-top-right-radius: 8px;
  border-bottom-right-radius: 8px;
  color: #666666;
  font-size: 0.875rem;
}

.dimensions-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-input-small {
  flex: 1;
  padding: 12px 8px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.875rem;
  color: #333333;
  background: #FFFFFF;
  text-align: center;
}

.form-input-small:focus {
  outline: none;
  border-color: #A87BFF;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.checkbox-group {
  display: flex;
  gap: 16px;
  padding-top: 8px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  color: #333333;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 24px;
}

.btn-primary {
  padding: 14px 32px;
  background: #A87BFF;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background: #9665ff;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 14px 32px;
  background: #FFFFFF;
  color: #666666;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #A87BFF;
  color: #A87BFF;
}

.btn-danger {
  padding: 14px 32px;
  background: #e74c3c;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-danger:hover {
  background: #c0392b;
}

.media-upload-container {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.thumbnail-upload-container {
  display: flex;
  gap: 16px;
  align-items: center;
  margin-top: 8px;
}

.thumbnail-preview {
  position: relative;
  width: 150px;
  height: 150px;
  border-radius: 8px;
  border: 2px solid #A87BFF;
  overflow: hidden;
  background: #f9f9f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.thumbnail-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-upload-btn {
  width: 150px;
  height: 150px;
  border: 2px dashed #A87BFF;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(168, 123, 255, 0.02);
  color: #A87BFF;
}

.thumbnail-upload-btn:hover {
  border-color: #9665ff;
  background: rgba(168, 123, 255, 0.06);
}

.media-preview {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  overflow: hidden;
  background: #f9f9f9;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.media-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.model-preview {
  background: #f0f0ff;
  padding: 8px;
  text-align: center;
}

.model-icon {
  font-size: 24px;
  font-weight: bold;
  color: #A87BFF;
  margin-bottom: 4px;
}

.model-name {
  font-size: 0.75rem;
  color: #666;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.remove-media-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  border: none;
  border-radius: 50%;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: background 0.2s;
}

.remove-media-btn:hover {
  background: rgba(231, 76, 60, 0.9);
}

.media-upload-btn {
  width: 100px;
  height: 100px;
  border: 1px dashed rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #fff;
  color: #666;
}

.media-upload-btn:hover {
  border-color: #A87BFF;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.02);
}

.upload-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.hidden-input {
  display: none;
}

/* Product Variants Styles */
.variants-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 20px;
}

.variant-card {
  background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
  border: 2px solid #e8ecf4;
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.variant-card:hover {
  border-color: #A87BFF;
  box-shadow: 0 8px 24px rgba(168, 123, 255, 0.12);
  transform: translateY(-2px);
}

.variant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e8ecf4;
}

.variant-badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: white;
  font-size: 14px;
  font-weight: 700;
  border-radius: 20px;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 12px rgba(168, 123, 255, 0.3);
}

.btn-remove-variant {
  padding: 6px 14px;
  background: rgba(231, 76, 60, 0.08);
  color: #e74c3c;
  border: 1px solid rgba(231, 76, 60, 0.2);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-remove-variant:hover {
  background: #e74c3c;
  color: white;
  transform: scale(1.05);
}

.variant-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.variant-media-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.media-upload-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.media-label {
  font-size: 13px;
  font-weight: 600;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.media-upload-box {
  width: 100%;
  height: 180px;
  border: 2px dashed #d0d5dd;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafbfc;
  transition: all 0.3s ease;
  overflow: hidden;
}

.media-upload-box.has-media {
  border-style: solid;
  border-color: #A87BFF;
  background: white;
}

.media-upload-box.model-box {
  background: linear-gradient(135deg, #f0ebff 0%, #ffffff 100%);
  border-color: #c4b5fd;
}

.media-upload-box.model-box.has-media {
  border-color: #A87BFF;
}

.media-preview-filled {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.media-preview-filled img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
}

.model-preview-filled {
  flex-direction: column;
  gap: 12px;
  background: linear-gradient(135deg, #ede7ff 0%, #f8f7ff 100%);
  border-radius: 10px;
}

.model-icon-large {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: white;
  font-size: 28px;
  font-weight: 900;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(168, 123, 255, 0.35);
}

.model-filename {
  font-size: 12px;
  color: #7042c4;
  font-weight: 500;
  max-width: 120px;
  text-align: center;
  word-break: break-all;
}

.media-upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  width: 100%;
  height: 100%;
  transition: all 0.3s ease;
}

.media-upload-label:hover {
  background: rgba(168, 123, 255, 0.04);
}

.upload-icon-large {
  font-size: 48px;
  filter: grayscale(0.2);
  opacity: 0.7;
  transition: all 0.3s ease;
}

.media-upload-label:hover .upload-icon-large {
  transform: scale(1.15);
  opacity: 1;
  filter: none;
}

.media-upload-label span {
  font-size: 14px;
  font-weight: 600;
  color: #666;
  text-align: center;
}

.variant-pricing-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.btn-add-variant {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: 400px;
  margin: 20px auto 0;
  padding: 16px 32px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%);
  color: #A87BFF;
  border: 2px dashed #A87BFF;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(168, 123, 255, 0.08);
}

.btn-add-variant:hover {
  background: linear-gradient(135deg, #A87BFF 0%, #9665ff 100%);
  color: white;
  border-style: solid;
  box-shadow: 0 8px 24px rgba(168, 123, 255, 0.25);
  transform: translateY(-2px);
}

.btn-add-variant span {
  font-size: 20px;
  font-weight: 800;
}

.form-hint {
  font-size: 0.75rem;
  color: #999;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column-reverse;
  }
  
  .btn-primary,
  .btn-secondary,
  .btn-danger {
    width: 100%;
    text-align: center;
  }
  
  .dimensions-input {
    flex-wrap: wrap;
  }
  
  .form-input-small {
    flex: 1;
    min-width: 80px;
  }
}
</style>
