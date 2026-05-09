<template>
  <div class="about-page">
    <ConsumerHeader />
    
    <main class="main-content">
      <div class="container">
        <div class="about-hero">
          <h1 class="hero-title">About Epitome</h1>
          <p class="hero-subtitle">Your trusted destination for quality products and exceptional shopping experience</p>
        </div>
        
        <section class="about-section">
          <h2 class="section-title">Our Story</h2>
          <p class="section-text">
            Founded in 2020, Epitome has grown from a small startup to a leading e-commerce platform. 
            We believe in providing our customers with the best products at competitive prices, 
            backed by exceptional customer service.
          </p>
        </section>
        
        <section class="about-section">
          <h2 class="section-title">Our Mission</h2>
          <p class="section-text">
            To make quality products accessible to everyone, everywhere. We strive to create 
            a seamless shopping experience that combines convenience, trust, and value.
          </p>
        </section>
        
        <section class="about-section">
          <h2 class="section-title">Our Values</h2>
          <div class="values-grid">
            <div class="value-card">
              <div class="value-icon">🎯</div>
              <h3 class="value-title">Quality First</h3>
              <p class="value-text">We carefully curate products to ensure the highest quality standards.</p>
            </div>
            <div class="value-card">
              <div class="value-icon">🤝</div>
              <h3 class="value-title">Customer Trust</h3>
              <p class="value-text">Building lasting relationships through transparency and reliability.</p>
            </div>
            <div class="value-card">
              <div class="value-icon">⚡</div>
              <h3 class="value-title">Fast Delivery</h3>
              <p class="value-text">Quick and reliable shipping to get products to you faster.</p>
            </div>
            <div class="value-card">
              <div class="value-icon">💚</div>
              <h3 class="value-title">Sustainability</h3>
              <p class="value-text">Committed to environmentally responsible practices.</p>
            </div>
          </div>
        </section>
        
        <section class="about-section contact-section">
          <h2 class="section-title">Contact Us</h2>
          <div class="contact-info">
            <div class="contact-item">
              <span class="contact-label">Email:</span>
              <span class="contact-value">support@epitome.com</span>
            </div>
            <div class="contact-item">
              <span class="contact-label">Phone:</span>
              <span class="contact-value">+1 (800) 123-4567</span>
            </div>
            <div class="contact-item">
              <span class="contact-label">Address:</span>
              <span class="contact-value">123 Commerce Street, New York, NY 10001</span>
            </div>
          </div>
        </section>
      </div>
    </main>
    
    <ConsumerFooter />
  </div>
</template>

<script setup>
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'
</script>

<style scoped>
.about-page {
  min-height: 100vh;
  background: #fafafa;
}

.main-content {
  padding-top: 80px;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 24px;
}

.about-hero {
  text-align: center;
  margin-bottom: 48px;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.hero-subtitle {
  font-size: 1.125rem;
  color: #666;
  margin: 0;
}

.about-section {
  background: #fff;
  border-radius: 12px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.section-text {
  font-size: 1rem;
  line-height: 1.8;
  color: #555;
  margin: 0;
}

.values-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-top: 24px;
}

.value-card {
  padding: 24px;
  background: #fafafa;
  border-radius: 8px;
  text-align: center;
}

.value-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.value-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.value-text {
  font-size: 0.875rem;
  color: #666;
  margin: 0;
  line-height: 1.6;
}

.contact-section {
  text-align: center;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.contact-item {
  font-size: 1rem;
}

.contact-label {
  font-weight: 500;
  color: #333;
  margin-right: 8px;
}

.contact-value {
  color: #666;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 2rem;
  }
  
  .values-grid {
    grid-template-columns: 1fr;
  }
  
  .about-section {
    padding: 24px;
  }
}
</style>
