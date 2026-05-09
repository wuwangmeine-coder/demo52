<template>
  <div class="product-listing-page">
    <ConsumerHeader />

    <main class="product-listing-main">
      <ExploreProducts />
    </main>

    <ConsumerFooter />
  </div>
</template>

<script setup>
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'
import ExploreProducts from '@/views/shared/ExploreProducts.vue'
</script>

<style scoped>
.product-listing-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f4f2f7;
}

.product-listing-main {
  flex: 1;
  padding-top: 64px;
}
</style>
