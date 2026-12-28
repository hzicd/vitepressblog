<!-- 个人介绍 -->
<template>
  <div class="about-container">
    <div class="profile-box">
      <div class="avatar-section">
        <img :src="avatarUrl" :alt="avatarAlt" class="avatar">
      </div>
      <div class="text-section">
        <p class="signature">{{ signature }}</p>
      </div>
      <div class="social-section">
        <a v-for="social in socials" :key="social.name" :href="social.url" :target="social.external ? '_blank' : '_self'" :title="social.action === 'copy' ? '单击复制邮箱' : social.name" class="social-icon" @mouseenter="social.qrcode && showQrcode(social.name)" @mouseleave="hideQrcode" @click.prevent="handleClick(social)" @dblclick="navigateTo(social)">
          <component :is="social.icon" />
          <div v-if="activeQrcode === social.name && social.qrcode" class="qrcode-popup">
            <img :src="social.qrcode" :alt="social.name + '二维码'" class="qrcode-image">
          </div>
        </a>
      </div>
      <transition name="toast-fade">
        <div v-if="toastVisible" class="copy-toast">{{ toastText }}</div>
      </transition>
      <div class="extra-text-section">
        <p class="extra-text">{{ extraText }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { h, ref, onUnmounted } from 'vue'

const activeQrcode = ref(null)
const toastVisible = ref(false)
const toastText = ref('')
let toastTimer = null

const showQrcode = (name) => {
  activeQrcode.value = name
}

const hideQrcode = () => {
  activeQrcode.value = null
}

const showToast = (text) => {
  toastText.value = text
  toastVisible.value = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastVisible.value = false
  }, 2000)
}

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer)
})

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (e) {
    // 非安全上下文（http 环境）降级方案
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch (e2) {
      ok = false
    }
    document.body.removeChild(textarea)
    return ok
  }
}

const handleClick = async (social) => {
  if (social.action === 'copy' && social.copyText) {
    const ok = await copyToClipboard(social.copyText)
    showToast(ok ? `已复制邮箱：${social.copyText}` : '复制失败，请长按手动复制')
  }
}

const navigateTo = (social) => {
  if (social.action === 'copy') return
  if (social.external) {
    window.open(social.url, '_blank')
  } else {
    window.location.href = social.url
  }
}

defineProps({
  avatarUrl: {
    type: String,
    default: '/img/avatar/placeholder.webp'
  },
  avatarAlt: {
    type: String,
    default: '头像'
  },
  signature: {
    type: String,
    default: '热爱技术，热爱生活'
  },
  extraText: {
    type: String,
    default: '欢迎来到我的个人主页'
  },
  socials: {
    type: Array,
    default: () => [
      {
        name: 'QQ',
        url: 'https://qm.qq.com/cgi-bin/qm/qr?k=ZtqABPum8lwqzUbX-JOwQhMOqowFYYqs',
        qrcode: '/img/img_lqbz/qq.webp',
        external: true,
        icon: () => h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 32 32', width: 28, height: 28, fill: 'currentColor' }, [
          h('path', { d: 'M28.527 20.047c-0.329-1.016-0.683-2.025-1.068-3.020l-1.443-3.595c0.005-0.041 0.020-0.744 0.020-1.115 0-6.14-2.9-12.317-10.036-12.317s-10.036 6.177-10.036 12.323c0 0.365 0.020 1.073 0.020 1.115l-1.443 3.593c-0.385 0.996-0.739 2-1.068 3.016-1.359 4.38-0.921 6.193-0.583 6.235 0.719 0.083 2.803-3.297 2.803-3.297 0 1.959 1.009 4.516 3.192 6.36-0.812 0.249-1.817 0.64-2.459 1.115-0.577 0.427-0.505 0.859-0.4 1.036 0.457 0.771 7.843 0.489 9.973 0.251 2.136 0.239 9.521 0.52 9.979-0.251 0.104-0.177 0.177-0.609-0.4-1.036-0.647-0.475-1.647-0.865-2.464-1.115 2.183-1.849 3.192-4.407 3.192-6.365 0 0 2.084 3.385 2.803 3.297 0.339-0.036 0.776-1.855-0.583-6.229zM16.88 6.464c0.052-1.407 0.88-2.505 1.849-2.464 0.968 0.041 1.708 1.213 1.656 2.62-0.052 1.401-0.88 2.505-1.849 2.459-0.963-0.043-1.708-1.215-1.656-2.615zM13.271 4c0.969-0.041 1.797 1.057 1.849 2.464 0.052 1.4-0.693 2.572-1.656 2.615-0.969 0.047-1.797-1.057-1.849-2.459-0.052-1.407 0.688-2.579 1.656-2.62zM9.896 11.057c0.255-0.573 2.859-1.208 6.088-1.208h0.032c3.224 0 5.833 0.635 6.088 1.208 0.016 0.025 0.021 0.052 0.021 0.083 0 0.043-0.016 0.079-0.037 0.111-0.219 0.317-3.109 1.889-6.067 1.889h-0.037c-2.963 0-5.853-1.572-6.072-1.889-0.043-0.053-0.048-0.131-0.016-0.193zM23.792 22.552c-0.297 4.907-3.204 7.984-7.699 8.032h-0.181c-4.496-0.048-7.407-3.125-7.699-8.032-0.109-1.797 0-3.323 0.193-4.573 0.427 0.089 0.853 0.167 1.281 0.235v4.677c0 0 2.208 0.448 4.421 0.136v-4.297c0.651 0.036 1.281 0.052 1.875 0.041h0.032c2.239 0.032 4.953-0.271 7.577-0.792 0.199 1.251 0.303 2.776 0.199 4.573zM13.973 7.74c0.417-0.057 0.724-0.547 0.677-1.1-0.047-0.557-0.416-0.963-0.839-0.905-0.416 0.052-0.724 0.547-0.676 1.099 0.047 0.552 0.416 0.959 0.837 0.907zM19.307 6.875c0.105 0.047 0.292 0.057 0.387-0.192 0.047-0.131 0.031-0.224-0.016-0.287-0.032-0.047-0.177-0.156-0.495-0.235-1.204-0.297-1.787 0.511-1.871 0.661-0.057 0.099-0.015 0.24 0.073 0.308 0.088 0.067 0.188 0.047 0.24-0.011 0.771-0.839 1.615-0.276 1.681-0.245z' })
        ])
      },
      {
        name: '微信',
        url: 'https://filehelper.weixin.qq.com/',
        qrcode: '/img/img_lqbz/weixin.webp',
        external: true,
        icon: () => h('svg', { viewBox: '0 0 16 16', width: 28, height: 28, fill: 'currentColor' }, [
          h('path', { d: 'M11.176 14.429c-2.665 0-4.826-1.8-4.826-4.018 0-2.22 2.159-4.02 4.824-4.02S16 8.191 16 10.411c0 1.21-.65 2.301-1.666 3.036a.32.32 0 0 0-.12.366l.218.81a.6.6 0 0 1 .029.117.166.166 0 0 1-.162.162.2.2 0 0 1-.092-.03l-1.057-.61a.5.5 0 0 0-.256-.074.5.5 0 0 0-.142.021 5.7 5.7 0 0 1-1.576.22M9.064 9.542a.647.647 0 1 0 .557-1 .645.645 0 0 0-.646.647.6.6 0 0 0 .09.353Zm3.232.001a.646.646 0 1 0 .546-1 .645.645 0 0 0-.644.644.63.63 0 0 0 .098.356M0 6.826c0 1.455.781 2.765 2.001 3.656a.385.385 0 0 1 .143.439l-.161.6-.1.373a.5.5 0 0 0-.032.14.19.19 0 0 0 .193.193q.06 0 .111-.029l1.268-.733a.6.6 0 0 1 .308-.088q.088 0 .171.025a6.8 6.8 0 0 0 1.625.26 4.5 4.5 0 0 1-.177-1.251c0-2.936 2.785-5.02 5.824-5.02l.15.002C10.587 3.429 8.392 2 5.796 2 2.596 2 0 4.16 0 6.826m4.632-1.555a.77.77 0 1 1-1.54 0 .77.77 0 0 1 1.54 0m3.875 0a.77.77 0 1 1-1.54 0 .77.77 0 0 1 1.54 0' })
        ])
      },
      {
        name: '抖音',
        url: 'https://v.douyin.com/bHKOJD8S0bI/ 1@9.com',
        qrcode: '/img/img_lqbz/douyin.webp',
        external: true,
        icon: () => h('svg', { viewBox: '0 0 24 24', width: 28, height: 28, fill: 'currentColor' }, [
          h('path', { d: 'M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' })
        ])
      },
      {
        name: '邮箱',
        url: 'https://mail.qq.com/cgi-bin/qm_mailme&email=52572612@qq.com',
        qrcode: '',
        external: false,
        action: 'copy',
        copyText: '52572612@qq.com',
        icon: () => h('svg', { viewBox: '0 0 24 24', width: 28, height: 28, fill: 'currentColor' }, [
          h('path', { d: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z' })
        ])
      }
    ]
  }
})
</script>

<style scoped>
.about-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 30vh;
  padding: 1rem;
}

.profile-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

.avatar-section {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.text-section {
  text-align: center;
}

.signature {
  font-size: 1.5rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.95);
  margin: 0;
  line-height: 1.4;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.social-section {
  display: flex;
  gap: 1.25rem;
  flex-wrap: wrap;
  justify-content: center;
}

.social-icon {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.9);
  transition: all 0.3s ease;
  text-decoration: none;
  backdrop-filter: blur(4px);
  position: relative;
  overflow: visible;
}

.social-icon:hover {
  background: rgba(255, 255, 255, 0.35);
  transform: translateY(-2px);
}

.qrcode-popup {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 10px;
  background: white;
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 100;
}

.qrcode-popup::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 8px solid transparent;
  border-top-color: white;
}

.qrcode-image {
  display: block;
  width: 200px;
  height: 200px;
  max-width: none;
  object-fit: contain;
}

.extra-text-section {
  text-align: center;
  margin-top: 0.5rem;
}

.extra-text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.75);
  margin: 0;
  line-height: 1.5;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
}

.copy-toast {
  position: fixed;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.75);
  color: #fff;
  padding: 10px 20px;
  border-radius: 20px;
  font-size: 0.95rem;
  z-index: 9999;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(4px);
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}
</style>
