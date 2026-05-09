# 用户认证系统规范

## Why
当前项目是一个前端落地页，缺乏实质性的用户功能。为了支持消费者浏览商品下单和商家开设店铺管理商品等核心业务，需要建立一个安全可靠的用户注册/登录系统，区分消费者和商家两种角色，实现账号分离和权限控制。

## What Changes
- 创建用户注册/登录页面，支持消费者和商家两种角色选择
- 实现基于 JWT 的用户认证系统（前端部分）
- 创建用户状态管理（Vuex store）
- 创建路由守卫和权限控制
- 创建用户个人中心页面（消费者和商家不同视图）
- 创建商家店铺管理页面
- 延续现有 UI 风格（浅色背景、网格线、紫色强调色、现代简约风格）

## Impact
- Affected specs: 用户系统、路由系统、状态管理
- Affected code: 
  - 新增: `src/views/Login.vue`, `src/views/Register.vue`, `src/views/Profile.vue`, `src/views/MerchantCenter.vue`
  - 新增: `src/store/modules/auth.js`, `src/utils/auth.js`, `src/router/guards.js`
  - 修改: `src/router/index.js`, `src/store/index.js`, `src/App.vue`
  - 新增组件: `src/components/auth/LoginForm.vue`, `src/components/auth/RegisterForm.vue`

## ADDED Requirements

### Requirement: 用户注册功能
系统应提供用户注册功能，允许用户选择消费者或商家角色进行注册。

#### Scenario: 消费者注册成功
- **WHEN** 用户填写邮箱、密码、昵称并选择"消费者"角色
- **THEN** 系统创建消费者账号，自动登录并跳转到首页

#### Scenario: 商家注册成功
- **WHEN** 用户填写邮箱、密码、昵称并选择"商家"角色
- **THEN** 系统创建商家账号，自动登录并跳转到商家中心页面

#### Scenario: 注册信息验证失败
- **WHEN** 用户提交的注册信息不符合要求（邮箱格式错误、密码过短等）
- **THEN** 系统显示相应的错误提示信息

### Requirement: 用户登录功能
系统应提供用户登录功能，根据用户角色跳转到相应页面。

#### Scenario: 消费者登录成功
- **WHEN** 消费者使用邮箱和密码登录
- **THEN** 系统验证成功后跳转到首页，导航栏显示"我的订单"、"个人中心"

#### Scenario: 商家登录成功
- **WHEN** 商家使用邮箱和密码登录
- **THEN** 系统验证成功后跳转到商家中心，导航栏显示"卖家中心"、"我的订单"、"个人中心"

#### Scenario: 登录失败
- **WHEN** 用户输入错误的邮箱或密码
- **THEN** 系统显示"邮箱或密码错误"提示

### Requirement: 用户状态管理
系统应使用 Vuex 管理用户登录状态和个人信息。

#### Scenario: 用户登录状态持久化
- **WHEN** 用户关闭浏览器后重新打开网站
- **THEN** 系统从 localStorage 读取 token，自动恢复登录状态

#### Scenario: 用户登出
- **WHEN** 用户点击"退出登录"
- **THEN** 系统清除 token 和用户信息，跳转到首页

### Requirement: 路由权限控制
系统应根据用户登录状态和角色控制页面访问权限。

#### Scenario: 未登录用户访问受保护页面
- **WHEN** 未登录用户尝试访问个人中心或商家中心
- **THEN** 系统重定向到登录页面

#### Scenario: 消费者访问商家中心
- **WHEN** 消费者角色用户尝试访问商家中心
- **THEN** 系统显示"无权限访问"提示或重定向到首页

### Requirement: UI 风格一致性
用户认证相关页面应延续现有落地页的 UI 风格。

#### Scenario: 登录/注册页面风格
- **WHEN** 用户访问登录或注册页面
- **THEN** 页面使用浅色背景、网格线背景、紫色强调色，保持与落地页一致的视觉风格

### Requirement: 表单输入组件
系统应提供可复用的表单输入组件，支持验证和错误提示。

#### Scenario: 输入框验证
- **WHEN** 用户在输入框中输入内容并失焦
- **THEN** 系统实时验证输入内容，显示验证状态和错误提示

## MODIFIED Requirements
无

## REMOVED Requirements
无
