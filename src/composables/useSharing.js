import { ref } from 'vue'
import api from '@/api'

export function useSharing() {
  const isSharing = ref(false)
  const shareUrl = ref('')
  const shareCode = ref('')

  const generateShareLink = async (schemeId, options = {}) => {
    isSharing.value = true
    try {
      const response = await api.post(`/customization/schemes/${schemeId}/share`, {
        expiresInDays: options.expiresInDays || 7
      })

      if (response.success) {
        shareUrl.value = response.data.shareUrl
        shareCode.value = response.data.shareCode
        return { success: true, url: shareUrl.value, code: shareCode.value }
      }
      return { success: false }
    } catch (error) {
      console.error('Share generation failed:', error)
      return { success: false, error: error.message }
    } finally {
      isSharing.value = false
    }
  }

  const shareToSocialMedia = (platform, url) => {
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent('看看我定制的花束！')}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      weibo: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent('我的定制花束')}`
    }

    const targetUrl = shareUrls[platform]
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'width=600,height=400')
    }
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      return { success: true }
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      return { success: true }
    }
  }

  return {
    isSharing,
    shareUrl,
    shareCode,
    generateShareLink,
    shareToSocialMedia,
    copyToClipboard
  }
}
