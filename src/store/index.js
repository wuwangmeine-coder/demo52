import { createStore } from 'vuex'
import auth from './modules/auth'
import cart from './modules/cart'
import product from './modules/product'
import order from './modules/order'
import customer from './modules/customer'
import inventory from './modules/inventory'
import marketing from './modules/marketing'
import analytics from './modules/analytics'
import shipping from './modules/shipping'
import payments from './modules/payments'
import finance from './modules/finance'
import storeProfile from './modules/storeProfile'
import customerGroups from './modules/customerGroups'
import afterSales from './modules/afterSales'
import coupons from './modules/coupons'
import consumerAssets from './modules/consumerAssets'
import helpCenter from './modules/helpCenter'
import notifications from './modules/notifications'
import reviews from './modules/reviews'
import favorites from './modules/favorites'
import customization from './modules/customization'
import ui from './modules/ui'

const store = createStore({
  modules: {
    auth,
    product,
    order,
    cart,
    customer,
    inventory,
    marketing,
    analytics,
    shipping,
    payments,
    finance,
    storeProfile,
    customerGroups,
    afterSales,
    coupons,
    consumerAssets,
    helpCenter,
    notifications,
    reviews,
    favorites,
    customization,
    ui
  }
})

export default store
