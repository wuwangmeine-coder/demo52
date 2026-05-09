<template>
  <section class="pricing-section">
    <!-- Card Container -->
    <div class="pricing-card">
      <!-- Decorative Top Line -->
      <div class="decorative-line"></div>

      <div class="pricing-content">

        <!-- Header -->
        <div class="header-section">
          <h1 class="title">Simple, Transparent Pricing</h1>
          <p class="subtitle">
            Choose the plan that fits your needs. Upgrade or downgrade at any time. No hidden fees.
          </p>
        </div>

        <!-- Billing Toggle -->
        <div class="billing-toggle-container">
          <span
            :class="['toggle-label', { active: !isAnnual }]"
            @click="setBilling(false)"
          >
            Monthly
          </span>
          <button
            class="toggle-button"
            :class="{ annual: isAnnual }"
            @click="toggleBilling"
            aria-label="Toggle billing period"
            type="button"
          >
            <div class="toggle-knob" :class="{ moved: isAnnual }"></div>
          </button>
          <div class="annual-label-group">
            <span
              :class="['toggle-label', { active: isAnnual }]"
              @click="setBilling(true)"
            >
              Annual
            </span>
            <span class="save-badge">Save 20%</span>
          </div>
        </div>

        <!-- Pricing Cards -->
        <div class="pricing-grid">

          <!-- Card 1: Starter -->
          <div class="plan-card starter">
            <div class="card-content">
              <div class="plan-header">
                <h3 class="plan-title">Starter</h3>
                <p class="plan-description">
                  Perfect for individuals and small projects just getting started.
                </p>
              </div>

              <div class="price-section">
                <div class="price-display">
                  <span class="price-amount">{{ isAnnual ? '$15' : '$19' }}</span>
                  <span class="price-period">/mo</span>
                </div>
                <p class="price-note">{{ isAnnual ? 'per user, billed annually' : 'per user, billed monthly' }}</p>
              </div>

              <a href="#" class="cta-button outline">
                Get Started
              </a>

              <div class="features-list">
                <p class="features-title">What's Included</p>
                <ul>
                  <li v-for="feature in starterFeatures" :key="feature">
                    <span class="check-icon">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#A87BFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                    <span>{{ feature }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Card 2: Professional (Recommended) -->
          <div class="plan-card professional">
            <!-- Recommended Badge -->
            <div class="recommended-badge">Most Popular</div>

            <div class="card-content">
              <div class="plan-header">
                <h3 class="plan-title">Professional</h3>
                <p class="plan-description">
                  For growing teams that need more power and flexibility.
                </p>
              </div>

              <div class="price-section">
                <div class="price-display">
                  <span class="price-amount">{{ isAnnual ? '$39' : '$49' }}</span>
                  <span class="price-period">/mo</span>
                </div>
                <p class="price-note">{{ isAnnual ? 'per user, billed annually' : 'per user, billed monthly' }}</p>
              </div>

              <a href="#" class="cta-button primary">
                Start Free Trial
              </a>

              <div class="features-list">
                <p class="features-title">What's Included</p>
                <ul>
                  <li v-for="feature in professionalFeatures" :key="feature">
                    <span class="check-icon">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#A87BFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                    <span>{{ feature }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Card 3: Enterprise -->
          <div class="plan-card enterprise">
            <div class="card-content">
              <div class="plan-header">
                <h3 class="plan-title">Enterprise</h3>
                <p class="plan-description">
                  For large organizations with advanced security and control needs.
                </p>
              </div>

              <div class="price-section">
                <div class="price-display">
                  <span class="price-amount">{{ isAnnual ? '$79' : '$99' }}</span>
                  <span class="price-period">/mo</span>
                </div>
                <p class="price-note">{{ isAnnual ? 'per user, billed annually' : 'per user, billed monthly' }}</p>
              </div>

              <a href="#" class="cta-button outline">
                Contact Sales
              </a>

              <div class="features-list">
                <p class="features-title">What's Included</p>
                <ul>
                  <li v-for="feature in enterpriseFeatures" :key="feature">
                    <span class="check-icon">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#A87BFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </span>
                    <span>{{ feature }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

        </div>

        <!-- Footer Note -->
        <div class="footer-note">
          <p>
            All plans include a <strong>14-day free trial</strong>. No credit card required.
            <a href="#" class="compare-link">Compare all features &rarr;</a>
          </p>
        </div>

      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const isAnnual = ref(false)

const toggleBilling = () => {
  isAnnual.value = !isAnnual.value
}

const setBilling = (value) => {
  isAnnual.value = value
}

const starterFeatures = [
  'Up to 5 projects',
  'Basic analytics',
  '1 GB storage',
  'Email support',
  'Community access'
]

const professionalFeatures = [
  'Unlimited projects',
  'Advanced analytics',
  '50 GB storage',
  'Priority support',
  'Custom integrations',
  'Team collaboration'
]

const enterpriseFeatures = [
  'Unlimited everything',
  'Custom analytics',
  '500 GB storage',
  'Dedicated support',
  'SSO & advanced security',
  'Custom SLA'
]
</script>

<style scoped>
.pricing-section {
  width: 100%;
  margin: 0 auto;
  padding: 48px 0;
}

@media (min-width: 768px) {
  .pricing-section {
    padding: 80px 0;
  }
}

.pricing-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(204, 195, 213, 0.3);
  overflow: hidden;
}

.decorative-line {
  height: 4px;
  width: 100%;
  background: linear-gradient(to right, #A87BFF, #D2BBFF);
}

.pricing-content {
  padding: 24px 32px;
}

@media (min-width: 768px) {
  .pricing-content {
    padding: 40px 48px;
  }
}

/* Header */
.header-section {
  margin-bottom: 48px;
  text-align: center;
}

.title {
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.02em;
  font-weight: 600;
  color: #131b2e;
  margin: 0 0 8px 0;
}

.subtitle {
  font-size: 18px;
  line-height: 1.6;
  color: #505f76;
  max-width: 42rem;
  margin: 0 auto;
}

/* Billing Toggle */
.billing-toggle-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 48px;
}

.toggle-label {
  font-size: 14px;
  line-height: 1;
  letter-spacing: 0.02em;
  font-weight: 600;
  color: #505f76;
  transition: color 0.3s ease;
  cursor: pointer;
  user-select: none;
}

.toggle-label.active {
  color: #131b2e;
}

.toggle-button {
  position: relative;
  width: 48px;
  height: 28px;
  border-radius: 9999px;
  background: #A87BFF;
  transition: background-color 0.3s ease;
  cursor: pointer;
  border: none;
  outline: none;
  padding: 0;
}

.toggle-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.toggle-knob.moved {
  transform: translateX(20px);
}

.annual-label-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.save-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 9999px;
  background: #ebddff;
  color: #5724aa;
  font-size: 12px;
  line-height: 1;
  letter-spacing: 0.04em;
  font-weight: 500;
}

/* Pricing Grid */
.pricing-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: start;
}

@media (min-width: 768px) {
  .pricing-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* Plan Cards */
.plan-card {
  background: #faf8ff;
  border-radius: 12px;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.plan-card.starter,
.plan-card.enterprise {
  border: 1px solid rgba(204, 195, 213, 0.5);
}

.plan-card.starter:hover,
.plan-card.enterprise:hover {
  box-shadow: 0 8px 30px -4px rgba(0, 0, 0, 0.08);
}

.plan-card.professional {
  border: 2px solid #A87BFF;
  box-shadow: 0 8px 30px -4px rgba(0, 0, 0, 0.08);
  position: relative;
}

@media (min-width: 768px) {
  .plan-card.professional {
    margin-top: -16px;
    margin-bottom: 16px;
  }
}

.recommended-badge {
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: inline-flex;
  align-items: center;
  padding: 4px 16px;
  border-radius: 9999px;
  background: #A87BFF;
  color: white;
  font-size: 12px;
  line-height: 1;
  letter-spacing: 0.04em;
  font-weight: 500;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-content {
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* Plan Header */
.plan-header {
  margin-bottom: 16px;
}

.plan-title {
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.01em;
  font-weight: 600;
  color: #131b2e;
  margin: 0 0 4px 0;
}

.plan-description {
  font-size: 14px;
  line-height: 1.5;
  color: #505f76;
  margin: 0;
}

/* Price Section */
.price-section {
  margin-bottom: 24px;
}

.price-display {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-amount {
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -0.02em;
  font-weight: 700;
  color: #131b2e;
}

.price-period {
  font-size: 16px;
  line-height: 1.5;
  color: #505f76;
}

.price-note {
  font-size: 12px;
  line-height: 1.4;
  color: #505f76;
  margin: 4px 0 0 0;
}

/* CTA Button */
.cta-button {
  display: block;
  width: 100%;
  text-align: center;
  font-size: 14px;
  line-height: 1;
  letter-spacing: 0.02em;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 8px;
  transition: all 0.3s ease;
  margin-bottom: 24px;
  text-decoration: none;
  cursor: pointer;
}

.cta-button.outline {
  background: transparent;
  border: 1px solid #A87BFF;
  color: #A87BFF;
}

.cta-button.outline:hover {
  background: #ebddff;
}

.cta-button.primary {
  background: #A87BFF;
  border: none;
  color: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.cta-button.primary:hover {
  background: #915ff2;
}

/* Features List */
.features-list {
  margin-top: auto;
}

.features-title {
  font-size: 12px;
  line-height: 1;
  letter-spacing: 0.04em;
  font-weight: 500;
  color: #131b2e;
  margin: 0 0 8px 0;
  text-transform: uppercase;
}

.features-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.features-list li {
  display: flex;
  align-items: start;
  gap: 8px;
  font-size: 14px;
  line-height: 1.5;
  color: #131b2e;
}

.check-icon {
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  background: #ebddff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}

/* Footer Note */
.footer-note {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid rgba(204, 195, 213, 0.5);
  text-align: center;
}

.footer-note p {
  font-size: 14px;
  line-height: 1.5;
  color: #505f76;
  margin: 0;
}

.footer-note strong {
  color: #131b2e;
  font-weight: 600;
}

.compare-link {
  color: #A87BFF;
  text-decoration: none;
  margin-left: 4px;
}

.compare-link:hover {
  text-decoration: underline;
}
</style>
