# E-Commerce Mall Frontend System Spec

## Why
The project needs a complete e-commerce frontend system with two distinct user roles (Consumer and Merchant) to enable online shopping and store management capabilities. This builds upon the existing authentication system to provide a full-featured shopping experience.

## What Changes
- **Consumer Modules**: Core shopping flow (Homepage, Product Listing, Product Detail, Shopping Cart, Checkout), User Center (Personal Center, Orders, Assets, Addresses), Auxiliary Functions (Search, Notifications, Help, About, Membership), Marketing (Flash Sales, Recommendations, Sharing)
- **Merchant Modules**: Product Management, Order Management, Inventory Management, Marketing & Promotion, Data & Reports, Customer Management, Shop Settings & Finance
- **Shared Components**: Header, Footer, Product Card, Navigation, Forms, Modals

## Impact
- Affected specs: user-auth-system (integration point)
- Affected code: New views, components, store modules, routes

## Design System

### Color Palette
- Primary Background: `#FFFFFF` (white)
- Accent Color: `#A87BFF` (purple) - for buttons, highlights, active states
- Text Color (primary): `#333333` (dark grey)
- Secondary Background: `#F5F5F5` (light grey) - for cards/panels

### Layout Principles
- Content centrally aligned with appropriate max-width
- Generous white space for readability
- Responsive design (mobile-first approach)
- Fixed left sidebar navigation for dashboard pages

### Component Styling
- Border-radius: `8px` for all interactive elements
- Subtle shadows: `box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05)`
- Subtle light grey borders or no borders with shadows

### Typography
- Modern sans-serif font (system-ui, Arial, Helvetica)
- Clear font sizing hierarchy

### Tech Stack
- Vue 3 with Composition API (`<script setup>`)
- Vuex for state management
- Vue Router for routing
- Naive UI component library
- Tailwind CSS for styling
- Icons from `@vicons/ionicons5`

## ADDED Requirements

### Requirement: Consumer Core Shopping Flow

#### Scenario: Homepage Navigation
- **WHEN** user visits the homepage
- **THEN** display header with logo, navigation links, login/signup buttons
- **AND** show hero section with CTA button
- **AND** display category navigation, promotional banners, and recommended products

#### Scenario: Product Browsing
- **WHEN** user browses product listing page
- **THEN** display filterable product grid with sidebar filters
- **AND** provide sorting options (price, sales, newest)
- **AND** support pagination

#### Scenario: Product Detail View
- **WHEN** user views a product detail page
- **THEN** display product images, price, description, SKU selection
- **AND** show "Add to Cart" and "Buy Now" buttons prominently
- **AND** display user reviews and related products

#### Scenario: Shopping Cart Management
- **WHEN** user manages shopping cart
- **THEN** display cart items with quantity controls
- **AND** show price summary with discount/shipping calculations
- **AND** provide coupon code input and checkout button

#### Scenario: Checkout Process
- **WHEN** user proceeds to checkout
- **THEN** collect shipping information with address selection/creation
- **AND** display order summary
- **AND** provide payment method selection
- **AND** show "Place Order" confirmation button

### Requirement: Consumer User Center

#### Scenario: Personal Dashboard
- **WHEN** user accesses personal center
- **THEN** display user profile with avatar and nickname
- **AND** show order status overview cards
- **AND** provide quick access to orders, addresses, assets

#### Scenario: Order Management
- **WHEN** user views orders
- **THEN** display orders grouped by status tabs
- **AND** provide contextual actions (pay, track, confirm receipt, review)

#### Scenario: Asset Management
- **WHEN** user views assets
- **THEN** display coupons, red packets, and points
- **AND** show usage conditions and expiry dates

#### Scenario: Address Management
- **WHEN** user manages addresses
- **THEN** display address list with default indicator
- **AND** provide add/edit/delete functionality

### Requirement: Consumer Auxiliary Functions

#### Scenario: Search Functionality
- **WHEN** user searches products
- **THEN** display search suggestions with history and trending
- **AND** show search results in grid format

#### Scenario: Notification Center
- **WHEN** user views notifications
- **THEN** display categorized notifications (logistics, promotions, system)
- **AND** show read/unread status

### Requirement: Consumer Marketing Features

#### Scenario: Flash Sale Events
- **WHEN** user views flash sale page
- **THEN** display countdown timer prominently
- **AND** show discounted products with progress indicators

#### Scenario: Product Recommendations
- **WHEN** user browses any page
- **THEN** display contextual recommendations ("Guess You Like", "Related Items")

### Requirement: Merchant Dashboard

#### Scenario: Product Management
- **WHEN** merchant manages products
- **THEN** display product list with status filters
- **AND** provide add/edit product forms with SKU management
- **AND** support bulk operations

#### Scenario: Order Processing
- **WHEN** merchant processes orders
- **THEN** display order list with status filters
- **AND** provide shipping/logistics management
- **AND** support after-sales handling

#### Scenario: Inventory Management
- **WHEN** merchant views inventory
- **THEN** display stock overview with low stock alerts
- **AND** provide threshold configuration

#### Scenario: Marketing Campaigns
- **WHEN** merchant creates promotions
- **THEN** provide forms for flash sales, coupons, discounts
- **AND** display campaign performance metrics

#### Scenario: Analytics Dashboard
- **WHEN** merchant views dashboard
- **THEN** display key metrics (sales, orders, visitors, conversion)
- **AND** show interactive charts for trends

#### Scenario: Customer Management
- **WHEN** merchant manages customers
- **THEN** display customer list with segmentation
- **AND** provide tagging and messaging capabilities

#### Scenario: Shop Settings
- **WHEN** merchant configures shop
- **THEN** provide shop info, branding, shipping, and payment settings
- **AND** display financial overview with withdrawal options
