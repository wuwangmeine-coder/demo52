import { normalizeRole } from '@/utils/auth'

export function setupRouterGuards(router) {
  router.beforeEach(async (to, from, next) => {
    const store = (await import('@/store')).default
    
    const isAuthenticated = store.getters['auth/isAuthenticated']
    const userRole = normalizeRole(store.getters['auth/userRole'])
    
    if (to.meta.requiresAuth && !isAuthenticated) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
    
    if (to.meta.guest && isAuthenticated) {
      next({ name: 'Home' })
      return
    }
    
    if (to.meta.requireRole && normalizeRole(to.meta.requireRole) !== userRole) {
      next({ name: 'Home' })
      return
    }
    
    next()
  })
}
