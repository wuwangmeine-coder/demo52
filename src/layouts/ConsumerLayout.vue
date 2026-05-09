<template>
  <div class="consumer-layout">
    <ConsumerSidebar />
    <ConsumerTopBar />
    <main class="main-content" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import ConsumerSidebar from '@/components/layout/ConsumerSidebar.vue'
import ConsumerTopBar from '@/components/layout/ConsumerTopBar.vue'

const store = useStore()
const isSidebarCollapsed = computed(() => store.getters['ui/isConsumerSidebarCollapsed'])
</script>

<style scoped>
.consumer-layout {
  min-height: 100vh;
  background: transparent;
}

.main-content {
  margin-left: 260px;
  margin-top: 64px;
  min-height: calc(100vh - 64px);
  transition: margin-left 0.3s ease, width 0.3s ease;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  width: calc(100% - 260px);
  box-sizing: border-box;
  background: #F5F7FA;
}

.main-content.sidebar-collapsed {
  margin-left: 72px;
  width: calc(100% - 72px);
}

.content-wrapper {
  width: 100%;
  max-width: 1400px;
  padding: 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.content-wrapper > * {
  width: 100%;
}

@media (max-width: 1024px) {
  .main-content {
    margin-left: 72px;
    width: calc(100% - 72px);
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 72px;
    width: calc(100% - 72px);
  }

  .content-wrapper {
    padding: 16px;
  }
}
</style>
