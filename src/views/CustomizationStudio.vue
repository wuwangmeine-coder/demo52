<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import CustomizationEditor from '@/components/product/CustomizationEditor.vue'
import CustomizationWizard from '@/components/customization/CustomizationWizard.vue'
import SchemeCard from '@/components/shared/SchemeCard.vue'
import api from '@/api'

const route = useRoute()
const router = useRouter()
const store = useStore()

const productId = computed(() => route.params.productId || route.query.productId)
const activeTab = ref('wizard')
const savedSchemes = ref([])
const showSchemePanel = ref(false)

const tabs = [
  { id: 'wizard', label: '向导模式', icon: '🧙' },
  { id: 'editor', label: '自由编辑', icon: '🎨' }
]

const configuration = computed(() => store.state.customization.configuration)
const totalPrice = computed(() => store.state.customization.pricing.totalPrice)

onMounted(async () => {
  if (productId.value) {
    await store.dispatch('customization/initSession', productId.value)
  }

  try {
    const response = await api.get('/customization/schemes')
    if (response.success) {
      savedSchemes.value = response.data || []
    }
  } catch (error) {
    console.error('Failed to load saved schemes:', error)
  }
})

const handleWizardComplete = async (result) => {
  const saveResult = await store.dispatch('customization/saveScheme')
  if (saveResult?.success) {
    alert('定制方案已保存！')
  }
}

const handleEditorChange = (sceneState) => {
  console.log('Editor configuration changed:', sceneState)
}

const loadScheme = async (scheme) => {
  await store.dispatch('customization/loadScheme', scheme.id)
  showSchemePanel.value = false
}

const deleteScheme = async (scheme) => {
  if (confirm('确定要删除这个方案吗？')) {
    await store.dispatch('customization/deleteScheme', scheme.id)
    savedSchemes.value = savedSchemes.value.filter(s => s.id !== scheme.id)
  }
}

const shareScheme = (scheme) => {
  alert('分享功能开发中...')
}

const resetCustomization = () => {
  if (confirm('确定要重置所有定制设置吗？')) {
    store.commit('customization/RESET_CONFIGURATION')
  }
}

const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="customization-studio">
    <header class="studio-header">
      <div class="header-left">
        <button class="back-btn" @click="goBack">← 返回</button>
        <h1 class="studio-title">3D 花束定制工作室</h1>
      </div>
      <div class="header-right">
        <div class="price-badge">
          <span class="price-label">预估总价</span>
          <span class="price-value">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <button class="header-btn" @click="showSchemePanel = !showSchemePanel">
          我的方案 ({{ savedSchemes.length }})
        </button>
        <button class="header-btn danger" @click="resetCustomization">重置</button>
      </div>
    </header>

    <div class="studio-body">
      <div class="studio-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="['tab-btn', { active: activeTab === tab.id }]"
          @click="activeTab = tab.id"
        >
          {{ tab.icon }} {{ tab.label }}
        </button>
      </div>

      <div class="studio-content">
        <div v-if="activeTab === 'wizard'" class="wizard-view">
          <CustomizationWizard
            :product-id="productId"
            @complete="handleWizardComplete"
          />
        </div>

        <div v-else-if="activeTab === 'editor'" class="editor-view">
          <CustomizationEditor
            @configuration-change="handleEditorChange"
          />
        </div>
      </div>
    </div>

    <transition name="slide-in">
      <div v-if="showSchemePanel" class="scheme-panel">
        <div class="panel-header">
          <h3>我的定制方案</h3>
          <button class="close-btn" @click="showSchemePanel = false">✕</button>
        </div>
        <div class="panel-body">
          <div v-if="savedSchemes.length === 0" class="empty-state">
            <p>还没有保存的方案</p>
            <p class="hint">完成定制后可以保存方案</p>
          </div>
          <div v-else class="scheme-list">
            <SchemeCard
              v-for="scheme in savedSchemes"
              :key="scheme.id"
              :scheme="scheme"
              @load="loadScheme"
              @delete="deleteScheme"
              @share="shareScheme"
            />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.customization-studio {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f6f3fb;
}

.studio-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  padding: 8px 16px;
  border: 1px solid #e8ecf4;
  border-radius: 8px;
  background: white;
  color: #505f76;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-btn:hover {
  border-color: rgba(168, 123, 255, 0.4);
  color: #7042c4;
}

.studio-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #131b2e;
  background: linear-gradient(135deg, #a87bff, #7042c4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.price-badge {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 8px 16px;
  background: rgba(168, 123, 255, 0.08);
  border-radius: 12px;
  border: 1px solid rgba(168, 123, 255, 0.2);
}

.price-label {
  font-size: 11px;
  color: #505f76;
}

.price-value {
  font-size: 20px;
  font-weight: 700;
  color: #a87bff;
}

.header-btn {
  padding: 8px 16px;
  border: 1px solid #e8ecf4;
  border-radius: 8px;
  background: white;
  color: #505f76;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.header-btn:hover {
  border-color: rgba(168, 123, 255, 0.4);
  color: #7042c4;
}

.header-btn.danger {
  color: #e74c3c;
  border-color: rgba(231, 76, 60, 0.3);
}

.header-btn.danger:hover {
  background: rgba(231, 76, 60, 0.06);
  border-color: #e74c3c;
}

.studio-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.studio-tabs {
  display: flex;
  gap: 4px;
  padding: 12px 24px;
  background: white;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
}

.tab-btn {
  padding: 10px 20px;
  border: 1px solid #e8ecf4;
  border-radius: 8px;
  background: white;
  color: #505f76;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  border-color: rgba(168, 123, 255, 0.4);
  color: #7042c4;
}

.tab-btn.active {
  background: #a87bff;
  border-color: #a87bff;
  color: white;
}

.studio-content {
  flex: 1;
  overflow: hidden;
}

.wizard-view {
  height: 100%;
  overflow-y: auto;
}

.editor-view {
  height: 100%;
}

.scheme-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: 360px;
  height: 100vh;
  background: white;
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.1);
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid rgba(204, 195, 213, 0.3);
}

.panel-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #131b2e;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: rgba(168, 123, 255, 0.08);
  color: #7042c4;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.empty-state .hint {
  font-size: 13px;
  margin-top: 8px;
}

.scheme-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.slide-in-enter-active,
.slide-in-leave-active {
  transition: transform 0.3s ease;
}

.slide-in-enter-from,
.slide-in-leave-to {
  transform: translateX(100%);
}

@media (max-width: 768px) {
  .studio-header {
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px;
  }

  .header-left,
  .header-right {
    width: 100%;
    justify-content: space-between;
  }

  .scheme-panel {
    width: 100%;
  }
}
</style>
