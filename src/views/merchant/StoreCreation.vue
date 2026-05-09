<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

const router = useRouter();
const store = useStore();
const currentStep = ref(1);
const isSubmitting = ref(false);
const isLoading = ref(true);
const isCreatingAnother = ref(false);

const storeList = computed(() => store.getters['storeProfile/storeList'] || []);
const storeCount = computed(() => store.getters['storeProfile/storeCount'] || 0);
const hasStore = computed(() => storeCount.value > 0);
const canCreateMoreStores = computed(() => storeCount.value < 5);
const showCreatedPrompt = computed(() => hasStore.value && !isCreatingAnother.value);

onMounted(async () => {
  await store.dispatch('storeProfile/fetchStoreList');
  isLoading.value = false;
});

const stepData = [
  {
    title: 'Create Your Store',
    description: 'Set up your digital storefront to start selling.'
  },
  {
    title: 'Store Appearance',
    description: 'Define how your store looks and feels to your customers.'
  },
  {
    title: 'Store Verification',
    description: 'Verify your identity or business license to start selling.'
  }
];

const currentStepInfo = computed(() => stepData[currentStep.value - 1]);

const colors = ['#111827', '#3B82F6', '#10B981', '#A87BFF', '#EF4444', '#F59E0B'];

const form = reactive({
  name: '',
  subdomain: '',
  category: '',
  description: '',
  themeColor: '#111827',
  themeLayout: 'Modern Minimal',
  logoUrl: '',
  verificationUrl: ''
});

const resetForm = () => {
  form.name = '';
  form.subdomain = '';
  form.category = '';
  form.description = '';
  form.themeColor = '#111827';
  form.themeLayout = 'Modern Minimal';
  form.logoUrl = '';
  form.verificationUrl = '';
};

const selectColor = (color) => {
  form.themeColor = color;
};

const selectTheme = (theme) => {
  form.themeLayout = theme;
};

const logoFile = ref(null);
const verificationFile = ref(null);
const uploadingLogo = ref(false);
const uploadingVerification = ref(false);

const handleFileUpload = async (event, type) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('file', file);

  try {
    if (type === 'logo') {
      uploadingLogo.value = true;
      logoFile.value = file;
    } else {
      uploadingVerification.value = true;
      verificationFile.value = file;
    }

    const token = localStorage.getItem('token');
    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Do NOT set Content-Type to application/json, browser will set it to multipart/form-data with boundary automatically
      },
      body: formData
    });

    const result = await response.json();
    if (result.success) {
      if (type === 'logo') {
        form.logoUrl = result.data;
      } else {
        form.verificationUrl = result.data;
      }
    } else {
      alert(result.message || 'Upload failed');
    }
  } catch (error) {
    console.error('Upload error:', error);
    alert('Upload failed');
  } finally {
    if (type === 'logo') uploadingLogo.value = false;
    else uploadingVerification.value = false;
  }
};

const triggerLogoUpload = () => {
  document.getElementById('logoUpload').click();
};

const triggerVerificationUpload = () => {
  document.getElementById('verificationUpload').click();
};

const nextStep = () => {
  if (currentStep.value === 1) {
    if (!form.name || !form.subdomain || !form.category) {
      alert('Please fill in all required fields');
      return;
    }
  }
  if (currentStep.value < 3) {
    currentStep.value++;
  }
};

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  } else {
    router.push('/merchant/settings');
  }
};

const startCreatingAnotherStore = () => {
  if (!canCreateMoreStores.value) {
    alert('You can create up to 5 stores only.');
    return;
  }

  resetForm();
  currentStep.value = 1;
  isCreatingAnother.value = true;
};

const goToStoreList = () => {
  router.push('/merchant/settings?tab=stores');
};

const submitStore = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  
  try {
    const result = await store.dispatch('storeProfile/createStoreProfile', form);
    if (result.success) {
      await store.dispatch('storeProfile/fetchStoreList');
      resetForm();
      isCreatingAnother.value = false;
      currentStep.value = 1;
    } else {
      alert(result.message || 'Failed to create store');
    }
  } catch (error) {
    console.error('Submit error:', error);
    alert('Failed to create store');
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="bg-surface-container-low text-on-surface w-full flex font-body-md text-body-md" style="min-height: calc(100vh - 112px);">
    <!-- Main Content Canvas -->
    <main class="flex-1 flex items-center justify-center py-lg">
      
      <!-- Loading State -->
      <div v-if="isLoading" class="w-[768px] h-[570px] bg-white rounded-[12px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#ccc3d5] flex flex-col items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A87BFF]"></div>
        <p class="mt-4 text-[#505f76] font-medium">Checking store status...</p>
      </div>

            <!-- Show this if store is already created -->
      <div v-else-if="showCreatedPrompt" class="w-[768px] bg-white rounded-[12px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#ccc3d5] flex flex-col relative z-10 overflow-hidden font-inter">
        <div class="h-[4px] w-full shrink-0" style="background: linear-gradient(90deg, #A87BFF 0%, #D2BBFF 100%);"></div>
        <div class="flex flex-col items-center justify-center p-[64px_32px] gap-[24px] w-full">
          <div class="w-[96px] h-[96px] rounded-full bg-[#ebddff] flex items-center justify-center mb-2">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.2 29.2L31.3 15.1L28.5 12.3L17.2 23.6L11.5 17.9L8.7 20.7L17.2 29.2ZM20 40C17.2333 40 14.6333 39.475 12.2 38.425C9.76667 37.375 7.65 35.95 5.85 34.15C4.05 32.35 2.625 30.2333 1.575 27.8C0.525 25.3667 0 22.7667 0 20C0 17.2333 0.525 14.6333 1.575 12.2C2.625 9.76667 4.05 7.65 5.85 5.85C7.65 4.05 9.76667 2.625 12.2 1.575C14.6333 0.525 17.2333 0 20 0C22.7667 0 25.3667 0.525 27.8 1.575C30.2333 2.625 32.35 4.05 34.15 5.85C35.95 7.65 37.375 9.76667 38.425 12.2C39.475 14.6333 40 17.2333 40 20C40 22.7667 39.475 25.3667 38.425 27.8C37.375 30.2333 35.95 32.35 34.15 34.15C32.35 35.95 30.2333 37.375 27.8 38.425C25.3667 39.475 22.7667 40 20 40Z" fill="#A87BFF"/>
            </svg>
          </div>
          <div class="flex flex-col items-center gap-[8px] text-center">
            <h1 class="text-[#131b2e] text-[36px] font-semibold leading-[43px] tracking-[-0.72px] pb-[8px]">
              Congratulations! Your store is<br />ready.
            </h1>
            <p class="text-[#505f76] text-[16px] leading-[24px] max-w-[420px]">You already have {{ storeCount }} store<span v-if="storeCount > 1">s</span>. View your full list or continue creating until you reach the 5-store limit.</p>
          </div>
          <p class="text-[14px] leading-[20px] text-[#A87BFF] font-medium">{{ storeCount }}/5 stores created</p>
          <div class="flex items-center justify-center gap-[16px] mt-[16px] w-[576px] h-[40px]">
            <button @click="goToStoreList" class="bg-white border-[1px] border-solid border-[#A87BFF] hover:bg-[#f3efff] text-[#A87BFF] text-[14px] font-semibold px-[31px] py-[11px] rounded-lg transition-colors flex items-center justify-center whitespace-nowrap h-[40px]">
              View Store List
            </button>
            <button
              @click="startCreatingAnotherStore"
              :disabled="!canCreateMoreStores"
              class="bg-[#A87BFF] hover:bg-[#915ff2] disabled:bg-[#d6c7f8] disabled:cursor-not-allowed text-white text-[14px] font-semibold px-[32px] py-[12px] rounded-lg transition-colors flex items-center justify-center whitespace-nowrap h-[40px]"
            >
              Create Another Store
            </button>
          </div>
        </div>
      </div>

      <!-- Show store creation wizard if no store -->
      <template v-else>
        <!-- Step 1 & 2 Container -->
        <div v-if="currentStep < 3" class="w-[768px] bg-white rounded-xl shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#ccc3d44d] flex flex-col relative z-10 overflow-hidden font-inter">
          <!-- Decorative Top Line -->
          <div class="h-1 w-full shrink-0" style="background: linear-gradient(90deg, #A87BFF 0%, #D2BBFF 100%);"></div>
          
          <div class="flex flex-col p-[32px] gap-[32px]">
            <!-- Header -->
            <div class="flex flex-col gap-1">
              <div class="flex flex-col items-center text-center">
                <h1 class="text-[#121c2c] text-[24px] font-semibold leading-[32px] tracking-[-0.48px]">{{ currentStepInfo.title }}</h1>
              </div>
              <div class="flex flex-col items-center text-center">
                <p class="text-[#595f63] text-[14px] leading-[20px]">{{ currentStepInfo.description }}</p>
              </div>
            </div>

            <!-- Multi-Step Progress Bar -->
            <div class="flex items-center justify-between w-full">
              <!-- Step 1 -->
              <div class="flex flex-col items-center gap-2 flex-1">
                <div v-if="currentStep > 1" class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)]">
                  <span class="material-symbols-outlined text-[16px]" data-icon="check">check</span>
                </div>
                <div v-else class="w-8 h-8 rounded-full bg-[#A87BFF] shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)] flex items-center justify-center text-white text-[16px] font-semibold">1</div>
                <span class="text-[12px] font-medium tracking-[0.6px]" :class="currentStep === 1 ? 'text-[#A87BFF]' : 'text-[#A87BFF]'">Basic Info</span>
              </div>
              
              <!-- Connecting Line 1 -->
              <div class="flex-1 pb-6 px-1">
                <div class="h-[2px] w-full" :class="currentStep > 1 ? 'bg-[#A87BFF]' : 'bg-[#ccc3d4]'"></div>
              </div>
              
              <!-- Step 2 -->
              <div class="flex flex-col items-center gap-2 flex-1">
                <div v-if="currentStep > 2" class="w-8 h-8 rounded-full bg-[#A87BFF] text-white flex items-center justify-center shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)]">
                  <span class="material-symbols-outlined text-[16px]" data-icon="check">check</span>
                </div>
                <div v-else-if="currentStep === 2" class="w-8 h-8 rounded-full bg-[#A87BFF] shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)] flex items-center justify-center text-white text-[16px] font-semibold">2</div>
                <div v-else class="w-8 h-8 rounded-full bg-[#d9e3f9] border border-[#ccc3d480] flex items-center justify-center text-[#595f63] text-[16px] font-semibold">2</div>
                <span class="text-[12px] font-medium tracking-[0.6px]" :class="currentStep === 2 ? 'text-[#A87BFF]' : (currentStep > 2 ? 'text-[#A87BFF]' : 'text-[#595f63]')">Store Appearance</span>
              </div>
              
              <!-- Connecting Line 2 -->
              <div class="flex-1 pb-6 px-1">
                <div class="h-[2px] w-full" :class="currentStep > 2 ? 'bg-[#A87BFF]' : 'bg-[#ccc3d480]'"></div>
              </div>
              
              <!-- Step 3 -->
              <div class="flex flex-col items-center gap-2 flex-1">
                <div class="w-8 h-8 rounded-full bg-[#d9e3f9] border border-[#ccc3d480] flex items-center justify-center text-[#595f63] text-[16px] font-semibold">3</div>
                <span class="text-[12px] font-medium tracking-[0.6px] text-[#595f63]">Verification</span>
              </div>
            </div>

            <!-- Step 1 Content: Basic Info Form -->
            <div v-if="currentStep === 1" class="flex flex-col gap-[24px] w-full">
            <div class="flex flex-col md:flex-row gap-[24px] w-full">
              <!-- Field: Store Name -->
              <div class="flex flex-col gap-1 flex-1">
                <label class="text-[#121c2c] text-[12px] font-medium tracking-[0.6px]" for="storeName">Store Name *</label>
                <input v-model="form.name" class="w-full bg-[#f9f9ff] border border-[#ccc3d4] rounded-lg px-[16px] h-[48px] text-[14px] text-[#121c2c] focus:outline-none focus:border-[#A87BFF] focus:ring-1 focus:ring-[#A87BFF] placeholder:text-[#595f63] transition-colors" id="storeName" placeholder="e.g. Acme Supplies" type="text"/>
              </div>
              <!-- Field: Store Subdomain -->
              <div class="flex flex-col gap-1 flex-1">
                <label class="text-[#121c2c] text-[12px] font-medium tracking-[0.6px]" for="storeSubdomain">Store Subdomain *</label>
                <div class="flex w-full h-[48px] rounded-lg overflow-hidden border border-[#ccc3d4] focus-within:border-[#A87BFF] focus-within:ring-1 focus-within:ring-[#A87BFF] transition-colors">
                  <input v-model="form.subdomain" class="flex-1 bg-[#f9f9ff] border-none px-[16px] text-[14px] text-[#121c2c] focus:ring-0 placeholder:text-[#595f63]" id="storeSubdomain" placeholder="acmesupplies" type="text"/>
                  <div class="inline-flex items-center px-[16px] bg-[#d9e3f9] border-l border-[#ccc3d4]">
                    <span class="text-[#595f63] text-[14px]">.epitome.shop</span>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Field: Category Selection -->
            <div class="flex flex-col gap-1 w-full">
              <label class="text-[#121c2c] text-[12px] font-medium tracking-[0.6px]" for="storeCategory">Primary Category *</label>
              <div class="relative">
                <select v-model="form.category" class="w-full h-[48px] bg-[#f9f9ff] border border-[#ccc3d4] rounded-lg px-[16px] text-[14px] text-[#121c2c] appearance-none focus:outline-none focus:border-[#A87BFF] focus:ring-1 focus:ring-[#A87BFF] transition-colors cursor-pointer" id="storeCategory" :class="form.category === '' ? 'text-[#595f63]' : 'text-[#121c2c]'">
                  <option disabled value="">Select a category</option>
                  <option value="electronics">Electronics & Tech</option>
                  <option value="apparel">Apparel & Fashion</option>
                  <option value="home">Home & Garden</option>
                  <option value="digital">Digital Products</option>
                  <option value="other">Other</option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-[16px]">
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1L5 5L9 1" stroke="#595F63" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>
            </div>
            
            <!-- Field: Store Description -->
            <div class="flex flex-col gap-1 w-full">
              <div class="flex justify-between items-start">
                <label class="text-[#121c2c] text-[12px] font-medium tracking-[0.6px]" for="storeDescription">Store Description</label>
                <span class="text-[#595f63] text-[12px]">Optional</span>
              </div>
              <textarea v-model="form.description" class="w-full bg-[#f9f9ff] border border-[#ccc3d4] rounded-lg px-[16px] py-[12px] text-[14px] text-[#121c2c] focus:outline-none focus:border-[#A87BFF] focus:ring-1 focus:ring-[#A87BFF] placeholder:text-[#595f63] transition-colors resize-none h-[100px]" id="storeDescription" placeholder="Briefly describe what you sell to help customers understand your business..."></textarea>
            </div>

            <!-- Actions -->
            <div class="mt-[8px] pt-[23px] border-t border-[#ccc3d4] flex items-center justify-between w-full">
              <button @click="prevStep" class="inline-flex items-center gap-1 px-2 py-2 rounded-lg text-[#595f63] text-[14px] hover:bg-gray-50 transition-colors" type="button">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 6H1M1 6L6 11M1 6L6 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Back
              </button>
              <button @click="nextStep" class="inline-flex items-center gap-2 bg-[#A87BFF] hover:bg-[#915ff2] text-white text-[14px] font-medium px-[32px] py-[14px] rounded-lg shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] transition-colors" type="button">
                Continue 
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 6H11M11 6L6 1M11 6L6 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>

            <!-- Step 2 Content: Store Appearance -->
            <!-- Step 2 Content: Store Appearance -->
          <div v-else-if="currentStep === 2" class="flex flex-col gap-[48px] w-full">
            
            <!-- Store Logo -->
            <div class="flex flex-col gap-[7px] w-full">
              <div class="flex flex-col gap-1">
                <p class="text-[#131b2e] text-[14px] font-semibold tracking-[0.28px] leading-[14px]">Store Logo</p>
                <p class="text-[#505f76] text-[12px] leading-[17px]">Upload a high-resolution logo (PNG or SVG recommended).</p>
              </div>
              <input type="file" id="logoUpload" class="hidden" accept="image/*" @change="e => handleFileUpload(e, 'logo')">
              <div @click="triggerLogoUpload" class="flex flex-col items-center justify-center border-2 border-dashed border-[#ccc3d5] rounded-lg bg-[#faf8ff] py-[22px] px-[22px] gap-[16px] cursor-pointer hover:bg-[#f3efff] transition-colors relative overflow-hidden">
                
                <template v-if="uploadingLogo">
                  <div class="flex flex-col items-center gap-[3px]">
                    <p class="text-[16px] text-[#A87BFF] font-medium leading-[24px]">Uploading...</p>
                  </div>
                </template>
                <template v-else-if="form.logoUrl">
                  <img :src="form.logoUrl" alt="Store Logo" class="max-h-[100px] object-contain">
                  <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <span class="text-white font-medium">Change Logo</span>
                  </div>
                </template>
                <template v-else>
                  <div class="w-[48px] h-[48px] rounded-full bg-[#eaedff] flex items-center justify-center text-[#A87BFF]">
                    <span class="material-symbols-outlined text-[24px]" data-icon="cloud_upload">cloud_upload</span>
                  </div>
                  <div class="flex flex-col items-center gap-[3px]">
                    <p class="text-[16px] text-center leading-[24px]">
                      <span class="text-[#A87BFF] font-medium">Click to upload</span>
                      <span class="text-[#131b2e]"> or drag and drop</span>
                    </p>
                    <p class="text-[#505f76] text-[12px] leading-[17px]">SVG, PNG, JPG or GIF (max. 800x400px)</p>
                  </div>
                </template>
              </div>
            </div>
            
            <!-- Brand Color -->
            <div class="flex flex-col gap-[7px] w-full">
              <div class="flex flex-col gap-1">
                <p class="text-[#131b2e] text-[14px] font-semibold tracking-[0.28px] leading-[14px]">Brand Color</p>
                <p class="text-[#505f76] text-[12px] leading-[17px]">This color will be used for buttons, links, and accents.</p>
              </div>
              <div class="flex items-center gap-[16px] pt-[1px] flex-wrap">
                <button v-for="color in colors" :key="color" @click="selectColor(color)"
                        class="w-[40px] h-[40px] rounded-full flex items-center justify-center transition-all relative"
                        :style="{ backgroundColor: color }">
                  <!-- Selected Ring -->
                  <div v-if="form.themeColor === color" 
                       class="absolute inset-0 rounded-full shadow-[0px_0px_0px_2px_#ffffff,0px_0px_0px_4px_var(--tw-ring-color)]"
                       :style="{ '--tw-ring-color': color }"></div>
                  <!-- Check Icon -->
                  <span v-if="form.themeColor === color" class="material-symbols-outlined text-white text-[16px] relative z-10" data-icon="check">check</span>
                </button>
                
                <div class="px-[8px]">
                  <div class="w-[1px] h-[32px] bg-[#ccc3d5]"></div>
                </div>
                
                <div class="inline-flex items-center gap-[8px] border border-[#ccc3d5] rounded-lg bg-white py-[7px] px-[11px]">
                  <div class="w-[24px] h-[24px] rounded border border-[#ccc3d5]" :style="{ backgroundColor: form.themeColor }"></div>
                  <span class="text-[#131b2e] text-[14px] uppercase font-inter leading-[21px]">{{ form.themeColor }}</span>
                </div>
              </div>
            </div>
            
            <!-- Store Theme -->
            <div class="flex flex-col gap-[7px] w-full">
              <div class="flex flex-col gap-1">
                <p class="text-[#131b2e] text-[14px] font-semibold tracking-[0.28px] leading-[14px]">Store Theme</p>
                <p class="text-[#505f76] text-[12px] leading-[17px]">Choose a starting layout for your storefront.</p>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-[16px] pt-[1px]">
                
                <!-- Theme 1: Modern Minimal -->
                <div class="flex flex-col gap-[8px] cursor-pointer group" @click="selectTheme('Modern Minimal')">
                  <div class="relative h-[298px] rounded-lg transition-colors flex flex-col p-[16px]" 
                       :class="form.themeLayout === 'Modern Minimal' ? 'border-2 border-[#111827] bg-[#e2e7ff]/20' : 'border border-[#ccc3d5] hover:border-[#111827]'">
                    <div class="w-[95px] h-[16px] rounded-[4px] mb-[16px] transition-colors" :class="form.themeLayout === 'Modern Minimal' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    <div class="w-full h-[128px] rounded-[4px] mb-auto transition-colors" :class="form.themeLayout === 'Modern Minimal' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    <div class="flex justify-between gap-[8px] mt-[16px]">
                      <div class="flex-1 h-[72px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Modern Minimal' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                      <div class="flex-1 h-[72px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Modern Minimal' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    </div>
                    
                    <div v-if="form.themeLayout === 'Modern Minimal'" class="absolute top-[8px] right-[8px] w-[24px] h-[24px] rounded-full bg-[#111827] flex items-center justify-center text-white z-10 shadow-sm">
                      <span class="material-symbols-outlined text-[14px]" data-icon="check">check</span>
                    </div>
                  </div>
                  <div class="flex justify-center">
                    <span class="text-[14px] font-semibold tracking-[0.28px] leading-[14px] transition-colors" 
                          :class="form.themeLayout === 'Modern Minimal' ? 'text-[#131b2e]' : 'text-[#505f76] group-hover:text-[#131b2e]'">Modern Minimal</span>
                  </div>
                </div>
                
                <!-- Theme 2: Bold Editorial -->
                <div class="flex flex-col gap-[8px] cursor-pointer group" @click="selectTheme('Bold Editorial')">
                  <div class="relative h-[298px] rounded-lg transition-colors flex flex-col p-[16px]" 
                       :class="form.themeLayout === 'Bold Editorial' ? 'border-2 border-[#111827] bg-[#e2e7ff]/20' : 'border border-[#ccc3d5] hover:border-[#111827]'">
                    <div class="w-full h-[128px] rounded-[4px] mb-[16px] transition-colors" :class="form.themeLayout === 'Bold Editorial' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    <div class="w-[142px] h-[16px] rounded-[4px] mb-[8px] transition-colors" :class="form.themeLayout === 'Bold Editorial' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    <div class="w-[95px] h-[16px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Bold Editorial' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    
                    <div v-if="form.themeLayout === 'Bold Editorial'" class="absolute top-[8px] right-[8px] w-[24px] h-[24px] rounded-full bg-[#111827] flex items-center justify-center text-white z-10 shadow-sm">
                      <span class="material-symbols-outlined text-[14px]" data-icon="check">check</span>
                    </div>
                  </div>
                  <div class="flex justify-center">
                    <span class="text-[14px] font-semibold tracking-[0.28px] leading-[14px] transition-colors" 
                          :class="form.themeLayout === 'Bold Editorial' ? 'text-[#131b2e]' : 'text-[#505f76] group-hover:text-[#131b2e]'">Bold Editorial</span>
                  </div>
                </div>
                
                <!-- Theme 3: Grid Commerce -->
                <div class="flex flex-col gap-[8px] cursor-pointer group" @click="selectTheme('Grid Commerce')">
                  <div class="relative h-[298px] rounded-lg transition-colors p-[16px] flex flex-col" 
                       :class="form.themeLayout === 'Grid Commerce' ? 'border-2 border-[#111827] bg-[#e2e7ff]/20' : 'border border-[#ccc3d5] hover:border-[#111827]'">
                    <div class="flex justify-between items-center w-full mb-[16px]">
                      <div class="w-[32px] h-[16px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Grid Commerce' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                      <div class="w-[32px] h-[16px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Grid Commerce' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                    </div>
                    
                    <div class="flex justify-between w-full h-[232px]">
                      <div class="flex flex-col gap-[8px] w-[calc(50%-4px)]">
                        <div class="w-full h-[112px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Grid Commerce' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                        <div class="w-full h-[112px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Grid Commerce' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                      </div>
                      <div class="flex flex-col gap-[8px] w-[calc(50%-4px)]">
                        <div class="w-full h-[112px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Grid Commerce' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                        <div class="w-full h-[112px] rounded-[4px] transition-colors" :class="form.themeLayout === 'Grid Commerce' ? 'bg-[#d2d6ea]' : 'bg-[#eaedff]'"></div>
                      </div>
                    </div>
                    
                    <div v-if="form.themeLayout === 'Grid Commerce'" class="absolute top-[8px] right-[8px] w-[24px] h-[24px] rounded-full bg-[#111827] flex items-center justify-center text-white z-10 shadow-sm">
                      <span class="material-symbols-outlined text-[14px]" data-icon="check">check</span>
                    </div>
                  </div>
                  <div class="flex justify-center">
                    <span class="text-[14px] font-semibold tracking-[0.28px] leading-[14px] transition-colors" 
                          :class="form.themeLayout === 'Grid Commerce' ? 'text-[#131b2e]' : 'text-[#505f76] group-hover:text-[#131b2e]'">Grid Commerce</span>
                  </div>
                </div>
                
              </div>
            </div>

            <!-- Actions -->
            <div class="mt-[8px] pt-[23px] border-t border-[#ccc3d5] flex items-center justify-between w-full">
              <button @click="prevStep" class="inline-flex items-center gap-[8px] px-2 py-2 rounded-lg text-[#505f76] text-[14px] font-semibold hover:bg-gray-50 transition-colors" type="button">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 6H1M1 6L6 11M1 6L6 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Back
              </button>
              <button @click="nextStep" class="inline-flex items-center gap-[8px] bg-[#A87BFF] hover:bg-[#915ff2] text-white text-[14px] font-semibold px-[24px] h-[48px] rounded-lg shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] transition-colors" type="button">
                Continue 
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 6H11M11 6L6 1M11 6L6 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
          </div>
        </div>

        <!-- Step 3 Container (Exact Match) -->
        <div v-else-if="currentStep === 3" class="w-[768px] h-[570px] bg-white rounded-[12px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#ccc3d5] flex flex-col relative z-10 overflow-hidden font-inter">
          <!-- Decorative Top Line -->
          <div class="h-[4px] w-full shrink-0" style="background: linear-gradient(90deg, #A87BFF 0%, #D2BBFF 100%);"></div>
          
          <div class="flex flex-col p-[31px_32px_32px] gap-[32px] w-full h-full">
            <!-- Step 3 Header -->
            <div class="flex flex-col gap-[4px] items-center w-full">
              <h1 class="text-[#131b2e] text-[36px] font-semibold leading-[43px] tracking-[-0.72px]">Store Verification</h1>
              <p class="text-[#505f76] text-[16px] leading-[24px]">Verify your identity or business license to start selling.</p>
            </div>

            <!-- Step 3 Progress Bar -->
            <div class="flex items-center justify-between w-full px-[10px]">
              <!-- Step 1 Completed -->
              <div class="flex flex-col items-center gap-[8px] flex-1">
                <div class="w-[32px] h-[32px] rounded-full bg-[#A87BFF] shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)] flex items-center justify-center">
                  <svg width="11" height="8" viewBox="0 0 11 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 4L4 7L10 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <span class="text-[#A87BFF] text-[12px] font-medium tracking-[0.48px] leading-[12px]">Basic Info</span>
              </div>
              <!-- Connecting Line 1 -->
              <div class="flex-1 px-[4px] pb-[20px]">
                <div class="h-[2px] w-full bg-[#ccc3d5]"></div>
              </div>
              <!-- Step 2 Completed -->
              <div class="flex flex-col items-center gap-[8px] flex-1">
                <div class="w-[32px] h-[32px] rounded-full bg-[#A87BFF] shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)] flex items-center justify-center">
                  <svg width="11" height="8" viewBox="0 0 11 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 4L4 7L10 1" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <span class="text-[#A87BFF] text-[12px] font-medium tracking-[0.48px] leading-[12px]">Store Appearance</span>
              </div>
              <!-- Connecting Line 2 -->
              <div class="flex-1 px-[4px] pb-[20px]">
                <div class="h-[2px] w-full bg-[#ccc3d5]"></div>
              </div>
              <!-- Step 3 Active -->
              <div class="flex flex-col items-center gap-[8px] flex-1">
                <div class="w-[32px] h-[32px] rounded-full bg-[#A87BFF] shadow-[0px_1px_2px_0px_rgba(168,123,255,0.2)] flex items-center justify-center">
                  <span class="text-white text-[16px] font-semibold leading-[24px]">3</span>
                </div>
                <span class="text-[#131b2e] text-[12px] font-semibold tracking-[0.48px] leading-[12px]">Verification</span>
              </div>
            </div>

            <!-- Step 3 Form Area -->
            <div class="flex flex-col gap-[8px] w-full mt-[10px]">
              <p class="text-[#131b2e] text-[14px] font-semibold tracking-[0.28px] leading-[14px]">Business License / ID Verification</p>
              
              <!-- Upload Area -->
              <input type="file" id="verificationUpload" class="hidden" accept=".pdf,image/*" @change="e => handleFileUpload(e, 'verification')">
              <div @click="triggerVerificationUpload" class="flex flex-col items-center justify-center border-2 border-dashed border-[#ccc3d5] rounded-lg bg-[#faf8ff] py-[22px] px-[22px] gap-[16px] cursor-pointer hover:bg-[#f3efff] transition-colors relative overflow-hidden">
                <template v-if="uploadingVerification">
                  <div class="flex flex-col items-center gap-[3px]">
                    <p class="text-[16px] text-[#A87BFF] font-medium leading-[24px]">Uploading...</p>
                  </div>
                </template>
                <template v-else-if="form.verificationUrl">
                  <div class="flex items-center gap-[8px]">
                    <span class="material-symbols-outlined text-[#10B981] text-[32px]" data-icon="task">task</span>
                    <div class="flex flex-col">
                      <p class="text-[#131b2e] font-medium text-[14px]">Document Uploaded</p>
                      <p class="text-[#505f76] text-[12px]">Click to change</p>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <div class="w-[48px] h-[48px] rounded-full bg-[#eaedff] flex items-center justify-center text-[#A87BFF]">
                    <svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10 0H2C0.9 0 0.01 0.9 0.01 2L0 18C0 19.1 0.89 20 1.99 20H14C15.1 20 16 19.1 16 18V6L10 0ZM14 18H2V2H9V7H14V18ZM4 15H12V17H4V15ZM4 11H12V13H4V11ZM4 7H8V9H4V7Z" fill="#A87BFF"/>
                    </svg>
                  </div>
                  <div class="flex flex-col items-center gap-[3px]">
                    <p class="text-[16px] text-center leading-[24px]">
                      <span class="text-[#A87BFF] font-medium">Click to upload</span>
                      <span class="text-[#131b2e]"> or drag and drop</span>
                    </p>
                    <p class="text-[#505f76] text-[12px] leading-[17px]">SVG, PNG, JPG or PDF (max. 10MB)</p>
                  </div>
                </template>
              </div>

              <!-- Privacy Policy Notice -->
              <div class="flex items-center justify-center gap-[10px] mt-[8px]">
                <svg width="9" height="12" viewBox="0 0 9 12" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0">
                  <path d="M7 4.5V3.5C7 2.57174 6.63125 1.6815 5.97487 1.02513C5.3185 0.368749 4.42826 0 3.5 0C2.57174 0 1.6815 0.368749 1.02513 1.02513C0.368749 1.6815 0 2.57174 0 3.5V4.5H7ZM8.5 4.5C8.77609 4.5 9.04087 4.6096 9.23604 4.80477C9.43121 4.99994 9.5 5.26472 9.5 5.54082V10.9592C9.5 11.2353 9.43121 11.5001 9.23604 11.6952C9.04087 11.8904 8.77609 12 8.5 12H-1.5C-1.77609 12 -2.04087 11.8904 -2.23604 11.6952C-2.43121 11.5001 -2.5 11.2353 -2.5 10.9592V5.54082C-2.5 5.26472 -2.43121 4.99994 -2.23604 4.80477C-2.04087 4.6096 -1.77609 4.5 -1.5 4.5H8.5Z" fill="#505F76" transform="translate(1.5)"/>
                </svg>
                <p class="text-[#505f76] text-[12px] leading-[17px] text-center">
                  Your data is securely encrypted and used solely for identity verification according to our Privacy Policy.
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="mt-auto pt-[23px] border-t border-[#ccc3d5] flex items-center justify-between w-full">
              <button @click="prevStep" class="inline-flex items-center gap-[8px] px-2 py-2 rounded-lg text-[#505f76] text-[14px] font-semibold hover:bg-gray-50 transition-colors" type="button">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11 6H1M1 6L6 11M1 6L6 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Back
              </button>
              <button @click="submitStore" class="inline-flex items-center gap-[8px] bg-[#A87BFF] hover:bg-[#915ff2] text-white text-[14px] font-semibold px-[24px] h-[48px] rounded-lg shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] transition-colors" type="button">
                Submit for Review
                <svg width="14" height="12" viewBox="0 0 14 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.707 5.293L8.707 0.293C8.518 0.104 8.264 0 8 0C7.736 0 7.482 0.104 7.293 0.293C6.902 0.684 6.902 1.316 7.293 1.707L10.586 5H1C0.448 5 0 5.448 0 6C0 6.552 0.448 7 1 7H10.586L7.293 10.293C6.902 10.684 6.902 11.316 7.293 11.707C7.488 11.902 7.744 12 8 12C8.256 12 8.512 11.902 8.707 11.707L13.707 6.707C14.098 6.316 14.098 5.684 13.707 5.293Z" fill="currentColor"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </template>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');

.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
.icon-fill {
  font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}

.shadow-soft {
  box-shadow: 0 4px 20px -2px rgba(0,0,0,0.05);
}
</style>
