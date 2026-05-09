<template>
  <div class="product-detail-page">
    <ConsumerHeader />

    <main class="product-detail-main">
      <ProductDetailContent />
    </main>

    <ConsumerFooter />
  </div>
</template>

<script setup>
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'
import ProductDetailContent from './consumer/ProductDetail.vue'
</script>

<style scoped>
.product-detail-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #fcfbff 0%, #f7f5fb 100%);
}

.product-detail-main {
  flex: 1;
  padding-top: 64px;
}
</style>
