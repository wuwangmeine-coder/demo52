<template>
  <div class="merchant-layout">
    <MerchantSidebar />
    <MerchantHeader />
    <main class="main-content" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
      <div class="content-wrapper">
        <ErrorBoundary>
          <router-view />
        </ErrorBoundary>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import MerchantSidebar from '@/components/layout/MerchantSidebar.vue'
import MerchantHeader from '@/components/layout/MerchantHeader.vue'
import ErrorBoundary from '@/components/ErrorBoundary.vue'

const store = useStore()
const isSidebarCollapsed = computed(() => store.getters['ui/isMerchantSidebarCollapsed'])
</script>

<style scoped>
.merchant-layout {
  min-height: 100vh;
  background: #F5F7FA;
}

.main-content {
  margin-left: 260px;
  margin-top: 64px;
  padding: 24px;
  min-height: calc(100vh - 64px);
  transition: margin-left 0.3s ease, width 0.3s ease;
  background: #F5F7FA;
}

.main-content.sidebar-collapsed {
  margin-left: 72px;
}

.content-wrapper {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

@media (max-width: 1024px) {
  .main-content {
    margin-left: 72px;
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 72px;
  }
}
</style>
