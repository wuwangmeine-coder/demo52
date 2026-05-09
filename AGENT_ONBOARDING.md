# Agent Onboarding Guide

## Purpose

This repository is a flower-shop / B2B2C commerce project with:

- a Vue 3 frontend at the repository root
- an actively used Spring Boot backend in `backend-spring-boot`
- a second `backend` folder that appears to be an older or alternate NestJS backend

If you are making product, order, coupon, inventory, auth, or merchant workflow changes, start by assuming the active backend is `backend-spring-boot`.

## Recommended Mental Model

Think of the project as three main surfaces:

1. Consumer storefront
2. Merchant management center
3. Spring Boot API + MySQL persistence

Most real work happens in the interaction between:

- Vue Router pages in `src/views`
- Vuex modules in `src/store/modules`
- REST APIs under `/api/*`
- Spring services in `backend-spring-boot/src/main/java/com/example/mall/service`

## Tech Stack

### Frontend

- Vue 3
- Vite
- Vue Router 4
- Vuex 4
- Naive UI
- Tailwind CSS
- Three.js / TresJS for 3D model display

### Backend

- Spring Boot 2.7.18
- Java 8
- Spring Web
- Spring Data JPA
- Spring Security
- JWT
- MySQL
- Lombok

## Repository Layout

```text
d:\demo5
|- src/                         Vue app source
|  |- api/                      Fetch wrapper
|  |- components/               Reusable UI
|  |- layouts/                  Consumer / merchant shells
|  |- router/                   Route table and guards
|  |- store/modules/            Vuex modules
|  |- views/                    Consumer, merchant, shared pages
|- backend-spring-boot/         Active Spring Boot backend
|  |- src/main/java/com/example/mall/
|  |  |- controller/            REST controllers
|  |  |- service/               Business logic
|  |  |- entity/                JPA entities and enums
|  |  |- repository/            Spring Data repositories
|  |  |- security/              JWT auth pieces
|  |  |- config/                Security and exception handling
|  |- src/main/resources/
|     |- application.properties Runtime config
|- backend/                     Alternate / legacy NestJS backend
|- uploads/                     Uploaded files served by backend
```

## What Is Actually Running

The frontend proxies `/api` and `/uploads` to `http://localhost:3000` in `vite.config.js`.

That means either backend could theoretically satisfy frontend requests if it listens on port `3000`, but recent development and bug fixes in this repository are concentrated in the Spring Boot backend.

### Default Spring Boot Runtime

From `backend-spring-boot/src/main/resources/application.properties`:

- port: `3000`
- database: `flower_shop_db`
- JPA mode: `spring.jpa.hibernate.ddl-auto=update`
- uploads: avatar files under `uploads/avatars/`

## Frontend Architecture

### Entry Points

- `src/main.js`: app bootstrap, store/router registration, auth restore
- `src/router/index.js`: route tree
- `src/router/guards.js`: auth and role checks
- `src/store/index.js`: Vuex module registration
- `src/api/index.js`: fetch wrapper, JSON handling, bearer token injection

### Route Structure

There are three main route groups:

- public routes: home, products, product detail, search, flash sale, login, register
- merchant routes under `/merchant`
- authenticated consumer account routes under `/:username/...`

Important note: some components still reference `/user/...` style paths while the router actually defines `/:username/...`. If navigation feels inconsistent, inspect route strings first.

### Layouts

- `src/layouts/ConsumerLayout.vue`: shell for consumer account / store pages
- `src/layouts/MerchantLayout.vue`: shell for merchant center pages

### State Management

The frontend uses many Vuex modules. The most important ones are:

- `auth.js`: login state, token, current user, role
- `product.js`: public and merchant product fetching, normalization, payload building
- `cart.js`: cart items, totals, coupon validation state
- `order.js`: order fetch/create/update/delete
- `storeProfile.js`: merchant store data
- `inventory.js`: merchant inventory list and updates
- `coupons.js`: merchant coupon pages and coupon APIs
- `analytics.js`: merchant dashboards

### Major Frontend Views

Consumer side:

- `src/views/consumer/ProductListing.vue`
- `src/views/consumer/ProductDetail.vue`
- `src/views/consumer/ShoppingCart.vue`
- `src/views/consumer/Checkout.vue`
- `src/views/consumer/MyOrders.vue`
- `src/views/consumer/StoreListing.vue`
- `src/views/consumer/StoreDetail.vue`

Merchant side:

- `src/views/merchant/MerchantDashboard.vue`
- `src/views/merchant/MerchantProducts.vue`
- `src/views/merchant/ProductForm.vue`
- `src/views/merchant/Inventory.vue`
- `src/views/merchant/MerchantOrders.vue`
- `src/views/merchant/OrderDetail.vue`
- `src/views/merchant/Coupons.vue`
- `src/views/merchant/StoreCreation.vue`

## Backend Architecture

### Entry Points

- `backend-spring-boot/src/main/java/com/example/mall/MallApplication.java`
- `backend-spring-boot/src/main/resources/application.properties`
- `backend-spring-boot/pom.xml`

### Backend Layering

The Spring backend mostly follows this pattern:

1. Controller receives request
2. Service contains business logic
3. Repository reads/writes entities
4. DTO is returned to frontend

The controllers are relatively thin. Most debugging should begin in services.

### Key Packages

- `controller/`: auth, products, stores, cart, orders, merchant operations, coupons, uploads
- `service/`: the main business logic layer
- `entity/`: JPA entities such as `User`, `Store`, `Product`, `Sku`, `Order`, `Coupon`
- `repository/`: Spring Data repositories
- `security/` and `config/`: JWT auth, filters, security rules, exception handlers

### Most Important Services

- `AuthService.java`: registration, login, JWT, profile updates
- `ProductService.java`: public product listing/detail conversion
- `MerchantProductService.java`: merchant product create/update/publish/delete
- `OrderService.java`: checkout, order creation, coupon application, cart cleanup
- `MerchantOrderService.java`: merchant order management
- `CouponService.java`: coupon creation, validation, checkout preparation, consumption

### Most Important Entities

- `User`
- `Store`
- `Product`
- `Sku`
- `Order`
- `OrderItem`
- `Coupon`
- `CartItem`
- `Category`
- `Brand`

## Core Domain Flows

### 1. Authentication and Roles

There are at least two important roles:

- `CONSUMER`
- `MERCHANT`

The backend uses Spring Security with JWT. Some endpoints are role-restricted with `@PreAuthorize(...)`.

If an API unexpectedly returns `403`, check role mismatch before debugging payloads.

### 2. Merchant Store and Product Management

Merchant product creation and editing flows go through:

- frontend: `src/views/merchant/ProductForm.vue`
- frontend store: `src/store/modules/product.js`
- backend: `MerchantProductService.java`

Products can contain multiple SKUs / combinations. Many UI and persistence issues in this project come from SKU handling rather than the product row itself.

### 3. Product Media and 3D Model Display

The consumer product detail page supports image + model combinations. The product detail experience depends on correct mapping between:

- gallery images
- SKU selection
- 3D model selection

If the wrong model appears, start with:

- `src/views/consumer/ProductDetail.vue`
- `src/store/modules/product.js`

### 4. Cart, Checkout, and Orders

The main flow is:

1. cart items selected in frontend
2. checkout request sent to `/api/orders/checkout`
3. Spring `OrderService` groups items by store
4. stock is updated
5. orders and order items are created
6. applicable coupon is consumed
7. cart rows are deleted

Important files:

- `src/views/consumer/ShoppingCart.vue`
- `src/views/consumer/Checkout.vue`
- `src/store/modules/cart.js`
- `src/store/modules/order.js`
- `backend-spring-boot/.../OrderService.java`

### 5. Coupons

This project uses product-level one-time coupons.

The implemented flow is:

- merchant generates coupon codes for a selected product
- consumer enters a coupon code in cart
- backend validates product match and minimum purchase
- checkout sends `couponCode`
- backend consumes the coupon on successful order creation

Important files:

- `src/views/merchant/Coupons.vue`
- `src/store/modules/coupons.js`
- `src/views/consumer/ShoppingCart.vue`
- `src/store/modules/cart.js`
- `backend-spring-boot/.../CouponService.java`
- `backend-spring-boot/.../Coupon.java`

## Agent First-Read Checklist

When entering a task, read these files first:

### Global

- `package.json`
- `vite.config.js`
- `src/main.js`
- `src/router/index.js`
- `src/store/index.js`
- `src/api/index.js`
- `backend-spring-boot/pom.xml`
- `backend-spring-boot/src/main/resources/application.properties`

### Auth / Routing

- `src/store/modules/auth.js`
- `src/router/guards.js`
- `backend-spring-boot/.../AuthController.java`
- `backend-spring-boot/.../AuthService.java`
- `backend-spring-boot/.../WebSecurityConfig.java`

### Products

- `src/store/modules/product.js`
- `src/views/merchant/ProductForm.vue`
- `src/views/consumer/ProductListing.vue`
- `src/views/consumer/ProductDetail.vue`
- `backend-spring-boot/.../MerchantProductService.java`
- `backend-spring-boot/.../ProductService.java`

### Orders

- `src/store/modules/order.js`
- `src/views/consumer/MyOrders.vue`
- `src/views/merchant/MerchantOrders.vue`
- `backend-spring-boot/.../OrderService.java`
- `backend-spring-boot/.../MerchantOrderService.java`

### Coupons

- `src/views/merchant/Coupons.vue`
- `src/store/modules/cart.js`
- `backend-spring-boot/.../CouponService.java`

## Local Run Guide

### Frontend

From repo root:

```bash
npm install
npm run dev
```

Expected dev URL is usually `http://localhost:5173`.

### Spring Boot Backend

From `backend-spring-boot`:

```bash
mvn spring-boot:run
```

Or:

```bash
mvn -q -DskipTests compile
```

to verify compilation first.

Expected backend URL:

```text
http://localhost:3000
```

### Database

Spring Boot expects MySQL:

- host: `localhost:3306`
- db: `flower_shop_db`
- user: `root`
- password: `173950`

Because `ddl-auto=update` is enabled, schema changes may be applied automatically at startup.

## High-Value Project Gotchas

These are worth knowing before making changes:

### Product / Brand Persistence

When merchant product forms save, the frontend payload must explicitly include `brandId`. If it is omitted, the backend may persist `products.brand_id` as `NULL`, and brand selection will not round-trip correctly in edit mode.

### Product Listing Filters

Consumer category and brand filters work best when filter values are stored as string IDs and matched against `categoryId` / `brandId`. Name matching should only be treated as a compatibility fallback.

### SKU Update Rules

`Sku.skuCode` must be non-null and unique.

When updating product SKUs in Spring Boot:

- preserve the existing collection reference
- reuse existing SKU entities by `skuCode` when possible
- avoid replacing the whole JPA list directly

Otherwise you may hit `orphanRemoval` or unique-constraint failures.

### Product Save Failures

If a merchant product create/update returns `500`, inspect SKU generation first. Missing `skuCode` values are a common root cause.

### Coupons

Coupon validation can fail for reasons that look unrelated:

- expired `validUntil`
- consumer has not selected matching cart items
- selected subtotal does not meet `minPurchase`
- current user role is not `CONSUMER`

### Order Deletion

Deleting completed orders may require cleanup of dependent rows such as:

- `transactions`
- `after_sales`
- `order_items`
- `order_timeline`

If a delete fails with foreign key errors, inspect associated tables first.

## Suggested Debugging Strategy

For most bugs, this order works well:

1. Reproduce in the frontend page
2. Inspect the Vuex module responsible for the request
3. Check the request path and payload in `src/api/index.js` usage
4. Follow the backend controller
5. Debug the service method
6. Inspect entity constraints and repository queries
7. Only then inspect database rows directly

## Suggested Agent Workflow

When working on a task:

1. Confirm whether the affected area is consumer, merchant, backend, or cross-cutting
2. Identify the route, Vuex module, and backend controller/service involved
3. Read the current payload-building code before changing backend logic
4. After edits, run targeted diagnostics first
5. For backend changes, compile with Maven
6. For frontend changes, verify the relevant page behavior

## When To Be Careful

- Do not assume the Nest backend in `backend/` is the active one
- Do not assume route paths use `/user/...`; many authenticated consumer routes are `/:username/...`
- Do not replace Hibernate-managed SKU collections blindly
- Do not trust displayed product names alone when IDs or SKU-level data are involved
- Do not debug coupon failures only by code format; role, date, selection, and minimum purchase are common causes

## Good Starting Commands

```bash
# frontend
npm run dev

# backend
cd backend-spring-boot
mvn spring-boot:run

# backend compile check
cd backend-spring-boot
mvn -q -DskipTests compile
```

## Final Advice For New Agents

If a task touches products, orders, or coupons, do not start from the UI alone. This codebase is heavily shaped by frontend payload normalization plus backend service rules, so successful changes usually require reading both sides together.
