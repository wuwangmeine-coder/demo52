# Checklist

## Phase 1: Foundation & Shared Components
- [ ] BaseButton component implements accent color (#A87BFF) and rounded corners (8px)
- [ ] BaseInput component has rounded corners and consistent styling
- [ ] BaseCard component has subtle shadow (0 2px 4px rgba(0,0,0,0.05))
- [ ] ProductCard displays image, name, price, and add-to-cart button correctly
- [ ] ConsumerHeader displays logo, navigation, and auth buttons
- [ ] ConsumerFooter is minimalistic with copyright and links
- [ ] MerchantSidebar provides dashboard navigation
- [ ] Vuex store modules are properly structured
- [ ] Vue Router routes are configured for consumer and merchant sections

## Phase 2: Consumer Core Shopping Flow
- [ ] Homepage hero section has prominent CTA button with accent color
- [ ] Category navigation is horizontally scrollable or grid layout
- [ ] Promotional banner carousel has navigation controls
- [ ] Product listing filter sidebar works correctly
- [ ] Product grid is responsive (3-4 columns desktop, 1-2 mobile)
- [ ] Product detail page has two-column layout on desktop
- [ ] SKU selector displays color swatches and size buttons
- [ ] Add to Cart and Buy Now buttons are prominent
- [ ] Shopping cart displays items with quantity controls
- [ ] Cart summary shows subtotal, shipping, discount, total
- [ ] Checkout page has progress indicator
- [ ] Address selection/creation works correctly
- [ ] Payment method selection displays options with icons

## Phase 3: Consumer User Center
- [ ] Personal center displays user profile with avatar
- [ ] Sidebar navigation shows active state with accent color
- [ ] Order status overview cards are clickable
- [ ] My Orders page has status tabs
- [ ] Order cards show contextual action buttons
- [ ] My Assets displays coupons with expiry dates
- [ ] Points balance is prominently displayed
- [ ] Address management supports CRUD operations
- [ ] Default address is clearly indicated

## Phase 4: Consumer Auxiliary & Marketing
- [ ] Search bar displays suggestions dropdown
- [ ] Search history and trending keywords are shown
- [ ] Notification center shows read/unread status
- [ ] FAQ accordion expands/collapses correctly
- [ ] Flash sale countdown timer works
- [ ] Flash sale products show original and discounted prices
- [ ] Product recommendation carousel scrolls smoothly
- [ ] Share modal displays social media icons

## Phase 5: Merchant Dashboard
- [ ] Dashboard displays summary metric cards with trends
- [ ] Charts are interactive with tooltips
- [ ] Product list table has status filters and search
- [ ] Add/edit product form includes SKU variation manager
- [ ] Order list table has status filters
- [ ] Order details page shows shipping information
- [ ] After-sales management displays request status
- [ ] Inventory overview shows low stock alerts
- [ ] Promotion activities page has tabbed interface
- [ ] Coupon management supports CRUD operations
- [ ] Customer list displays with segmentation tags
- [ ] Shop settings forms save correctly
- [ ] Financial page shows balance and withdrawal options

## General Requirements
- [ ] All components use Vue 3 Composition API with `<script setup>`
- [ ] All interactive elements have rounded corners (8px)
- [ ] Accent color (#A87BFF) is used consistently for primary actions
- [ ] All forms have client-side validation with error messages
- [ ] All pages are responsive (mobile-first approach)
- [ ] Empty states are implemented for all list views
- [ ] Loading states (skeleton/spinner) are implemented
- [ ] Naive UI components are used where appropriate
- [ ] Icons are imported from @vicons/ionicons5
