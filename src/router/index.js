import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import { setupRouterGuards } from './guards'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/products',
    name: 'ProductListing',
    component: () => import('../views/consumer/ProductListing.vue')
  },
  {
    path: '/products/:id',
    name: 'ProductDetail',
    component: () => import('../views/ProductDetail.vue')
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import('../views/consumer/Checkout.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/checkout/success',
    name: 'OrderSuccess',
    component: () => import('../views/consumer/OrderSuccess.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/consumer/SearchResults.vue')
  },
  {
    path: '/flash-sale',
    name: 'FlashSale',
    component: () => import('../views/consumer/FlashSale.vue')
  },
  {
    path: '/stores',
    component: () => import('../layouts/ConsumerLayout.vue'),
    children: [
      {
        path: '',
        name: 'StoreListing',
        component: () => import('../views/consumer/StoreListing.vue')
      },
      {
        path: ':id',
        name: 'StoreDetail',
        component: () => import('../views/consumer/StoreDetail.vue')
      }
    ]
  },
  {
    path: '/customization',
    name: 'CustomizationStudio',
    component: () => import('../views/CustomizationStudio.vue')
  },
  {
    path: '/customization/:productId',
    name: 'CustomizationProduct',
    component: () => import('../views/CustomizationStudio.vue')
  },
  {
    path: '/customization/shared/:shareCode',
    name: 'SharedCustomization',
    component: () => import('../views/CustomizationStudio.vue')
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/About.vue')
  },
  {
    path: '/epitome-ai',
    name: 'EpitomeAI',
    component: () => import('../views/EpitomeAI.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { guest: true }
  },
  {
    path: '/merchant',
    component: () => import('../layouts/MerchantLayout.vue'),
    meta: { requiresAuth: true, requireRole: 'MERCHANT' },
    children: [
      {
        path: '',
        name: 'MerchantDashboard',
        component: () => import('../views/merchant/MerchantDashboard.vue')
      },
      {
        path: 'dashboard',
        redirect: { name: 'MerchantDashboard' }
      },
      {
        path: 'analytics',
        name: 'MerchantAnalytics',
        component: () => import('../views/merchant/Analytics.vue')
      },
      {
        path: 'products',
        name: 'MerchantProducts',
        component: () => import('../views/merchant/MerchantProducts.vue')
      },
      {
        path: 'explore',
        redirect: '/products'
      },
      {
        path: 'products/new',
        name: 'MerchantProductAdd',
        component: () => import('../views/merchant/ProductForm.vue')
      },
      {
        path: 'products/edit/:id',
        name: 'MerchantProductEdit',
        component: () => import('../views/merchant/ProductForm.vue')
      },
      {
        path: 'orders',
        name: 'MerchantOrders',
        component: () => import('../views/merchant/MerchantOrders.vue')
      },
      {
        path: 'orders/:id',
        name: 'MerchantOrderDetail',
        component: () => import('../views/merchant/OrderDetail.vue')
      },
      {
        path: 'notifications',
        name: 'MerchantNotifications',
        component: () => import('../views/merchant/MerchantNotifications.vue')
      },
      {
        path: 'inventory',
        name: 'MerchantInventory',
        component: () => import('../views/merchant/Inventory.vue')
      },
      {
        path: 'inventory/alerts',
        name: 'MerchantInventoryAlerts',
        component: () => import('../views/merchant/InventoryAlerts.vue')
      },
      {
        path: 'marketing',
        name: 'MerchantMarketing',
        component: () => import('../views/merchant/Marketing.vue')
      },
      {
        path: 'marketing/coupons',
        name: 'MerchantCoupons',
        component: () => import('../views/merchant/Coupons.vue')
      },
      {
        path: 'customers',
        name: 'MerchantCustomers',
        component: () => import('../views/merchant/Customers.vue')
      },
      {
        path: 'customers/groups',
        name: 'MerchantCustomerGroups',
        component: () => import('../views/merchant/CustomerGroups.vue')
      },
      {
        path: 'settings',
        name: 'MerchantSettings',
        component: () => import('../views/merchant/MerchantSettings.vue')
      },
      {
        path: 'profile',
        name: 'MerchantProfile',
        component: () => import('../views/merchant/MerchantProfile.vue')
      },
      {
        path: 'store-creation',
        name: 'StoreCreation',
        component: () => import('../views/merchant/StoreCreation.vue')
      },
      {
        path: 'settings/shipping',
        name: 'MerchantShippingSettings',
        component: () => import('../views/merchant/ShippingSettings.vue')
      },
      {
        path: 'settings/payment',
        name: 'MerchantPaymentSettings',
        component: () => import('../views/merchant/PaymentSettings.vue')
      },
      {
        path: 'settings/finance',
        name: 'MerchantFinance',
        component: () => import('../views/merchant/Finance.vue')
      }
    ]
  },
  {
    path: '/:username',
    component: () => import('../layouts/ConsumerLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'cart',
        name: 'UserCart',
        component: () => import('../views/consumer/ShoppingCart.vue')
      },
      {
        path: 'orders',
        name: 'UserOrders',
        component: () => import('../views/consumer/MyOrders.vue')
      },
      {
        path: 'assets',
        name: 'UserAssets',
        component: () => import('../views/consumer/MyAssets.vue')
      },
      {
        path: 'addresses',
        name: 'UserAddresses',
        component: () => import('../views/consumer/AddressManage.vue')
      },
      {
        path: 'notifications',
        name: 'UserNotifications',
        component: () => import('../views/consumer/NotificationCenter.vue')
      },
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('../views/Profile.vue')
      },
      {
        path: 'settings',
        name: 'UserSettings',
        component: () => import('../views/consumer/UserSettings.vue')
      },
      {
        path: 'help',
        name: 'UserHelpCenter',
        component: () => import('../views/consumer/HelpCenter.vue')
      },
      {
        path: 'explore',
        redirect: '/products'
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

setupRouterGuards(router)

export default router
