<template>
  <footer class="consumer-footer">
    <div class="footer-container">
      <div class="footer-main">
        <div class="footer-brand">
          <router-link to="/" class="brand-link">
            <img src="/photos/logo/logo-Epitome.png" alt="Epitome" class="brand-logo" />
            <span class="brand-name">Epitome</span>
          </router-link>
          <p class="brand-description">
            Your one-stop destination for quality products. We bring the best shopping experience right to your fingertips.
          </p>
          <div class="social-links">
            <a href="#" class="social-link" aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a href="#" class="social-link" aria-label="Twitter">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
              </svg>
            </a>
            <a href="#" class="social-link" aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a href="#" class="social-link" aria-label="YouTube">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="#fff" />
              </svg>
            </a>
          </div>
        </div>

        <div class="footer-links">
          <div class="link-group">
            <h4 class="link-title">Quick Links</h4>
            <ul class="link-list">
              <li><router-link to="/about" class="link-item">About Us</router-link></li>
              <li><router-link to="/contact" class="link-item">Contact</router-link></li>
              <li><router-link to="/help" class="link-item">Help Center</router-link></li>
              <li><router-link to="/terms" class="link-item">Terms of Service</router-link></li>
              <li><router-link to="/privacy" class="link-item">Privacy Policy</router-link></li>
            </ul>
          </div>

          <div class="link-group">
            <h4 class="link-title">Shopping</h4>
            <ul class="link-list">
              <li><router-link to="/products" class="link-item">All Products</router-link></li>
              <li><router-link to="/categories" class="link-item">Categories</router-link></li>
              <li><router-link to="/deals" class="link-item">Deals & Offers</router-link></li>
              <li><router-link to="/new-arrivals" class="link-item">New Arrivals</router-link></li>
              <li><router-link to="/bestsellers" class="link-item">Best Sellers</router-link></li>
            </ul>
          </div>

          <div class="link-group">
            <h4 class="link-title">Customer Service</h4>
            <ul class="link-list">
              <li><router-link to="/faq" class="link-item">FAQ</router-link></li>
              <li><router-link to="/shipping" class="link-item">Shipping Info</router-link></li>
              <li><router-link to="/returns" class="link-item">Returns & Exchanges</router-link></li>
              <li><router-link to="/track-order" class="link-item">Track Order</router-link></li>
              <li><router-link to="/support" class="link-item">Support</router-link></li>
            </ul>
          </div>

          <div class="link-group">
            <h4 class="link-title">My Account</h4>
            <ul class="link-list">
              <li><router-link to="/profile" class="link-item">My Profile</router-link></li>
              <li><router-link to="/orders" class="link-item">Order History</router-link></li>
              <li><router-link to="/wishlist" class="link-item">Wishlist</router-link></li>
              <li><router-link to="/addresses" class="link-item">Addresses</router-link></li>
              <li><router-link to="/settings" class="link-item">Settings</router-link></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-bottom-content">
          <p class="copyright">
            &copy; {{ currentYear }} Epitome. All rights reserved.
          </p>
          <div class="footer-bottom-links">
            <router-link to="/terms" class="bottom-link">Terms</router-link>
            <span class="separator">|</span>
            <router-link to="/privacy" class="bottom-link">Privacy</router-link>
            <span class="separator">|</span>
            <router-link to="/cookies" class="bottom-link">Cookies</router-link>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
.consumer-footer {
  background: #fafafa;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.footer-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 24px;
}

.footer-main {
  display: grid;
  grid-template-columns: 1.2fr 2fr;
  gap: 64px;
  padding: 48px 0;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.brand-logo {
  height: 32px;
  width: auto;
}

.brand-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
}

.brand-description {
  font-size: 0.875rem;
  line-height: 1.6;
  color: #666;
  max-width: 280px;
}

.social-links {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #f0f0f0;
  color: #666;
  transition: all 0.2s ease;
}

.social-link:hover {
  background: #A87BFF;
  color: #fff;
}

.social-link svg {
  width: 18px;
  height: 18px;
}

.footer-links {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
}

.link-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.link-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.link-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-item {
  font-size: 0.8125rem;
  color: #666;
  text-decoration: none;
  transition: color 0.2s;
}

.link-item:hover {
  color: #A87BFF;
}

.footer-bottom {
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  padding: 20px 0;
}

.footer-bottom-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.copyright {
  font-size: 0.8125rem;
  color: #999;
  margin: 0;
}

.footer-bottom-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bottom-link {
  font-size: 0.8125rem;
  color: #999;
  text-decoration: none;
  transition: color 0.2s;
}

.bottom-link:hover {
  color: #A87BFF;
}

.separator {
  color: #ddd;
  font-size: 0.75rem;
}

@media (max-width: 1024px) {
  .footer-main {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .footer-links {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .footer-container {
    padding: 0 16px;
  }

  .footer-main {
    padding: 32px 0;
    gap: 32px;
  }

  .footer-links {
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .footer-bottom-content {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .footer-links {
    grid-template-columns: 1fr;
  }
}
</style>
