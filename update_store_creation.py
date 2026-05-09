import re

with open(r'd:\demo5\src\views\merchant\StoreCreation.vue', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Replace the hasStore block
new_hasStore = """      <!-- Show this if store is already created -->
      <div v-else-if="hasStore" class="w-[768px] bg-white rounded-[12px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.05)] border border-[#ccc3d5] flex flex-col relative z-10 overflow-hidden font-inter">
        <div class="h-[4px] w-full shrink-0" style="background: linear-gradient(90deg, #A87BFF 0%, #D2BBFF 100%);"></div>
        <div class="flex flex-col items-center justify-center p-[64px_32px] gap-[24px] w-full">
          <div class="w-[80px] h-[80px] rounded-full bg-[#eaedff] flex items-center justify-center text-[#A87BFF] mb-2">
            <span class="material-symbols-outlined text-[40px]" data-icon="storefront">storefront</span>
          </div>
          <div class="flex flex-col items-center gap-[8px] text-center">
            <h1 class="text-[#131b2e] text-[28px] font-semibold leading-[36px]">Store Already Created</h1>
            <p class="text-[#505f76] text-[16px] leading-[24px] max-w-[420px]">You have already set up your store. You can manage your store details, appearance, and settings from the Store Settings page.</p>
          </div>
          <div class="flex gap-[16px] mt-[16px]">
            <button @click="router.push('/merchant/settings')" class="bg-[#A87BFF] hover:bg-[#915ff2] text-white text-[14px] font-semibold px-[24px] h-[48px] rounded-lg shadow-sm transition-colors">
              Go to Store Settings
            </button>
            <button @click="router.push('/merchant/dashboard')" class="bg-white border border-[#ccc3d5] hover:bg-gray-50 text-[#505f76] text-[14px] font-semibold px-[24px] h-[48px] rounded-lg shadow-sm transition-colors">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>"""

# Find the block to replace
start_idx = content.find('<!-- Show this if store is already created -->')
end_idx = content.find('<!-- Show store creation wizard if no store -->')
content = content[:start_idx] + new_hasStore + '\n\n      ' + content[end_idx:]

# 2. Modify the v-else block to split currentStep < 3 and currentStep === 3
v_else_start = content.find('<!-- Show store creation wizard if no store -->')
v_else_end = content.find('</main>')

# We will completely rewrite the template inside <main> after hasStore
new_v_else = """<!-- Show store creation wizard if no store -->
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
            __STEP_1_CONTENT__

            <!-- Step 2 Content: Store Appearance -->
            __STEP_2_CONTENT__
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
      </template>"""

# Extract step 1 and step 2 from the original content
step1_match = re.search(r'(<div v-if="currentStep === 1" class="flex flex-col gap-\[24px\] w-full">.*?)(?=<!-- Step 2 Content: Store Appearance -->)', content, re.DOTALL)
step2_match = re.search(r'(<!-- Step 2 Content: Store Appearance -->.*?)(?=<!-- Step 3 Content: Verification -->)', content, re.DOTALL)

if step1_match and step2_match:
    step1_content = step1_match.group(1).strip()
    step2_content = step2_match.group(1).strip()
    
    new_v_else = new_v_else.replace('__STEP_1_CONTENT__', step1_content)
    new_v_else = new_v_else.replace('__STEP_2_CONTENT__', step2_content)
    
    content = content[:v_else_start] + new_v_else + '\n    </main>' + content[v_else_end + 7:]
    
    with open(r'd:\demo5\src\views\merchant\StoreCreation.vue', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Successfully updated StoreCreation.vue")
else:
    print("Failed to extract Step 1 or Step 2")
