# Tasks

## Phase 1: Backend Implementation (Spring Boot)

- [x] Task 1: Implement User Role Upgrade
  - [x] SubTask 1.1: Add `UserController` with `POST /api/users/open-store` endpoint.
  - [x] SubTask 1.2: Implement logic in `UserService` to change user role to `MERCHANT`.
  - [x] SubTask 1.3: Ensure the lazy store creation in `MerchantProductService` is triggered or manually create the store.

- [x] Task 2: Implement Merchant Store Profile Management
  - [x] SubTask 2.1: Add `MerchantStoreController` with `GET /api/merchant/store` and `PUT /api/merchant/store` endpoints.
  - [x] SubTask 2.2: Implement `MerchantStoreService` to handle store profile updates (name, description, logo, banner).

- [x] Task 3: Implement One-Click Publishing
  - [x] SubTask 3.1: Add `POST /api/merchant/products/{id}/publish` endpoint to `MerchantProductController`.
  - [x] SubTask 3.2: Update `MerchantProductService` to set product status to `PUBLISHED`.

- [x] Task 4: Implement Public Store Browsing
  - [x] SubTask 4.1: Add `StoreController` with `GET /api/stores` and `GET /api/stores/{id}/products` endpoints.
  - [x] SubTask 4.2: Implement `StoreService` to fetch active stores and their published products.

## Phase 2: Frontend Implementation (Vue 3)

- [x] Task 5: Enhance Consumer User Center
  - [x] SubTask 5.1: Add "Open Store" button/card to `UserCenter.vue` for users with `CONSUMER` role.
  - [x] SubTask 5.2: Implement the API call to `open-store` and handle the role update in Vuex.

- [x] Task 6: Enhance Merchant Product Management
  - [x] SubTask 6.1: Add "Publish" button to the product table in `MerchantProducts.vue`.
  - [x] SubTask 6.2: Implement the API call to publish a product and refresh the list.

- [x] Task 7: Update Consumer Navigation
  - [x] SubTask 7.1: Add "Store" menu item to `ConsumerSidebar.vue`.
  - [x] SubTask 7.2: Create `StoreListing.vue` to display all active stores.
  - [x] SubTask 7.3: Create `StoreDetail.vue` to display products from a specific store.
  - [x] SubTask 7.4: Register new routes in `router/index.js`.

# Task Dependencies
- Phase 2 depends on Phase 1 (Backend endpoints must be ready).
- Task 7.3 depends on Task 7.2.
