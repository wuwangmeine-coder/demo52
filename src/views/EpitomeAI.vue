<template>
  <div class="htmlBody">
    <div class="asideSideNavBar">
      <div class="container4">
        <img src="/photos/logo/logo-Epitome.png" class="container" />
        <div class="container3">
          <div class="heading1">
            <p class="text">Epitome</p>
          </div>
          <div class="container2">
            <p class="text2">AI Assistant</p>
          </div>
        </div>
      </div>
      <div class="buttonMargin">
        <div class="button">
          <!-- New Chat Icon -->
          <svg class="container5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <p class="text3">New Chat</p>
        </div>
      </div>
      <div class="nav">
        <div class="link">
          <!-- Recent Chats Icon -->
          <svg class="container6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <p class="text4">Recent Chats</p>
        </div>
        <div class="link2">
          <!-- Archived Icon -->
          <svg class="container6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          <p class="text5">Archived</p>
        </div>
        <div class="link3">
          <!-- Shared Items Icon -->
          <svg class="container7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <p class="text6">Shared Items</p>
        </div>
      </div>
      <div class="margin">
        <div class="link4">
          <!-- Help Icon -->
          <svg class="container8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <p class="text7">Help</p>
        </div>
      </div>
    </div>
    <div class="mainContentCanvas">
      <div class="container19">
        <div class="heading2">
          <p class="text8">Welcome, {{ currentUserName }}</p>
        </div>
        <div class="container18">
          <div class="container9">
            <p class="text9">How can I help you today?</p>
          </div>
          <div class="textarea">
            <input type="text" class="messageEpitome" placeholder="Message Epitome..." />
            <div class="container12">
              <div class="button2">
                <!-- Attachment Icon -->
                <svg class="container10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                </svg>
              </div>
              <div class="button3">
                <!-- Send Icon -->
                <svg class="container11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2">
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
              </div>
            </div>
          </div>
          <div class="container17">
            <div class="button4">
              <svg class="container13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
              <p class="text10">Learn</p>
            </div>
            <div class="button5">
              <svg class="container14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              <p class="text11">Code</p>
            </div>
            <div class="button6">
              <svg class="container15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <p class="text12">Create</p>
            </div>
            <div class="button7">
              <svg class="container16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <p class="text13">Write</p>
            </div>
            <div class="button8">
              <svg class="container16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <p class="text14">Life stuff</p>
            </div>
          </div>
        </div>
      </div>
      <div class="container21">
        <div class="button9" @click="goBack">
          <svg class="container20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </div>
        <div class="button9">
          <!-- Profile or Settings Icon -->
          <svg class="container20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06-.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

const store = useStore()
const router = useRouter()

const currentUser = computed(() => store.getters['auth/currentUser'])
const currentUserName = computed(() => currentUser.value?.nickname || 'Guest')

const goBack = () => {
  router.back()
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.htmlBody {
  display: flex;
  align-items: flex-start;
  background: #ffffff;
  width: 100vw;
  height: 100vh;
}

.asideSideNavBar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: flex-start;
  z-index: 2;
  border-width: 0px 1px 0px 0px;
  border-style: solid;
  border-color: #f5f5f5;
  box-shadow: 4px 0px 24px 0px #a87bff0f;
  background: #ffffff;
  padding: 16px 15px 16px 16px;
  width: 256px;
  height: 100vh;
}

.container4 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
  column-gap: 12px;
  padding: 16px 8px 32px;
}

.container {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.container3 {
  position: relative;
  flex-shrink: 0;
  width: 90px;
  height: 54px;
}

.heading1 {
  display: flex;
  position: absolute;
  top: -1px;
  right: 0;
  left: 0;
  flex-direction: column;
  align-items: flex-start;
  padding-bottom: 1px;
  width: 90px;
  height: 35px;
}

.text {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  width: 90px;
  height: 34px;
  line-height: 34px;
  letter-spacing: -0.6px;
  color: #171717;
  font-family: Newsreader, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 24px;
  font-weight: 700;
  margin: 0;
}

.container2 {
  display: flex;
  position: absolute;
  top: 34px;
  right: 0;
  left: 0;
  flex-direction: column;
  align-items: flex-start;
  width: 90px;
  height: 20px;
}

.text2 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  width: 80px;
  height: 20px;
  line-height: 20px;
  letter-spacing: -0.35px;
  color: #737373;
  font-family: "Liberation Serif", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 14px;
  margin: 0;
}

.buttonMargin {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: flex-start;
  align-self: stretch;
  padding-top: 8px;
}

.button {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
  justify-content: center;
  column-gap: 8px;
  border-radius: 8px;
  background: #a87bff;
  padding: 12px 16px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.button:hover {
  opacity: 0.9;
}

.container5 {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  color: #3b0085;
}

.text3 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 20px;
  line-height: 20px;
  letter-spacing: 0.28px;
  color: #3b0085;
  font-family: Manrope, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.nav {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  align-items: flex-start;
  align-self: stretch;
  padding-top: 8px;
  row-gap: 4px;
}

.container6 {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: #737373;
}

.link, .link2, .link3, .link4 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
  column-gap: 12px;
  border-radius: 8px;
  padding: 10px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.link:hover, .link2:hover, .link3:hover, .link4:hover {
  background-color: #f9f9f9;
}

.text4, .text5, .text6, .text7 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  height: 20px;
  line-height: 20px;
  letter-spacing: 0.28px;
  color: #737373;
  font-family: Manrope, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.container7 {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: #737373;
}

.margin {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: flex-start;
  align-self: stretch;
  padding-top: 8px;
}

.link4 {
  border-width: 1px 0px 0px;
  border-style: solid;
  border-color: #f5f5f5;
  padding: 26px 12px 10px;
  border-radius: 0;
}

.link4:hover {
  background-color: transparent;
  opacity: 0.8;
}

.container8 {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  color: #737373;
}

.mainContentCanvas {
  display: flex;
  position: relative;
  flex-direction: column;
  flex-grow: 1;
  align-items: flex-start;
  align-self: stretch;
  justify-content: center;
  z-index: 1;
  padding-right: 20%;
  padding-left: 20%;
}

.container19 {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  align-items: center;
  align-self: stretch;
  justify-content: center;
  padding: 48px;
  row-gap: 48px;
}

.heading2 {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
}

.text8 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 48px;
  line-height: 48px;
  letter-spacing: 0;
  color: #1c1b1b;
  font-family: Newsreader, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 40px;
  font-weight: 500;
  margin: 0;
}

.container18 {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
  margin-right: 16px;
  margin-left: 16px;
  row-gap: 24px;
}

.container9 {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
}

.text9 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 29px;
  line-height: 29px;
  letter-spacing: 0;
  color: #4a4453;
  font-family: Manrope, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 18px;
  margin: 0;
}

.textarea {
  display: flex;
  position: relative;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #e5e2e1;
  border-radius: 16px;
  box-shadow: 0px 4px 24px 0px #a87bff14;
  background: #ffffff;
  padding: 15px 15px 15px 24px;
  width: 100%;
  max-width: 672px;
  min-height: 56px;
  overflow: hidden;
}

.messageEpitome {
  flex-grow: 1;
  border: none;
  outline: none;
  background: transparent;
  line-height: 26px;
  letter-spacing: 0;
  color: #171717;
  font-family: Manrope, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 16px;
  width: 100%;
}

.messageEpitome::placeholder {
  color: #7b7484;
}

.container12 {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  column-gap: 8px;
  height: 36px;
}

.button2 {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  padding: 8px;
  cursor: pointer;
  color: #7b7484;
}

.button2:hover {
  background: #f5f5f5;
}

.container10 {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
}

.button3 {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  box-shadow: 0px 1px 2px 0px #0000000d;
  background: #7042c4;
  padding: 8px;
  cursor: pointer;
}

.button3:hover {
  background: #5d34a5;
}

.container11 {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}

.container17 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  align-self: stretch;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 16px;
}

.button4, .button5, .button6, .button7, .button8 {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  column-gap: 8px;
  border: 1px solid #ccc3d5;
  border-radius: 9999px;
  padding: 7px 15px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
}

.button4:hover, .button5:hover, .button6:hover, .button7:hover, .button8:hover {
  background: #f9f9f9;
  border-color: #a87bff;
}

.container13, .container14, .container15, .container16 {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: #4a4453;
}

.text10, .text11, .text12, .text13, .text14 {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 20px;
  line-height: 20px;
  letter-spacing: 0.28px;
  color: #4a4453;
  font-family: Manrope, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, Arial, Helvetica, sans-serif;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.container21 {
  display: flex;
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: 24px 32px;
  height: 84px;
  pointer-events: none;
}

.button9 {
  display: inline-flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  padding: 8px;
  cursor: pointer;
  pointer-events: auto;
  color: #171717;
  transition: background-color 0.2s;
}

.button9:hover {
  background-color: #f5f5f5;
}

.container20 {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
}
</style>
