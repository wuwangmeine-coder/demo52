# Checklist

## Mock 数据服务
- [x] analytics.js Mock 数据服务已创建并包含销售数据、图表数据
- [x] marketing.js Mock 数据服务已创建并包含营销活动数据
- [x] coupons.js Mock 数据服务已创建并包含优惠券数据
- [x] shipping.js Mock 数据服务已创建并包含物流配置数据
- [x] payments.js Mock 数据服务已创建并包含支付配置数据
- [x] finance.js Mock 数据服务已创建并包含财务数据
- [x] store.js Mock 数据服务已创建并包含店铺资料数据
- [x] index.js 已更新并统一导出所有 Mock 服务

## Vuex Store 模块
- [x] analytics.js store 模块已创建并包含 state、getters、mutations、actions
- [x] marketing.js store 模块已创建并包含 state、getters、mutations、actions
- [x] coupons.js store 模块已创建并包含 state、getters、mutations、actions
- [x] shipping.js store 模块已创建并包含 state、getters、mutations、actions
- [x] payments.js store 模块已创建并包含 state、getters、mutations、actions
- [x] finance.js store 模块已创建并包含 state、getters、mutations、actions
- [x] store.js store 模块已创建并包含 state、getters、mutations、actions
- [x] customerGroups.js store 模块已创建并包含 state、getters、mutations、actions
- [x] afterSales.js store 模块已创建并包含 state、getters、mutations、actions
- [x] store/index.js 已更新并注册所有新模块

## 页面开发
- [x] Analytics.vue 实现数据看板（销售概览、趋势图、分类性能、热门产品）
- [x] Marketing.vue 实现营销活动管理（列表、筛选、创建/编辑）
- [x] Coupons.vue 实现优惠券管理（列表、创建/编辑、筛选）
- [x] ShippingSettings.vue 实现物流设置（区域列表、运费配置）
- [x] PaymentSettings.vue 实现支付设置（支付方式列表、配置）
- [x] Finance.vue 实现财务管理（收入概览、交易历史）
- [x] StoreProfile.vue 实现店铺资料管理（信息表单、保存功能）
- [x] CustomerGroups.vue 实现客户分组管理（分组列表、创建/编辑）
- [x] AfterSales.vue 实现售后管理（请求列表、审批/拒绝）
- [x] InventoryAlerts.vue 实现库存预警（低库存列表、快速补货）

## 代码质量
- [x] 所有页面使用 Vue 3 Composition API (<script setup>)
- [x] 所有页面使用 Vuex 进行状态管理
- [x] 所有页面样式与 MerchantDashboard.vue 保持一致
- [x] 所有页面使用 scoped CSS
- [x] 所有页面实现响应式设计（支持 768px, 992px, 1200px, 1400px 断点）
- [x] 所有页面使用 Mock 数据服务
- [x] 所有表单实现基本验证
- [x] 所有操作包含加载状态和错误处理
