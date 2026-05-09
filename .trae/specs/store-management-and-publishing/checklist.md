# Checklist

- [x] Consumer User Center displays "Open Store" button for users with `CONSUMER` role.
- [x] Clicking "Open Store" upgrades the user's role to `MERCHANT`.
- [x] A default store is created for the new merchant.
- [x] The user is redirected to the Merchant Dashboard after successful store opening.
- [x] Merchant Product List displays "Publish" button for products in `DRAFT` status.
- [x] Clicking "Publish" successfully updates the product status to `PUBLISHED`.
- [x] Consumer Sidebar contains a "Store" menu item.
- [x] Selecting "Store" navigates to the `StoreListing.vue` page.
- [x] `StoreListing.vue` displays a list of all active stores.
- [x] Selecting a specific store navigates to the `StoreDetail.vue` page.
- [x] `StoreDetail.vue` displays only `PUBLISHED` products from the selected store.
- [x] All API endpoints for store management and publishing are implemented and verified.
- [x] User role update is properly handled in the frontend Vuex store.
- [x] All new components use Vue 3 Composition API with `<script setup>`.
- [x] All interactive elements follow the 8px rounded corners design rule.
- [x] Accent color (#A87BFF) is used consistently.
