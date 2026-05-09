# Tasks

## Phase 1: Mock 数据服务（必须先完成）

- [x] Task 1: 创建 products.js Mock 数据服务
  - [x] SubTask 1.1: 定义商品数据结构（参考 Convension4.md）
  - [x] SubTask 1.2: 实现 fetchAll, fetchById, create, update, delete, updateStock 方法
  - [x] SubTask 1.3: 添加示例商品数据（至少 5 条）
- [x] Task 2: 创建 orders.js Mock 数据服务
  - [x] SubTask 2.1: 定义订单数据结构（参考 Convension4.md）
  - [x] SubTask 2.2: 实现 fetchAll, fetchById, updateStatus, addNote 方法
  - [x] SubTask 2.3: 添加示例订单数据（至少 5 条，包含不同状态）
- [x] Task 3: 创建 customers.js Mock 数据服务
  - [x] SubTask 3.1: 定义客户数据结构
  - [x] SubTask 3.2: 实现 fetchAll, fetchById, create, update, delete 方法
  - [x] SubTask 3.3: 添加示例客户数据（至少 10 条）
- [x] Task 4: 创建 inventory.js Mock 数据服务
  - [x] SubTask 4.1: 定义库存数据结构
  - [x] SubTask 4.2: 实现 fetchAll, updateStock, getLowStockAlerts 方法
  - [x] SubTask 4.3: 关联商品数据实现库存管理
- [x] Task 5: 创建 mock/index.js 统一导出
  - [x] SubTask 5.1: 导出所有 Mock 服务模块

## Phase 2: Vuex Store 模块

- [x] Task 6: 完善 product store 模块
  - [x] SubTask 6.1: 添加 fetchProducts, fetchProduct, createProduct, updateProduct, deleteProduct actions
  - [x] SubTask 6.2: 添加 filteredProducts, productById, lowStockProducts getters
- [x] Task 7: 完善 order store 模块
  - [x] SubTask 7.1: 添加 fetchOrders, fetchOrder, updateOrderStatus, addOrderNote actions
  - [x] SubTask 7.2: 添加 ordersByStatus, orderById getters
- [x] Task 8: 创建 customer store 模块
  - [x] SubTask 8.1: 创建 src/store/modules/customer.js
  - [x] SubTask 8.2: 添加 fetchCustomers, fetchCustomer, createCustomer, updateCustomer actions
  - [x] SubTask 8.3: 添加 customersByGroup, customerById getters
- [x] Task 9: 创建 inventory store 模块
  - [x] SubTask 9.1: 创建 src/store/modules/inventory.js
  - [x] SubTask 9.2: 添加 fetchInventory, updateStock, getLowStockAlerts actions
  - [x] SubTask 9.3: 添加 lowStockProducts getter
- [x] Task 10: 注册 store 模块到 Vuex
  - [x] SubTask 10.1: 在 src/store/index.js 中注册所有新模块

## Phase 3: P0 核心业务页面

- [x] Task 11: 实现 ProductForm.vue 商品添加/编辑页面
  - [x] SubTask 11.1: 创建页面组件结构
  - [x] SubTask 11.2: 实现商品信息区块（名称、描述、分类、标签、SKU）
  - [x] SubTask 11.3: 实现价格区块（原售价、特价）
  - [x] SubTask 11.4: 实现库存区块（库存数量、低库存阈值）
  - [x] SubTask 11.5: 实现媒体区块（图片上传区域）
  - [x] SubTask 11.6: 实现物流区块（重量、尺寸）
  - [x] SubTask 11.7: 实现状态区块（商品状态、可见性）
  - [x] SubTask 11.8: 实现新增/编辑逻辑切换
  - [x] SubTask 11.9: 实现保存和删除功能
- [x] Task 12: 实现 OrderDetail.vue 订单详情页面
  - [x] SubTask 12.1: 创建页面布局结构（两列网格）
  - [x] SubTask 12.2: 实现订单摘要卡片（订单号、状态、日期、金额）
  - [x] SubTask 12.3: 实现状态标签颜色显示
  - [x] SubTask 12.4: 实现客户信息卡片（姓名、邮箱、电话、地址）
  - [x] SubTask 12.5: 实现订单商品表格
  - [x] SubTask 12.6: 实现订单历史时间轴
  - [x] SubTask 12.7: 实现操作按钮（更新状态、添加备注）
  - [x] SubTask 12.8: 加载和显示订单详情数据

## Phase 4: P1 重要功能页面

- [x] Task 13: 实现 Inventory.vue 库存管理页面
  - [x] SubTask 13.1: 创建页面结构和顶部操作区
  - [x] SubTask 13.2: 实现搜索和筛选功能
  - [x] SubTask 13.3: 实现库存表格（图片、名称、SKU、库存、阈值、状态）
  - [x] SubTask 13.4: 实现库存状态颜色标识
  - [x] SubTask 13.5: 实现快速编辑库存功能
  - [x] SubTask 13.6: 实现操作按钮（编辑、查看、删除）
- [x] Task 14: 实现 Customers.vue 客户管理页面
  - [x] SubTask 14.1: 创建页面结构和顶部操作区
  - [x] SubTask 14.2: 实现搜索和筛选功能
  - [x] SubTask 14.3: 实现客户表格（头像、姓名、邮箱、电话、订单数、消费总额）
  - [x] SubTask 14.4: 实现客户详情弹窗
  - [x] SubTask 14.5: 实现操作按钮（查看详情、编辑）

## Phase 5: 路由配置

- [ ] Task 15: 配置路由
  - [ ] SubTask 15.1: 添加 ProductForm 路由（/merchant/products/new, /merchant/products/edit/:id）
  - [ ] SubTask 15.2: 添加 OrderDetail 路由（/merchant/orders/:id）
  - [ ] SubTask 15.3: 添加 Inventory 路由（/merchant/inventory）
  - [ ] SubTask 15.4: 添加 Customers 路由（/merchant/customers）

# Task Dependencies

- \[Task 1-5] 必须在 Phase 2 之前完成（Mock 数据服务是 Store 的依赖）
- \[Task 6-10] 必须在 Phase 3 之前完成（Store 是页面的依赖）
- \[Task 11-12] 可以并行开发（P0 级别）
- \[Task 13-14] 可以并行开发（P1 级别）
- \[Task 15] 必须在所有页面完成后配置

