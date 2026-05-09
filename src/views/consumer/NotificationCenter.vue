<template>
  <div class="notification-center-page">
    <ConsumerMessages />
  </div>
</template>

<script setup>
import ConsumerMessages from '@/components/consumer/ConsumerMessages.vue'
</script>

<style scoped>
.notification-center-page {
  display: flex;
  flex-direction: column;
}
</style>
