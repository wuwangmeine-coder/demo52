<template>
  <div class="merchant-notifications-page">
    <MerchantNotifications :merchant-id="merchantId" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import MerchantNotifications from '@/components/merchant/MerchantNotifications.vue'

const store = useStore()
const merchantId = computed(() => store.state.auth.user?.id)
</script>

<style scoped>
.merchant-notifications-page {
  padding: 0;
}
</style>
