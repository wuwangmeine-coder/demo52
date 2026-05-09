# Store Management and Product Publishing Spec

## Why
Currently, consumers lack a direct way to upgrade to merchants and open stores within the system. Additionally, merchants need a more efficient way to publish products, and consumers need a dedicated entry point to browse products by store. This feature will complete the merchant onboarding and product visibility lifecycle.

## What Changes
- **Consumer to Merchant Transition**: Add an "Open Store" capability for consumers, which upgrades their role to `MERCHANT` and initializes their store.
- **One-Click Product Publishing**: Add a "Publish" action for merchant products to change their status from `DRAFT` to `PUBLISHED`.
- **Consumer Store Discovery**: Add a "Store" menu to the consumer sidebar and a dedicated page to browse stores and their published products.

## Impact
- **Affected specs**: Merchant Dashboard, Ecommerce Mall Frontend.
- **Affected code**:
  - Backend: `UserController`, `MerchantStoreController`, `MerchantProductController`, `StoreController`.
  - Frontend: `UserCenter.vue`, `MerchantProducts.vue`, `ConsumerSidebar.vue`, `StoreListing.vue`, `StoreDetail.vue`.

## ADDED Requirements

### Requirement: Consumer Store Opening
The system SHALL allow consumers to open a store.
#### Scenario: Success case
- **WHEN** a consumer clicks "Open Store" in the User Center.
- **THEN** the system upgrades the user's role to `MERCHANT`.
- **AND** a default store is created for them.
- **AND** the user is redirected to the Merchant Dashboard.

### Requirement: One-Click Product Publishing
The system SHALL allow merchants to publish draft products with one click.
#### Scenario: Success case
- **WHEN** a merchant clicks "Publish" on a draft product in the Product List.
- **THEN** the product's status changes to `PUBLISHED`.
- **AND** the product becomes visible to all consumers.

### Requirement: Consumer Store Browsing
The system SHALL provide a way for consumers to browse products by store.
#### Scenario: Success case
- **WHEN** a consumer selects the "Store" menu from the left sidebar.
- **THEN** the system displays a list of all active stores.
- **WHEN** the consumer selects a specific store.
- **THEN** the system displays all `PUBLISHED` products belonging to that store.

## MODIFIED Requirements
### Requirement: Consumer Sidebar
- **ACTION**: Add a "Store" navigation item under the "Shopping" section.

### Requirement: Merchant Product List
- **ACTION**: Add a "Publish" action button for products with `DRAFT` status.

## REMOVED Requirements
None.
