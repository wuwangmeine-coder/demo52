# Tasks

- [x] Task 1: Create `StoreCreation.vue` component.
  - [x] SubTask 1.1: Create a new file `src/views/merchant/StoreCreation.vue`.
  - [x] SubTask 1.2: Port the HTML and Tailwind CSS from `d:\demo5\store creating.md` into Vue 3 `<template>` and `<style>` blocks.
  - [x] SubTask 1.3: Implement the multi-step logic (Step 1: Basic Info, Step 2: Store Appearance, Step 3: Verification) using `v-if` or a computed component, managing the state with a `currentStep` ref (1, 2, or 3).
  - [x] SubTask 1.4: Bind form fields to a reactive state (e.g., `form.name`, `form.description`, `form.theme`, etc.).
  - [x] SubTask 1.5: Add "Continue", "Back", and "Submit for Review" button logic to navigate between steps or trigger a submit action.

- [x] Task 2: Add Route for Store Creation.
  - [x] SubTask 2.1: Open `src/router/index.js`.
  - [x] SubTask 2.2: Add a new route for `/merchant/store-creation` mapped to the `StoreCreation.vue` component.

- [x] Task 3: Update `MerchantSettings.vue`.
  - [x] SubTask 3.1: Open `src/views/merchant/MerchantSettings.vue`.
  - [x] SubTask 3.2: Remove the `<div class="modal create-store-modal">` block.
  - [x] SubTask 3.3: Remove the `showCreateModal` ref and the `createStore` function (if applicable or replace its usage).
  - [x] SubTask 3.4: Change the "Create my first store" button to use `router.push('/merchant/store-creation')`.

- [x] Task 4: Update Merchant Sidebar.
  - [x] SubTask 4.1: Open `src/components/layout/MerchantSidebar.vue`.
  - [x] SubTask 4.2: Add a new menu item "Store Creating" under the "Store" section, linking to `/merchant/store-creation`. (Ensure it visually fits below "Store Settings").

# Task Dependencies
- Task 2 depends on Task 1.
- Task 3 depends on Task 2.
- Task 4 depends on Task 2.
