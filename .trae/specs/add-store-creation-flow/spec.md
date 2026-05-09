# Add Store Creation Flow Spec

## Why
The current store creation process uses a simple modal in the `MerchantSettings` page. To provide a better user experience, we need a dedicated, multi-step store creation flow (Basic Info -> Store Appearance -> Verification) and a corresponding entry in the sidebar menu.

## What Changes
- Remove the inline "Create Store" modal from `MerchantSettings.vue`.
- Update the "Create my first store" button in `MerchantSettings.vue` to navigate to the new store creation page.
- Add a "Store Creating" menu item under "Store Settings" in the merchant sidebar.
- Create a new `StoreCreation.vue` page that implements a 3-step wizard:
  1. **Basic Info**: Store Name, Subdomain, Category, Description.
  2. **Store Appearance**: Store Logo, Brand Color, Store Theme.
  3. **Verification**: Business License / ID Verification upload.
- Add a new route `/merchant/store-creation` in the Vue router.

## Impact
- Affected specs: Store Management
- Affected code:
  - `src/views/merchant/MerchantSettings.vue`
  - `src/components/layout/MerchantSidebar.vue`
  - `src/router/index.js`
  - `src/views/merchant/StoreCreation.vue` (New File)

## ADDED Requirements
### Requirement: Multi-step Store Creation
The system SHALL provide a dedicated 3-step store creation page with progress indicators.

#### Scenario: User creates a store
- **WHEN** a merchant clicks "Create my first store" or the "Store Creating" menu item
- **THEN** they are navigated to the store creation wizard.
- **WHEN** they fill out each step and click "Continue"
- **THEN** they progress to the next step, until submitting the final verification.

## MODIFIED Requirements
### Requirement: Merchant Sidebar Navigation
The merchant sidebar SHALL include a "Store Creating" link under the STORE section.

## REMOVED Requirements
### Requirement: Inline Store Creation Modal
**Reason**: Replaced by the dedicated multi-step page.
**Migration**: Remove modal markup and state from `MerchantSettings.vue`.
