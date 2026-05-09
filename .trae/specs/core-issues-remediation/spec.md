# 核心问题修复 (Core Issues Remediation) Spec

## Why
当前系统存在大量硬编码数据、缺失关键功能（如商品详情页3D查看器、商品列表搜索筛选、闪购下单接入）、并且部分操作仅为 `console.log` 空桩。为了让系统从一个“静态原型”转变为一个真实可用的电子商务平台，我们需要解决这些高优先级和中优先级的问题。

## What Changes
- 将 `UserCenter`、`MyAssets`、`HelpCenter` 等页面的静态数据替换为真实后端数据。
- 在商品详情页 (ProductDetail) 引入 3D 查看器组件。
- 在商品列表页实现搜索、排序和筛选功能。
- 将闪购页的 "Grab Now" 按钮接入真实的购物车/下单流程。
- 为物流追踪、确认收货、取消订单等按钮实现真实的前后端交互，替换当前的 `console.log`。
- 实现商品评价系统，使商品详情页的 Reviews 标签展示真实数据并支持评价。
- 添加实时功能支持（如使用轮询或 WebSocket 更新库存、价格和通知）。
- 添加心愿单/收藏功能并关联到 `UserCenter`。
- 为通知中心和用户设置实现数据持久化。

## Impact
- Affected specs: 电子商务前端核心链路
- Affected code: `src/views/consumer/UserCenter.vue`, `src/views/consumer/ProductDetail.vue`, `src/views/consumer/ExploreProducts.vue`, `src/views/consumer/MyOrders.vue` 以及相关 Store/API 层。

## ADDED Requirements
### Requirement: 3D 商品查看器
商品详情页 SHALL 提供 3D 查看器，以支持带有 3D 模型的商品展示。
#### Scenario: Success case
- **WHEN** 用户访问带有 `modelUrl` 的商品详情页
- **THEN** 页面上将渲染交互式的 3D 模型查看器。

### Requirement: 心愿单功能
系统 SHALL 提供收藏/心愿单功能。
#### Scenario: Success case
- **WHEN** 用户点击商品上的收藏按钮
- **THEN** 商品将被加入心愿单，并在用户中心的“My Favorites”中展示。

## MODIFIED Requirements
### Requirement: 动态数据驱动页面
系统 SHALL 从后端 API 获取 `UserCenter`、`MyAssets` 等页面的数据。

### Requirement: 真实订单操作
订单页面的所有动作按钮 SHALL 触发实际的后端 API 请求。
