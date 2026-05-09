import api from '@/api'

const state = {
  faqCategories: [],
  faqs: [],
  contactInfo: {},
  loading: false,
  error: null
}

const getters = {
  faqCategories: state => state.faqCategories,
  faqs: state => state.faqs,
  contactInfo: state => state.contactInfo,
  loading: state => state.loading
}

const mutations = {
  SET_FAQ_CATEGORIES(state, categories) {
    state.faqCategories = categories
  },
  SET_FAQS(state, faqs) {
    state.faqs = faqs
  },
  SET_CONTACT_INFO(state, info) {
    state.contactInfo = info
  },
  SET_LOADING(state, status) {
    state.loading = status
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchHelpCenterData({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const mockData = {
        faqCategories: [
          { id: 'all', label: 'All Topics' },
          { id: 'orders', label: 'Orders & Shipping' },
          { id: 'payment', label: 'Payment & Refunds' },
          { id: 'account', label: 'Account & Security' },
          { id: 'products', label: 'Products & Returns' }
        ],
        faqs: [
          {
            id: 1,
            category: 'orders',
            question: 'How can I track my order?',
            answer: 'You can track your order by going to "My Orders" in your account dashboard. Click on the specific order and you\'ll see the tracking information including the courier company and tracking number. You can also click "Track Logistics" to see real-time updates on your shipment.'
          },
          {
            id: 2,
            category: 'orders',
            question: 'How long does shipping take?',
            answer: 'Standard shipping typically takes 5-7 business days within the continental US. Express shipping is available for 2-3 business days delivery. International shipping may take 10-14 business days depending on the destination. You\'ll receive an estimated delivery date at checkout.'
          },
          {
            id: 3,
            category: 'orders',
            question: 'Can I change or cancel my order?',
            answer: 'You can modify or cancel your order within 1 hour of placing it. Go to "My Orders" and click on the order you wish to change. If the order hasn\'t been processed yet, you\'ll see options to modify items or cancel. Once an order is shipped, it cannot be modified or cancelled.'
          },
          {
            id: 4,
            category: 'payment',
            question: 'What payment methods do you accept?',
            answer: 'We accept all major credit cards (Visa, MasterCard, American Express, Discover), PayPal, Apple Pay, Google Pay, and bank transfers. For some regions, we also support local payment methods like Alipay and WeChat Pay. All payments are processed securely through encrypted connections.'
          },
          {
            id: 5,
            category: 'payment',
            question: 'How do I get a refund?',
            answer: 'To request a refund, go to "My Orders", find the order containing the item you want to return, and click "Apply for Refund/Return". Select the items and reason for return. Once your return is approved and received, the refund will be processed within 5-7 business days to your original payment method.'
          },
          {
            id: 6,
            category: 'payment',
            question: 'When will I receive my refund?',
            answer: 'After we receive and inspect your returned item, refunds are typically processed within 3-5 business days. The refund will be credited to your original payment method. Depending on your bank, it may take an additional 5-10 business days for the refund to appear in your account.'
          },
          {
            id: 7,
            category: 'account',
            question: 'How do I reset my password?',
            answer: 'Click on "Forgot Password" on the login page. Enter your registered email address and we\'ll send you a password reset link. The link is valid for 24 hours. If you don\'t receive the email, check your spam folder or contact our support team.'
          },
          {
            id: 8,
            category: 'account',
            question: 'How do I update my account information?',
            answer: 'Log in to your account and go to "Account Settings" from the user menu. Here you can update your profile information, email address, phone number, and password. You can also manage your addresses and payment methods in the same section.'
          },
          {
            id: 9,
            category: 'account',
            question: 'Is my personal information secure?',
            answer: 'Yes, we take data security very seriously. All personal information is encrypted using industry-standard SSL technology. We never share your data with third parties without your consent. Our systems are regularly audited for security compliance. You can review our Privacy Policy for more details.'
          },
          {
            id: 10,
            category: 'products',
            question: 'What is your return policy?',
            answer: 'We offer a 30-day return policy for most items. Products must be unused, in original packaging, and in resalable condition. Some items like intimate apparel, swimwear, and personalized products are non-returnable for hygiene reasons. Return shipping is free for defective items.'
          },
          {
            id: 11,
            category: 'products',
            question: 'How do I know my size?',
            answer: 'Each product page has a detailed size chart. We recommend measuring yourself and comparing with the chart before ordering. If you\'re between sizes, we suggest sizing up. You can also check customer reviews for sizing feedback. If you need personalized advice, our customer service team can help.'
          },
          {
            id: 12,
            category: 'products',
            question: 'Are your products authentic?',
            answer: 'Yes, all products sold on our platform are 100% authentic. We source directly from brands and authorized distributors. Each product goes through our quality verification process. We offer a money-back guarantee if you receive any product that is not authentic.'
          }
        ],
        contactInfo: {
          phone: '+1 (800) 123-4567',
          email: 'support@epitome.com',
          hours: 'Mon-Fri: 9AM - 6PM EST',
          address: '123 Commerce Street, New York, NY 10001'
        }
      }
      
      commit('SET_FAQ_CATEGORIES', mockData.faqCategories)
      commit('SET_FAQS', mockData.faqs)
      commit('SET_CONTACT_INFO', mockData.contactInfo)
      
      return { success: true, data: mockData }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  },

  async submitTicket({ commit }, ticketForm) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800))
      console.log('Ticket submitted successfully in store:', ticketForm)
      
      return { success: true }
    } catch (error) {
      commit('SET_ERROR', error.message)
      return { success: false, message: error.message }
    } finally {
      commit('SET_LOADING', false)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}
