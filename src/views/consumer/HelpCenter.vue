<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import ConsumerHeader from '@/components/layout/ConsumerHeader.vue'
import ConsumerFooter from '@/components/layout/ConsumerFooter.vue'

const store = useStore()
const router = useRouter()

onMounted(() => {
  store.dispatch('helpCenter/fetchHelpCenterData')
})

const searchQuery = ref('')
const activeCategory = ref('all')
const expandedFaq = ref(null)

const faqCategories = computed(() => store.getters['helpCenter/faqCategories'] || [])
const faqs = computed(() => store.getters['helpCenter/faqs'] || [])
const contactInfo = computed(() => store.getters['helpCenter/contactInfo'] || {})

const filteredFaqs = computed(() => {
  let result = faqs.value
  
  if (activeCategory.value !== 'all') {
    result = result.filter(faq => faq.category === activeCategory.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(faq => 
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query)
    )
  }
  
  return result
})

const ticketForm = ref({
  subject: '',
  category: '',
  message: '',
  email: ''
})

const showTicketForm = ref(false)
const ticketSubmitted = ref(false)

const toggleFaq = (id) => {
  expandedFaq.value = expandedFaq.value === id ? null : id
}

const submitTicket = async () => {
  const result = await store.dispatch('helpCenter/submitTicket', ticketForm.value)
  if (result.success) {
    ticketSubmitted.value = true
    setTimeout(() => {
      showTicketForm.value = false
      ticketSubmitted.value = false
      ticketForm.value = { subject: '', category: '', message: '', email: '' }
    }, 3000)
  }
}

const startChat = () => {
  console.log('Starting live chat...')
}
</script>

<template>
  <div class="help-center-page">
    <ConsumerHeader />

    <main class="main-content">
      <div class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">How can we help you?</h1>
          <p class="hero-subtitle">Search our knowledge base or browse categories below</p>
          <div class="search-wrapper">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search for help..."
              class="hero-search"
            />
          </div>
        </div>
      </div>

      <div class="container">
        <div class="content-grid">
          <div class="faq-section">
            <div class="section-header">
              <h2 class="section-title">Frequently Asked Questions</h2>
              <div class="category-tabs">
                <button
                  v-for="cat in faqCategories"
                  :key="cat.id"
                  class="category-tab"
                  :class="{ active: activeCategory === cat.id }"
                  @click="activeCategory = cat.id"
                >
                  {{ cat.label }}
                </button>
              </div>
            </div>

            <div class="faq-list">
              <div
                v-for="faq in filteredFaqs"
                :key="faq.id"
                class="faq-item"
                :class="{ expanded: expandedFaq === faq.id }"
              >
                <button class="faq-question" @click="toggleFaq(faq.id)">
                  <span class="question-text">{{ faq.question }}</span>
                  <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div class="faq-answer">
                  <p>{{ faq.answer }}</p>
                </div>
              </div>

              <div v-if="filteredFaqs.length === 0" class="no-results">
                <svg class="no-results-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <p>No FAQs found matching your search</p>
                <button class="clear-btn" @click="searchQuery = ''">Clear Search</button>
              </div>
            </div>
          </div>

          <aside class="sidebar">
            <div class="contact-card">
              <h3 class="card-title">Contact Us</h3>
              <p class="card-description">Can't find what you're looking for? Our support team is here to help.</p>
              
              <button class="chat-btn" @click="startChat">
                <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Start Live Chat
              </button>

              <div class="contact-details">
                <div class="contact-item">
                  <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <div class="contact-info">
                    <span class="contact-label">Phone</span>
                    <span class="contact-value">{{ contactInfo.phone }}</span>
                    <span class="contact-hours">{{ contactInfo.hours }}</span>
                  </div>
                </div>

                <div class="contact-item">
                  <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div class="contact-info">
                    <span class="contact-label">Email</span>
                    <span class="contact-value">{{ contactInfo.email }}</span>
                  </div>
                </div>

                <div class="contact-item">
                  <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <div class="contact-info">
                    <span class="contact-label">Address</span>
                    <span class="contact-value">{{ contactInfo.address }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="ticket-card">
              <h3 class="card-title">Submit a Ticket</h3>
              <p class="card-description">For complex issues, submit a support ticket and we'll get back to you within 24 hours.</p>
              
              <button v-if="!showTicketForm" class="ticket-btn" @click="showTicketForm = true">
                <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Create New Ticket
              </button>

              <form v-else class="ticket-form" @submit.prevent="submitTicket">
                <div v-if="ticketSubmitted" class="success-message">
                  <svg class="success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Ticket submitted successfully!</span>
                </div>
                <template v-else>
                  <div class="form-group">
                    <label>Your Email</label>
                    <input v-model="ticketForm.email" type="email" required placeholder="Enter your email" />
                  </div>
                  <div class="form-group">
                    <label>Category</label>
                    <select v-model="ticketForm.category" required>
                      <option value="">Select a category</option>
                      <option value="orders">Orders & Shipping</option>
                      <option value="payment">Payment & Refunds</option>
                      <option value="account">Account & Security</option>
                      <option value="products">Products & Returns</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>Subject</label>
                    <input v-model="ticketForm.subject" type="text" required placeholder="Brief description of your issue" />
                  </div>
                  <div class="form-group">
                    <label>Message</label>
                    <textarea v-model="ticketForm.message" required placeholder="Describe your issue in detail..." rows="4"></textarea>
                  </div>
                  <div class="form-actions">
                    <button type="button" class="cancel-btn" @click="showTicketForm = false">Cancel</button>
                    <button type="submit" class="submit-btn">Submit Ticket</button>
                  </div>
                </template>
              </form>
            </div>

            <div class="quick-links-card">
              <h3 class="card-title">Quick Links</h3>
              <div class="quick-links">
                <router-link to="/user/orders" class="quick-link">
                  <svg class="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Track My Order
                </router-link>
                <router-link to="/user/addresses" class="quick-link">
                  <svg class="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Manage Addresses
                </router-link>
                <router-link to="/user/assets" class="quick-link">
                  <svg class="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  My Coupons
                </router-link>
                <router-link to="/user/profile" class="quick-link">
                  <svg class="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Account Settings
                </router-link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <ConsumerFooter />
  </div>
</template>

<style scoped>
.help-center-page {
  min-height: 100vh;
  background: #fafafa;
}

.main-content {
  padding-top: 80px;
}

.hero-section {
  background: linear-gradient(135deg, #A87BFF 0%, #9B6BFF 100%);
  padding: 60px 24px;
  text-align: center;
}

.hero-content {
  max-width: 600px;
  margin: 0 auto;
}

.hero-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: #fff;
  margin: 0 0 12px 0;
}

.hero-subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 32px 0;
}

.search-wrapper {
  position: relative;
  max-width: 500px;
  margin: 0 auto;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: #999;
}

.hero-search {
  width: 100%;
  padding: 16px 16px 16px 48px;
  font-size: 1rem;
  color: #333;
  background: #fff;
  border: none;
  border-radius: 12px;
  outline: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.hero-search::placeholder {
  color: #999;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 32px;
}

.faq-section {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 16px 0;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-tab {
  padding: 8px 16px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
  background: #f5f5f5;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.category-tab:hover {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.category-tab.active {
  background: #A87BFF;
  color: #fff;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.faq-item {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s ease;
}

.faq-item.expanded {
  border-color: #A87BFF;
  box-shadow: 0 2px 8px rgba(168, 123, 255, 0.15);
}

.faq-question {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 16px;
  font-size: 0.9375rem;
  font-weight: 500;
  color: #333;
  background: #fff;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
}

.faq-question:hover {
  background: #fafafa;
}

.faq-item.expanded .faq-question {
  color: #A87BFF;
}

.question-text {
  flex: 1;
  padding-right: 16px;
}

.chevron-icon {
  width: 20px;
  height: 20px;
  color: #999;
  transition: transform 0.2s ease;
}

.faq-item.expanded .chevron-icon {
  transform: rotate(180deg);
  color: #A87BFF;
}

.faq-answer {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.faq-item.expanded .faq-answer {
  max-height: 500px;
}

.faq-answer p {
  padding: 0 16px 16px;
  font-size: 0.875rem;
  line-height: 1.7;
  color: #666;
  margin: 0;
}

.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  text-align: center;
}

.no-results-icon {
  width: 48px;
  height: 48px;
  color: #ddd;
  margin-bottom: 16px;
}

.no-results p {
  font-size: 0.9375rem;
  color: #999;
  margin: 0 0 16px 0;
}

.clear-btn {
  padding: 8px 20px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #A87BFF;
  background: rgba(168, 123, 255, 0.1);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.clear-btn:hover {
  background: rgba(168, 123, 255, 0.2);
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.contact-card,
.ticket-card,
.quick-links-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.card-description {
  font-size: 0.8125rem;
  color: #666;
  margin: 0 0 20px 0;
  line-height: 1.5;
}

.chat-btn,
.ticket-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 12px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #fff;
  background: #A87BFF;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 20px;
}

.chat-btn:hover,
.ticket-btn:hover {
  background: #9668e8;
  transform: translateY(-1px);
}

.btn-icon {
  width: 20px;
  height: 20px;
}

.contact-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-item {
  display: flex;
  gap: 12px;
}

.contact-icon {
  width: 20px;
  height: 20px;
  color: #A87BFF;
  flex-shrink: 0;
  margin-top: 2px;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-label {
  font-size: 0.6875rem;
  font-weight: 500;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.contact-value {
  font-size: 0.875rem;
  color: #333;
}

.contact-hours {
  font-size: 0.75rem;
  color: #999;
}

.ticket-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 12px;
  font-size: 0.875rem;
  color: #333;
  background: #fafafa;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  outline: none;
  transition: all 0.2s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #A87BFF;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(168, 123, 255, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

.form-actions {
  display: flex;
  gap: 12px;
}

.cancel-btn,
.submit-btn {
  flex: 1;
  padding: 10px;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn {
  color: #666;
  background: #f5f5f5;
  border: 1px solid #e5e5e5;
}

.cancel-btn:hover {
  background: #eee;
}

.submit-btn {
  color: #fff;
  background: #A87BFF;
  border: none;
}

.submit-btn:hover {
  background: #9668e8;
}

.success-message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  background: #d1fae5;
  color: #065f46;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
}

.success-icon {
  width: 20px;
  height: 20px;
}

.quick-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  font-size: 0.875rem;
  color: #333;
  text-decoration: none;
  background: #fafafa;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.quick-link:hover {
  background: rgba(168, 123, 255, 0.1);
  color: #A87BFF;
}

.link-icon {
  width: 18px;
  height: 18px;
  color: #A87BFF;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .hero-section {
    padding: 40px 16px;
  }

  .hero-title {
    font-size: 1.75rem;
  }

  .container {
    padding: 24px 16px;
  }

  .sidebar {
    grid-template-columns: 1fr;
  }

  .category-tabs {
    overflow-x: auto;
    padding-bottom: 8px;
    flex-wrap: nowrap;
  }

  .category-tab {
    white-space: nowrap;
  }
}

@media (max-width: 480px) {
  .hero-title {
    font-size: 1.5rem;
  }

  .faq-section {
    padding: 16px;
  }

  .contact-card,
  .ticket-card,
  .quick-links-card {
    padding: 16px;
  }

  .form-actions {
    flex-direction: column;
  }
}
</style>
