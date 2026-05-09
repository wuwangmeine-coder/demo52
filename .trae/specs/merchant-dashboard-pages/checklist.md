# Checklist

## Phase 1: Mock 数据服务
- [ ] products.js 包含完整的商品数据结构（id, name, description, price, salePrice, category, stock 等）
- [ ] products.js 实现 fetchAll, fetchById, create, update, delete, updateStock 方法
- [ ] products.js 包含至少 5 条示例商品数据
- [ ] orders.js 包含完整的订单数据结构（id, status, customer, items, pricing, timeline 等）
- [ ] orders.js 实现 fetchAll, fetchById, updateStatus, addNote 方法
- [ ] orders.js 包含至少 5 条示例订单数据（不同状态）
- [ ] customers.js 包含完整的客户数据结构
- [ ] customers.js 实现 fetchAll, fetchById, create, update, delete 方法
- [ ] customers.js 包含至少 10 条示例客户数据
- [ ] inventory.js 实现库存管理功能
- [ ] inventory.js 实现 getLowStockAlerts 方法
- [ ] index.js 统一导出所有 Mock 服务

## Phase 2: Vuex Store 模块
- [ ] product store 模块实现所有 actions（fetchProducts, fetchProduct, createProduct, updateProduct, deleteProduct）
- [ ] product store 模块实现所有 getters（filteredProducts, productById, lowStockProducts）
- [ ] order store 模块实现所有 actions（fetchOrders, fetchOrder, updateOrderStatus, addOrderNote）
- [ ] order store 模块实现所有 getters（ordersByStatus, orderById）
- [ ] customer store 模块创建完成并实现所有 actions 和 getters
- [ ] inventory store 模块创建完成并实现所有 actions 和 getters
- [ ] 所有 store 模块注册到 Vuex

## Phase 3: P0 核心业务页面
- [ ] ProductForm.vue 页面布局符合设计规范（分区块表单）
- [ ] ProductForm.vue 实现商品信息区块（名称、描述、分类、标签、SKU）
- [ ] ProductForm.vue 实现价格区块（原售价、特价）
- [ ] ProductForm.vue 实现库存区块（库存数量、低库存阈值）
- [ ] ProductForm.vue 实现媒体区块（图片上传区域）
- [ ] ProductForm.vue 实现物流区块（重量、尺寸）
- [ ] ProductForm.vue 实现状态区块（商品状态、可见性）
- [ ] ProductForm.vue 支持新增和编辑模式切换
- [ ] ProductForm.vue SKU 字段自动生成（格式：AUTO-时间戳）
- [ ] ProductForm.vue 实现保存功能（调用 store dispatch）
- [ ] ProductForm.vue 实现删除功能（带确认对话框）
- [ ] ProductForm.vue 保存成功后跳转到商品列表
- [ ] OrderDetail.vue 页面布局为两列网格
- [ ] OrderDetail.vue 显示订单摘要（订单号、状态、日期、总金额、支付状态）
- [ ] OrderDetail.vue 实现状态标签颜色显示（pending-橙色，processing-蓝色，shipped-紫色，delivered-绿色）
- [ ] OrderDetail.vue 显示客户信息卡片（姓名、邮箱、电话、地址）
- [ ] OrderDetail.vue 显示订单商品表格（图片、名称、SKU、数量、单价、总价）
- [ ] OrderDetail.vue 显示订单历史时间轴
- [ ] OrderDetail.vue 实现操作按钮（更新状态、添加备注、退款）
- [ ] OrderDetail.vue 加载和显示订单详情数据

## Phase 4: P1 重要功能页面
- [x] Inventory.vue 页面包含顶部操作区（搜索框、筛选下拉、"新增商品"按钮）
- [x] Inventory.vue 实现搜索功能（按名称或 SKU 实时筛选）
- [x] Inventory.vue 实现筛选功能（分类、库存状态）
- [x] Inventory.vue 显示库存表格（图片、名称、SKU、当前库存、阈值、状态、最后更新、操作）
- [x] Inventory.vue 实现库存状态颜色标识（有库存 - 绿色，低库存 - 橙色，缺货 - 红色）
- [x] Inventory.vue 实现快速编辑库存功能
- [x] Inventory.vue 实现操作按钮（编辑、查看、删除）
- [x] Customers.vue 页面包含顶部操作区（搜索框、筛选下拉）
- [x] Customers.vue 实现搜索功能（按姓名或邮箱实时筛选）
- [x] Customers.vue 实现筛选功能（客户分组）
- [x] Customers.vue 显示客户表格（头像、姓名、邮箱、电话、订单数、消费总额、注册时间、操作）
- [x] Customers.vue 实现客户详情弹窗
- [x] Customers.vue 实现操作按钮（查看详情、编辑）

## Phase 5: 路由配置
- [ ] ProductForm 路由配置正确（/merchant/products/new, /merchant/products/edit/:id）
- [ ] OrderDetail 路由配置正确（/merchant/orders/:id）
- [ ] Inventory 路由配置正确（/merchant/inventory）
- [ ] Customers 路由配置正确（/merchant/customers）
- [ ] 所有路由都能在 MerchantLayout 中正常访问

## 通用要求
- [ ] 所有组件使用 Vue 3 Composition API（`<script setup>`）
- [ ] 所有交互元素圆角为 8px
- [ ] 主色调 #A87BFF 使用一致
- [ ] 所有表单有客户端验证和错误提示
- [ ] 所有页面响应式（支持 768px, 992px, 1200px, 1400px 断点）
- [ ] 实现空状态和加载状态
- [ ] 原生 HTML 表单元素 + 自定义 CSS（非 Naive UI 组件）
- [ ] 复杂交互使用 Naive UI 组件（Modal, Message, Dialog）
- [ ] 代码注释使用英文
