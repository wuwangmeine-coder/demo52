# Tasks

- [x] Task 1: 创建后端评论实体和数据库表
  - [x] SubTask 1.1: 创建 Review.java 实体类（id, product_id, user_id, rating, title, content, images, like_count, created_at, updated_at）
  - [x] SubTask 1.2: 创建 ReviewLike.java 实体类（id, review_id, user_id, created_at）
  - [x] SubTask 1.3: 创建建表 SQL 脚本 create-review-tables.sql

- [x] Task 2: 创建后端 Repository 层
  - [x] SubTask 2.1: 创建 ReviewRepository.java（按商品ID查询、分页、统计方法）
  - [x] SubTask 2.2: 创建 ReviewLikeRepository.java（按评论ID和用户ID查询）

- [x] Task 3: 创建后端 DTO 层
  - [x] SubTask 3.1: 创建 ReviewDto.java（评论数据传输对象，含用户信息、点赞状态）
  - [x] SubTask 3.2: 创建 ReviewCreateRequest.java（评论创建请求体）

- [x] Task 4: 创建后端 Service 层
  - [x] SubTask 4.1: 创建 ReviewService.java（发布评论、查询评论列表、点赞/取消点赞、评论统计）

- [x] Task 5: 创建后端 Controller 层和安全配置
  - [x] SubTask 5.1: 创建 ReviewController.java（GET /api/reviews/product/{productId}, POST /api/reviews, POST /api/reviews/{reviewId}/like）
  - [x] SubTask 5.2: 修改 WebSecurityConfig.java 放行评论公开接口（GET /api/reviews/**）

- [x] Task 6: 改造前端 Vuex store 模块
  - [x] SubTask 6.1: 重写 src/store/modules/reviews.js，移除 mock 数据，接入真实 API 调用（fetchProductReviews, submitReview, toggleLike）

- [x] Task 7: 改造前端 ProductDetail.vue 评论区
  - [x] SubTask 7.1: 启用评论提交功能，接入真实 API（替换 showReviewComposer 的禁用逻辑）
  - [x] SubTask 7.2: 添加评论图片上传功能（复用 /api/upload 接口，最多3张）
  - [x] SubTask 7.3: 添加评论点赞功能（点赞按钮 + 点赞数显示 + 状态切换）
  - [x] SubTask 7.4: 对接评论列表真实数据（移除 FALLBACK_REVIEWS，使用 store 数据）
  - [x] SubTask 7.5: 添加评论表单校验和未登录提示

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 4]
- [Task 6] depends on [Task 5]
- [Task 7] depends on [Task 6]
