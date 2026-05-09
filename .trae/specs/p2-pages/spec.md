# P2 优先级商家端页面开发规范

## Why
根据 Convension4.md 文档要求，开发 P2 优先级的商家端增强功能页面，提升商家管理能力和用户体验。

## What Changes
- 开发 10 个 P2 优先级的商家端页面（从占位页面升级为功能完整的页面）
- 实现 Mock 数据服务支持
- 实现 Vuex 状态管理
- 保持与现有设计系统一致的视觉风格

**P2 页面列表:**
1. Analytics.vue - 数据分析
2. Marketing.vue - 营销活动
3. Coupons.vue - 优惠券管理
4. ShippingSettings.vue - 物流设置
5. PaymentSettings.vue - 支付设置
6. Finance.vue - 财务管理
7. StoreProfile.vue - 店铺资料
8. CustomerGroups.vue - 客户分组
9. AfterSales.vue - 售后管理
10. InventoryAlerts.vue - 库存预警

## Impact
- Affected specs: 商家端所有 P2 优先级页面
- Affected code: 
  - `src/views/merchant/` 目录下的 P2 页面
  - `src/mock/` 目录下的 Mock 数据服务
  - `src/store/modules/` 目录下的 Vuex 模块

## ADDED Requirements

### Requirement: Analytics Page (Analytics.vue)
The system SHALL provide comprehensive analytics and reporting dashboard with:
- Sales overview cards (revenue, orders, average order value, growth)
- Sales trend chart (line chart with date range selector)
- Category performance (bar chart)
- Top products table
- Customer insights section

#### Scenario: View analytics dashboard
- **WHEN** merchant navigates to /merchant/analytics
- **THEN** display sales metrics, charts, and top products with mock data

### Requirement: Marketing Page (Marketing.vue)
The system SHALL provide marketing campaign management with:
- Campaign list with status indicators
- Create/Edit campaign modal
- Campaign performance metrics
- Filter by status (active, scheduled, completed)

#### Scenario: View marketing campaigns
- **WHEN** merchant navigates to /merchant/marketing
- **THEN** display list of marketing campaigns with metrics

### Requirement: Coupons Page (Coupons.vue)
The system SHALL provide coupon management with:
- Coupon list table (code, discount, usage, status, expiry)
- Create coupon modal
- Edit/Delete coupon actions
- Filter by status (active, expired, used up)

#### Scenario: Manage coupons
- **WHEN** merchant navigates to /merchant/coupons
- **THEN** display coupon list with create/edit/delete functionality

### Requirement: Shipping Settings Page (ShippingSettings.vue)
The system SHALL provide shipping configuration with:
- Shipping zones list
- Shipping methods per zone
- Rate configuration (flat rate, weight-based, free shipping threshold)
- Enable/disable shipping methods

#### Scenario: Configure shipping
- **WHEN** merchant navigates to /merchant/settings/shipping
- **THEN** display shipping zones and methods configuration

### Requirement: Payment Settings Page (PaymentSettings.vue)
The system SHALL provide payment gateway configuration with:
- Payment methods list (Credit Card, PayPal, Bank Transfer)
- Enable/disable toggle for each method
- Configuration fields for API keys
- Transaction fee display

#### Scenario: Configure payments
- **WHEN** merchant navigates to /merchant/settings/payments
- **THEN** display payment methods configuration

### Requirement: Finance Page (Finance.vue)
The system SHALL provide financial management with:
- Revenue summary cards
- Transaction history table
- Payout information
- Export functionality (CSV, PDF)

#### Scenario: View financial data
- **WHEN** merchant navigates to /merchant/finance
- **THEN** display revenue metrics and transaction history

### Requirement: Store Profile Page (StoreProfile.vue)
The system SHALL provide store profile management with:
- Store information form (name, description, logo, banner)
- Contact information (email, phone, address)
- Business hours configuration
- Social media links
- Save/Cancel actions

#### Scenario: Edit store profile
- **WHEN** merchant navigates to /merchant/settings/profile
- **THEN** display store profile form with save functionality

### Requirement: Customer Groups Page (CustomerGroups.vue)
The system SHALL provide customer group management with:
- Customer groups list (VIP, Regular, New)
- Group details (member count, discount rate)
- Create/Edit group modal
- Assign customers to groups

#### Scenario: Manage customer groups
- **WHEN** merchant navigates to /merchant/customers/groups
- **THEN** display customer groups with CRUD functionality

### Requirement: AfterSales Page (AfterSales.vue)
The system SHALL provide after-sales service management with:
- Refund/Return requests list
- Request details modal
- Approve/Reject actions
- Status tracking (pending, approved, rejected, completed)

#### Scenario: Manage after-sales
- **WHEN** merchant navigates to /merchant/aftersales
- **THEN** display refund/return requests with actions

### Requirement: Inventory Alerts Page (InventoryAlerts.vue)
The system SHALL provide low stock alerts with:
- Low stock products table
- Out of stock products section
- Quick restock action
- Alert threshold configuration

#### Scenario: View inventory alerts
- **WHEN** merchant navigates to /merchant/inventory/alerts
- **THEN** display products with low stock or out of stock

## MODIFIED Requirements
None

## REMOVED Requirements
None
