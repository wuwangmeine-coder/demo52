# 商家端管理页面开发规范

## Why
项目需要完成商家端管理面板的核心页面开发，以支持商家进行商品管理、订单处理、库存管理等核心业务功能。根据项目进度，商家端 15 个页面中仅完成 4 个（26.7%），需要优先开发 P0 和 P1 级别的高优先级页面。

## What Changes
- **P0 核心业务页面**：
  - ProductForm.vue - 商品添加/编辑页面（复用）
  - OrderDetail.vue - 订单详情页面
- **P1 重要功能页面**：
  - Inventory.vue - 库存管理页面
  - Customers.vue - 客户管理页面
- **数据层建设**：
  - 完善 Mock 数据服务（products.js, orders.js, customers.js, inventory.js）
  - 完善 Vuex Store 模块（product, order, customer, inventory）

## Impact
- Affected specs: ecommerce-mall-frontend（扩展和深化）
- Affected code: 
  - src/views/merchant/ 目录下的页面组件
  - src/mock/ 目录下的 Mock 数据服务
  - src/store/modules/ 目录下的状态管理模块
  - src/router/index.js 路由配置

## 设计系统

### 颜色主题
- **主色调**：`#A87BFF`（紫色）- 按钮、高亮、激活状态
- **成功色**：`#27ae60`（绿色）
- **警告色**：`#f39c12`（橙色）
- **错误色**：`#e74c3c`（红色）
- **背景色**：`#FFFFFF`（白色）/ `#F5F7FA`（浅灰）
- **文字色**：`#333333`（主）/ `#666666`（次）/ `#999999`（辅助）

### 组件样式
- **圆角**：`8px`（卡片、按钮、输入框）
- **阴影**：`0 1px 3px rgba(0, 0, 0, 0.04)`
- **间距**：8px 倍数（8px, 16px, 24px, 32px）
- **字体**：系统默认 sans-serif

### 技术栈
- Vue 3.5.25 + Composition API（`<script setup>`）
- Vuex 4.0.2 状态管理
- Vue Router 4.6.4 路由
- Naive UI 2.43.2（仅复杂交互组件）
- Tailwind CSS 3.4.0 辅助布局

## 组件使用规范（重要）

### A. 基础组件优先使用项目现有组件
- BaseButton, BaseCard, BaseInput
- ProductCard, ConsumerHeader, ConsumerFooter

### B. 复杂交互组件可使用 Naive UI
- `<n-modal>` - 模态框
- `<n-dropdown>` - 下拉菜单
- `<n-date-picker>` - 日期选择
- `<n-message>` - 消息提示
- `<n-dialog>` - 确认对话框

### C. 表单和表格使用原生 HTML + 自定义样式
- 使用 `<input>` + CSS 而非 `<n-input>`
- 使用 `<button>` + CSS 而非 `<n-button>`
- 使用 `<table>` + CSS 而非 `<n-table>`

### D. 样式编写规范
- 优先使用 scoped CSS
- 可选使用 Tailwind CSS 辅助布局
- 遵循现有设计系统变量

## ADDED Requirements

### Requirement: P0 - ProductForm 商品添加/编辑页面

#### Scenario: 新增商品
- **WHEN** 商家访问 `/merchant/products/new` 页面
- **THEN** 显示空白商品表单，包含所有必填和选填字段
- **AND** SKU 字段自动生成（格式：AUTO-时间戳）
- **AND** 表单分为：商品信息、价格、库存、媒体、物流、状态等区块
- **WHEN** 商家填写必填字段并点击"保存"
- **THEN** 调用 Mock 服务创建商品
- **AND** 成功后跳转到商品列表页面
- **AND** 显示成功消息提示

#### Scenario: 编辑商品
- **WHEN** 商家访问 `/merchant/products/edit/:id` 页面
- **THEN** 根据商品 ID 加载商品数据并填充表单
- **AND** 页面标题显示"编辑商品"
- **AND** 显示"删除商品"按钮
- **WHEN** 商家修改数据并点击"保存"
- **THEN** 调用 Mock 服务更新商品
- **AND** 成功后跳转到商品列表页面

#### Scenario: 删除商品
- **WHEN** 商家在编辑页面点击"删除商品"
- **THEN** 显示确认对话框
- **WHEN** 商家确认删除
- **THEN** 调用 Mock 服务删除商品
- **AND** 成功后跳转到商品列表页面

### Requirement: P0 - OrderDetail 订单详情页面

#### Scenario: 查看订单详情
- **WHEN** 商家访问 `/merchant/orders/:id` 页面
- **THEN** 加载并显示订单完整信息
- **AND** 显示订单摘要（订单号、状态、日期、总金额、支付状态）
- **AND** 显示客户信息（姓名、邮箱、地址、电话）
- **AND** 显示订单商品表格（图片、名称、SKU、数量、单价、总价）
- **AND** 显示订单历史时间轴
- **AND** 左侧显示操作按钮，右侧显示客户信息

#### Scenario: 更新订单状态
- **WHEN** 商家点击"更新状态"按钮
- **THEN** 显示状态选择下拉菜单
- **WHEN** 商家选择新状态并确认
- **THEN** 调用 Mock 服务更新订单状态
- **AND** 添加时间轴记录
- **AND** 刷新页面显示最新状态

#### Scenario: 添加订单备注
- **WHEN** 商家添加订单备注
- **THEN** 提供备注输入框
- **WHEN** 商家提交备注
- **THEN** 调用 Mock 服务添加备注
- **AND** 显示在订单备注区域

### Requirement: P1 - Inventory 库存管理页面

#### Scenario: 查看库存列表
- **WHEN** 商家访问 `/merchant/inventory` 页面
- **THEN** 显示库存管理页面标题
- **AND** 显示商品库存表格（图片、名称、SKU、当前库存、阈值、状态、最后更新、操作）
- **AND** 显示顶部操作区（搜索框、筛选下拉、"新增商品"按钮）

#### Scenario: 搜索和筛选库存
- **WHEN** 商家在搜索框输入关键词
- **THEN** 实时筛选商品（按名称或 SKU）
- **WHEN** 商家选择分类筛选
- **THEN** 按分类过滤商品
- **WHEN** 商家选择库存状态筛选
- **THEN** 按库存状态过滤（有库存/低库存/缺货）

#### Scenario: 快速编辑库存
- **WHEN** 商家在表格中修改库存数量输入框
- **THEN** 自动保存或提供保存按钮
- **AND** 调用 Mock 服务更新库存
- **AND** 更新库存状态标签颜色

#### Scenario: 库存状态标识
- **WHEN** 商品库存为 0
- **THEN** 显示"缺货"状态（红色标签）
- **WHEN** 商品库存 <= 阈值
- **THEN** 显示"低库存"状态（橙色标签）
- **WHEN** 商品库存 > 阈值
- **THEN** 显示"有库存"状态（绿色标签）

### Requirement: P1 - Customers 客户管理页面

#### Scenario: 查看客户列表
- **WHEN** 商家访问 `/merchant/customers` 页面
- **THEN** 显示客户管理页面标题
- **AND** 显示客户表格（头像、姓名、邮箱、电话、订单数、消费总额、注册时间、操作）
- **AND** 显示顶部操作区（搜索框、筛选下拉）

#### Scenario: 搜索和筛选客户
- **WHEN** 商家在搜索框输入关键词
- **THEN** 实时筛选客户（按姓名或邮箱）
- **WHEN** 商家选择客户分组筛选
- **THEN** 按分组过滤客户

#### Scenario: 查看客户详情
- **WHEN** 商家点击客户详情按钮
- **THEN** 显示客户详细信息
- **AND** 显示订单历史记录
- **AND** 显示客户地址列表

### Requirement: Mock 数据服务

#### Scenario: 商品数据服务
- **WHEN** 页面调用商品相关 API
- **THEN** 使用 `src/mock/products.js` 提供模拟数据
- **AND** 支持：fetchAll, fetchById, create, update, delete, updateStock
- **AND** 模拟 200-400ms 网络延迟

#### Scenario: 订单数据服务
- **WHEN** 页面调用订单相关 API
- **THEN** 使用 `src/mock/orders.js` 提供模拟数据
- **AND** 支持：fetchAll, fetchById, updateStatus, addNote
- **AND** 模拟 200-300ms 网络延迟

#### Scenario: 客户数据服务
- **WHEN** 页面调用客户相关 API
- **THEN** 使用 `src/mock/customers.js` 提供模拟数据
- **AND** 支持：fetchAll, fetchById, create, update, delete
- **AND** 模拟 200-300ms 网络延迟

#### Scenario: 库存数据服务
- **WHEN** 页面调用库存相关 API
- **THEN** 使用 `src/mock/inventory.js` 提供模拟数据
- **AND** 支持：fetchAll, updateStock, getLowStockAlerts
- **AND** 模拟 200-300ms 网络延迟

### Requirement: Vuex Store 模块

#### Scenario: 商品状态管理
- **WHEN** 页面需要商品数据
- **THEN** 从 `store/modules/product.js` 获取
- **AND** 提供 actions: fetchProducts, fetchProduct, createProduct, updateProduct, deleteProduct
- **AND** 提供 getters: filteredProducts, productById, lowStockProducts

#### Scenario: 订单状态管理
- **WHEN** 页面需要订单数据
- **THEN** 从 `store/modules/order.js` 获取
- **AND** 提供 actions: fetchOrders, fetchOrder, updateOrderStatus, addOrderNote
- **AND** 提供 getters: ordersByStatus, orderById

#### Scenario: 客户状态管理
- **WHEN** 页面需要客户数据
- **THEN** 从 `store/modules/customer.js` 获取
- **AND** 提供 actions: fetchCustomers, fetchCustomer, createCustomer, updateCustomer
- **AND** 提供 getters: customersByGroup, customerById

## MODIFIED Requirements

### Requirement: 响应式设计
所有页面必须支持以下响应式断点：
- `@media (max-width: 1400px)` - 超大屏幕适配
- `@media (max-width: 1200px)` - 桌面端适配
- `@media (max-width: 992px)` - 小桌面/平板横屏
- `@media (max-width: 768px)` - 平板竖屏
- `@media (max-width: 480px)` - 手机端

## REMOVED Requirements
无

## 开发优先级

### P0 - 核心业务（最高优先级）
1. ProductForm.vue - 商品添加/编辑（复用）
2. OrderDetail.vue - 订单详情

### P1 - 重要功能
3. Inventory.vue - 库存管理
4. Customers.vue - 客户管理

### P2 - 增强功能（后续开发）
5. Analytics.vue - 数据分析
6. Marketing.vue - 营销活动
7. Coupons.vue - 优惠券管理
8. ShippingSettings.vue - 物流设置
9. PaymentSettings.vue - 支付设置
10. Finance.vue - 财务管理
11. StoreProfile.vue - 店铺资料
12. CustomerGroups.vue - 客户分组
13. AfterSales.vue - 售后管理
14. InventoryAlerts.vue - 库存预警

## 参考文件
- `src/views/merchant/MerchantDashboard.vue` - 样式和布局参考
- `src/views/merchant/MerchantProducts.vue` - 表格实现参考
- `src/mock/auth.js` - Mock 数据结构参考
- `src/store/modules/auth.js` - Store 模块参考
- `Convension4.md` - 详细实现指南
