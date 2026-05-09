# Badge Logic Memo

## Current Status

- `My Orders` page top tabs are now data-driven.
- Consumer sidebar `Shopping Cart` and `My Orders` badges are now data-driven.
- Rule already implemented:
  - hide badge when count is `0`
  - show `99+` when count is greater than `99`
  - keep existing purple badge style

## Important Next Step

- `UserCenter.vue` still contains several hardcoded counts and badges.
- This page should be refactored next so its numbers also come from real store/API data instead of static mock values.

## File To Update Next

- `d:\demo5\src\views\consumer\UserCenter.vue`

## Hardcoded Areas To Replace

- order status cards:
  - `Pending Payment`
  - `Pending Shipment`
  - `Pending Receipt`
  - `Pending Review`
- account overview / quick action counts:
  - `My Orders`
  - `My Assets`
  - any other fixed `count` or `badge` text on the page

## Suggested Rules

- all badge/count values must be computed from real data
- hide badge when value is `0`
- show `99+` when value is greater than `99`
- do not keep placeholder numbers like `2`, `3`, `8`, `12`
- if a module does not yet have a trustworthy data source, prefer hiding the badge over showing fake data

## Suggested Data Sources

- orders:
  - use `store.state.order.orders`
  - or dispatch `order/fetchOrders` before computing counts
- cart:
  - use `store.getters['cart/cartItemCount']`
- other modules such as assets/favorites:
  - only show counts if there is a real backend/store source
  - otherwise remove the static badge for now

## Goal

- make the consumer center and related navigation badges fully data-driven
- ensure the UI reflects actual business state instead of decorative placeholder numbers
