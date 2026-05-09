# Tasks

- [x] Task 1: 替换硬编码数据
  - [x] SubTask 1.1: 审查 `UserCenter.vue`, `MyAssets.vue`, `HelpCenter.vue`，提取静态数据。
  - [x] SubTask 1.2: 对接或创建对应的 Vuex store actions 来获取真实数据。
  - [x] SubTask 1.3: 更新组件以使用动态计算属性。
- [x] Task 2: 详情页 3D 查看器
  - [x] SubTask 2.1: 在 `ProductDetail.vue` 引入 `ProductModelViewer.vue` 或相应的 3D 渲染组件。
  - [x] SubTask 2.2: 基于商品的 `modelUrl` 有条件地展示 3D 视图。
- [x] Task 3: 商品列表搜索与筛选
  - [x] SubTask 3.1: 在商品列表页增加搜索框、排序下拉框和筛选侧边栏。
  - [x] SubTask 3.2: 结合 Vuex 中的 `fetchProducts` 传递对应的 filter 参数。
- [x] Task 4: 闪购按钮接入购物车
  - [x] SubTask 4.1: 修改闪购页的 "Grab Now" 按钮事件。
  - [x] SubTask 4.2: 调用 `cart/addToCart` 并引导至 checkout 流程。
- [x] Task 5: 订单动作真实对接
  - [x] SubTask 5.1: 为物流追踪、确认收货、取消订单创建 API 接口及 Store actions。
  - [x] SubTask 5.2: 替换 `MyOrders.vue` 和 `MerchantOrders.vue` 中的 `console.log` 为实际的 action 派发。
- [x] Task 6: 商品评价系统
  - [x] SubTask 6.1: 创建 Reviews 的前后端交互逻辑。
  - [x] SubTask 6.2: 在 `ProductDetail.vue` 中渲染真实的评价列表并提供评价表单。
- [x] Task 7: 实时功能基础
  - [x] SubTask 7.1: 建立 WebSocket 连接或定期轮询机制以更新库存和通知。
- [x] Task 8: 心愿单/收藏
  - [x] SubTask 8.1: 新建 `favorites` store 模块。
  - [x] SubTask 8.2: 完善 `UserCenter` 中 Favorites 的路由与展示。
- [x] Task 9: 通知与设置持久化
  - [x] SubTask 9.1: 将用户设置与通知的保存操作对接到后端 API。

# Task Dependencies
- [Task 5] depends on [Task 1]
- [Task 6] depends on [Task 2]
