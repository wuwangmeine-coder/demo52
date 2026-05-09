# 商品评论系统 Spec

## Why
商品详情页已有评论区UI样式，但所有数据均为假数据，评论提交功能被禁用。需要开发完整的评论系统，实现评论发布、点赞、图片上传等真实功能，并实现数据持久化。

## What Changes
- 后端新增 `Review` 实体、`ReviewLike` 实体及对应的 Repository、Service、Controller
- 后端新增 `ReviewDto` 用于数据传输
- 后端新增数据库建表 SQL 脚本
- 后端 `WebSecurityConfig` 中放行评论相关公开接口
- 前端 `reviews` Vuex store 模块从 mock 数据改为调用真实 API
- 前端 `ProductDetail.vue` 评论区接入真实数据，启用评论提交、点赞、图片上传功能
- 前端 `api/index.js` 无需修改（已有完整的 HTTP 方法封装）

## Impact
- Affected specs: reviews store module, ProductDetail view
- Affected code:
  - 后端: 新增 entity/Review.java, entity/ReviewLike.java, repository/ReviewRepository.java, repository/ReviewLikeRepository.java, service/ReviewService.java, controller/ReviewController.java, dto/ReviewDto.java
  - 后端: 修改 WebSecurityConfig.java（放行评论接口）
  - 前端: 修改 src/store/modules/reviews.js（接入真实API）
  - 前端: 修改 src/views/ProductDetail.vue（评论功能完整化）

## ADDED Requirements

### Requirement: 评论数据持久化
系统 SHALL 在 MySQL 数据库中持久化存储评论数据，包括评论内容、评分、图片、点赞数等信息。

#### Scenario: 创建评论数据表
- **WHEN** 系统启动或执行建表脚本
- **THEN** 创建 `reviews` 表（id, product_id, user_id, rating, title, content, images, like_count, created_at, updated_at）和 `review_likes` 表（id, review_id, user_id, created_at），并建立适当索引

### Requirement: 发布评论
系统 SHALL 允许已登录用户对商品发布评论，包括评分（1-5）、标题、正文内容和可选的图片附件。

#### Scenario: 成功发布评论
- **WHEN** 已登录用户提交评论（包含评分、标题、内容，可选图片）
- **THEN** 系统保存评论到数据库，返回完整的评论数据（含用户昵称、头像、时间等），前端评论区实时显示新评论

#### Scenario: 未登录用户尝试评论
- **WHEN** 未登录用户尝试提交评论
- **THEN** 返回 401 未授权错误，前端提示用户先登录

#### Scenario: 评论内容校验
- **WHEN** 用户提交评论时评分为空或内容为空
- **THEN** 返回校验错误，前端提示必填项

### Requirement: 评论图片上传
系统 SHALL 允许用户在评论中上传图片（最多3张），图片通过已有的 `/api/upload` 接口上传，URL 存储在评论记录中。

#### Scenario: 上传评论图片
- **WHEN** 用户在评论表单中选择图片文件
- **THEN** 图片通过 `/api/upload` 上传，返回的 URL 被附加到评论数据中，评论列表中显示缩略图

#### Scenario: 图片数量超限
- **WHEN** 用户选择超过3张图片
- **THEN** 前端阻止上传并提示最多3张图片

### Requirement: 评论点赞
系统 SHALL 允许已登录用户对评论进行点赞/取消点赞，同一用户对同一评论只能点赞一次。

#### Scenario: 点赞评论
- **WHEN** 已登录用户点击评论的点赞按钮
- **THEN** 系统记录点赞关系，评论的 like_count +1，点赞按钮变为已点赞状态

#### Scenario: 取消点赞
- **WHEN** 已点赞用户再次点击点赞按钮
- **THEN** 系统删除点赞记录，评论的 like_count -1，点赞按钮恢复未点赞状态

#### Scenario: 获取点赞状态
- **WHEN** 已登录用户加载评论列表
- **THEN** 每条评论返回当前用户是否已点赞的状态

### Requirement: 获取商品评论列表
系统 SHALL 提供按商品ID查询评论列表的接口，支持分页，返回评论详情及当前用户的点赞状态。

#### Scenario: 查询商品评论
- **WHEN** 前端请求某商品的评论列表
- **THEN** 返回该商品的所有评论（按时间倒序），包含用户昵称、头像、评分、标题、内容、图片、点赞数、当前用户点赞状态

#### Scenario: 评论统计
- **WHEN** 前端请求商品评论
- **THEN** 同时返回评论总数、平均评分、各星级分布

## MODIFIED Requirements

### Requirement: 前端评论展示与交互
前端 ProductDetail.vue 评论区 SHALL 从后端真实 API 获取数据，替代当前的 mock 数据，并启用评论提交、图片上传、点赞等交互功能。

#### Scenario: 加载商品评论
- **WHEN** 用户进入商品详情页
- **THEN** 前端调用 `GET /api/reviews/product/{productId}` 获取真实评论数据并渲染

#### Scenario: 提交评论
- **WHEN** 用户填写评论表单并点击提交
- **THEN** 前端调用 `POST /api/reviews` 提交评论，成功后刷新评论列表

#### Scenario: 点赞评论
- **WHEN** 用户点击评论的点赞按钮
- **THEN** 前端调用 `POST /api/reviews/{reviewId}/like` 切换点赞状态，更新UI
