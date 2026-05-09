<script setup lang="ts">
interface FooterLink {
  label: string
  href: string
}

interface FooterSection {
  title: string
  links: FooterLink[]
}

const footerSections: FooterSection[] = [
  {
    title: 'Products',
    links: [
      { label: 'EpitomeFiles Platform', href: '#' },
      { label: 'Epitome Creator', href: '#' },
      { label: 'Figma plugin', href: '#' },
      { label: 'Adobe After Effects plugin', href: '#' },
      { label: 'Epitome Editor', href: '#' },
      { label: 'EpitomeFiles Mobile App', href: '#' },
      { label: 'Free Animations', href: '#' },
      { label: 'Marketplace', href: '#' },
      { label: 'Hire Epitome Animators', href: '#' },
      { label: 'Explore Animations', href: '#' },
    ],
  },
  {
    title: 'Integrations & Tools',
    links: [
      { label: 'Webflow plugin', href: '#' },
      { label: 'Canva', href: '#' },
      { label: 'Preview Epitome Animation', href: '#' },
      { label: 'Web Player', href: '#' },
      { label: 'Prompt to Vector', href: '#' },
      { label: 'Raster to Vector', href: '#' },
      { label: 'SVG to Epitome', href: '#' },
      { label: 'Epitome to GIF', href: '#' },
      { label: 'Epitome to dotEpitome', href: '#' },
      { label: 'JSON Editor', href: '#' },
      { label: 'Optimize Epitome', href: '#' },
      { label: 'Open Source Libraries', href: '#' },
    ],
  },
  {
    title: 'Customers',
    links: [
      { label: 'Case Studies', href: '#' },
      { label: 'Use Cases', href: '#' },
      { label: 'Customer Stories', href: '#' },
      { label: 'Built with Epitome', href: '#' },
      { label: 'Why Motion?', href: '#' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Education', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'What is Epitome', href: '#' },
      { label: 'Forum', href: '#' },
      { label: 'FAQ & Support', href: '#' },
      { label: 'Epitome Lab', href: '#' },
      { label: 'Community', href: '#' },
      { label: 'Developer Portal', href: '#' },
      { label: 'Interactivity Guide', href: '#' },
      { label: 'EpitomeDocs', href: '#' },
      { label: 'Supported Features', href: '#' },
      { label: 'dotEpitome Runtimes', href: '#' },
      { label: 'AI features', href: '#' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'What is Epitome', href: '#' },
      { label: 'Feedback', href: '#' },
      { label: 'Press', href: '#' },
      { label: 'Meet the team', href: '#' },
      { label: 'Careers', href: '#' },
    ],
  },
  {
    title: 'Terms and Policies',
    links: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Security', href: '#' },
      { label: 'Terms and Conditions', href: '#' },
      { label: 'Terms of Sale', href: '#' },
      { label: 'Cookie Policy', href: '#' },
      { label: 'Community Guidelines', href: '#' },
      { label: 'Upload Guidelines', href: '#' },
    ],
  },
]

const socialLinks = [
  { icon: 'facebook', href: '#' },
  { icon: 'instagram', href: '#' },
  { icon: 'youtube', href: '#' },
  { icon: 'twitch', href: '#' },
]
</script>

<template>
  <footer class="footer">
    <div class="footer-container">
      <!-- CTA Section -->
      <div class="cta-section">
        <div class="cta-left">
          <h2 class="cta-title">
            The future of<br>interaction should be accessible
          </h2>
          <div class="cta-buttons">
            <a href="#" class="btn-enterprise">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
              For enterprise
            </a>
            <a href="#" class="btn-community">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              For community
            </a>
          </div>
        </div>
        <div class="cta-actions">
          <div class="app-badges">
            <span class="badge-label">EpitomeFiles for Apple Vision Pro</span>
            <div class="badge-icons">
              <a href="#" class="badge">
                <img src="/figma/image/screenshot_147648_383.png" alt="Shape" class="badge-icon" />
                <span>App Store</span>
              </a>
              <a href="#" class="badge">
                <img src="/figma/image/screenshot_147648_774.png" alt="g3042" class="badge-icon" />
                <span>Google Play</span>
              </a>
              <a href="#" class="badge">
                <img src="/figma/image/screenshot_147648_383.png" alt="Shape" class="badge-icon" />
                <span>Mac App Store</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Divider -->
      <div class="divider" />

      <!-- Links Section -->
      <div class="links-section">
        <div
          v-for="section in footerSections"
          :key="section.title"
          class="link-column"
        >
          <h3 class="column-title">{{ section.title }}</h3>
          <ul class="link-list">
            <li v-for="link in section.links" :key="link.label">
              <a
                :href="link.href"
                class="link-item"
              >{{ link.label }}</a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom Section -->
      <div class="bottom-section">
        <div class="brand">
          <div class="logo">
            <img src="/photos/logo/logo-Epitome-w.png" alt="EpitomeFiles" class="logo-icon" />
            <span class="logo-text">EpitomeFiles</span>
          </div>
          <p class="copyright">© 2025 Design Barn Inc.</p>
        </div>
        <div class="social-section">
          <div class="social-links">
            <a
              v-for="social in socialLinks"
              :key="social.icon"
              :href="social.href"
              class="social-link"
            >
              <img v-if="social.icon === 'facebook'" src="/figma/image/screenshot_147648_643.png" alt="Facebook" class="social-icon" />
              <img v-else-if="social.icon === 'instagram'" src="/figma/image/screenshot_147648_827.png" alt="Instagram" class="social-icon" />
              <img v-else-if="social.icon === 'youtube'" src="/figma/image/screenshot_147648_1659.png" alt="YouTube" class="social-icon" />
              <img v-else-if="social.icon === 'twitch'" src="/figma/image/screenshot_147648_1266.png" alt="Twitch" class="social-icon" />
            </a>
          </div>
          <p class="made-with">
            Made with <span class="heart">♥</span> from Turkey
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background-color: #0a0a0a;
  color: #ffffff;
  padding: 80px 0 40px;
}

.footer-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

/* CTA Section */
.cta-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 64px;
  gap: 48px;
}

.cta-left {
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex: 1;
}

.cta-title {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin: 0;
  color: #ffffff;
}

.cta-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 24px;
}

.cta-buttons {
  display: flex;
  gap: 12px;
}

.btn-enterprise,
.btn-community {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-enterprise {
  background-color: #1a1a1a;
  color: #ffffff;
  border: 1px solid #333;
}

.btn-enterprise:hover {
  background-color: #252525;
  border-color: #444;
}

.btn-community {
  background-color: transparent;
  color: #ffffff;
  border: 1px solid #444;
}

.btn-community:hover {
  background-color: #1a1a1a;
  border-color: #555;
}

.icon {
  width: 18px;
  height: 18px;
}

/* App Badges */
.app-badges {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.badge-label {
  font-size: 0.75rem;
  color: #888;
  display: flex;
  align-items: center;
  gap: 6px;
}

.badge-label::after {
  content: '↗';
  font-size: 0.625rem;
}

.badge-icons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background-color: #1a1a1a;
  border: 2px solid #ffffff;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #ffffff;
  text-decoration: none;
  transition: all 0.2s ease;
  min-width: 160px;
  justify-content: flex-start;
}

.badge:hover {
  background-color: #252525;
  border-color: #ffffff;
}

.badge-icon {
  width: 20px;
  height: 20px;
}

/* Divider */
.divider {
  height: 1px;
  background-color: #222;
  margin-bottom: 64px;
}

/* Links Section */
.links-section {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 32px;
  margin-bottom: 80px;
}

.link-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.column-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #ffffff;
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
  color: #888;
  text-decoration: none;
  transition: color 0.2s ease;
  line-height: 1.5;
}

.link-item:hover {
  color: #ffffff;
}

/* Bottom Section */
.bottom-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 32px;
  border-top: 1px solid #222;
}

.brand {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 24px;
  height: 24px;
  color: #ffffff;
}

.logo-text {
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
}

.copyright {
  font-size: 0.75rem;
  color: #666;
  margin: 0;
}

.social-section {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16px;
}

.social-links {
  display: flex;
  gap: 24px;
}

.social-link {
  color: #888;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.social-link:hover {
  color: #ffffff;
  transform: translateY(-2px);
}

.social-icon {
  width: 32px;
  height: 32px;
}

.made-with {
  font-size: 0.875rem;
  color: #888;
  margin: 0;
  font-weight: 500;
}

.heart {
  color: #e74c3c;
}

/* Responsive */
@media (max-width: 1024px) {
  .links-section {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .cta-section {
    flex-direction: column;
    gap: 32px;
  }

  .cta-title {
    font-size: 1.75rem;
  }

  .cta-actions {
    align-items: flex-start;
    width: 100%;
  }

  .app-badges {
    align-items: flex-start;
  }

  .links-section {
    grid-template-columns: repeat(2, 1fr);
  }

  .bottom-section {
    flex-direction: column;
    gap: 24px;
    align-items: flex-start;
  }

  .social-section {
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .cta-buttons {
    flex-direction: column;
    width: 100%;
  }

  .btn-enterprise,
  .btn-community {
    justify-content: center;
  }

  .badge-icons {
    flex-wrap: wrap;
  }

  .links-section {
    grid-template-columns: 1fr;
  }
}
</style>
