<script setup>
defineProps({
  scheme: { type: Object, required: true }
})

const emit = defineEmits(['load', 'delete', 'share'])

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

const formatPrice = (price) => {
  return `¥${Number(price || 0).toFixed(2)}`
}

const statusLabels = {
  DRAFT: '草稿',
  SAVED: '已保存',
  SHARED: '已分享',
  ORDERED: '已下单'
}
</script>

<template>
  <div class="scheme-card">
    <div class="scheme-header">
      <h4 class="scheme-name">{{ scheme.name || '未命名方案' }}</h4>
      <span :class="['scheme-status', scheme.status?.toLowerCase()]">
        {{ statusLabels[scheme.status] || scheme.status }}
      </span>
    </div>

    <div class="scheme-body">
      <div class="scheme-meta">
        <span class="scheme-product">{{ scheme.productName || '定制花束' }}</span>
        <span class="scheme-price">{{ formatPrice(scheme.calculatedPrice) }}</span>
      </div>
      <div class="scheme-time">{{ formatDate(scheme.updatedAt || scheme.createdAt) }}</div>
    </div>

    <div class="scheme-actions">
      <button class="action-btn primary" @click="emit('load', scheme)">加载</button>
      <button class="action-btn" @click="emit('share', scheme)" v-if="scheme.status === 'SAVED'">分享</button>
      <button class="action-btn danger" @click="emit('delete', scheme)">删除</button>
    </div>
  </div>
</template>

<style scoped>
.scheme-card {
  border: 1px solid rgba(204, 195, 213, 0.5);
  border-radius: 16px;
  padding: 16px;
  background: white;
  transition: box-shadow 0.2s ease;
}

.scheme-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.scheme-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.scheme-name {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #131b2e;
}

.scheme-status {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  text-transform: uppercase;
}

.scheme-status.draft {
  background: #f0f0f0;
  color: #666;
}

.scheme-status.saved {
  background: rgba(168, 123, 255, 0.12);
  color: #7042c4;
}

.scheme-status.shared {
  background: rgba(39, 174, 96, 0.12);
  color: #27ae60;
}

.scheme-status.ordered {
  background: rgba(52, 152, 219, 0.12);
  color: #3498db;
}

.scheme-body {
  margin-bottom: 12px;
}

.scheme-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.scheme-product {
  font-size: 13px;
  color: #505f76;
}

.scheme-price {
  font-size: 16px;
  font-weight: 700;
  color: #a87bff;
}

.scheme-time {
  font-size: 12px;
  color: #999;
}

.scheme-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  padding: 8px;
  border: 1px solid #e8ecf4;
  border-radius: 8px;
  background: white;
  color: #505f76;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn:hover {
  border-color: rgba(168, 123, 255, 0.4);
  color: #7042c4;
}

.action-btn.primary {
  background: #a87bff;
  border-color: #a87bff;
  color: white;
}

.action-btn.primary:hover {
  background: #9665ff;
}

.action-btn.danger {
  color: #e74c3c;
  border-color: rgba(231, 76, 60, 0.3);
}

.action-btn.danger:hover {
  background: rgba(231, 76, 60, 0.06);
  border-color: #e74c3c;
}
</style>
