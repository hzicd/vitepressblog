<!-- 返回按钮组件,在非首页时显示,支持返回上一页或首页 -->
<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute } from 'vitepress'
import { useMediaQuery } from '@vueuse/core'

const route = useRoute()
const isHomePage = ref(false)

// 使用媒体查询判断是否为电脑端（大屏幕）
// 默认使用960px作为电脑端和移动端的分界点
const isDesktop = useMediaQuery('(min-width: 960px)')

// 判断当前是否为首页
const checkIfHomePage = () => {
  // 首页路径可能是 '/' 或 '/index.md'
  const path = route.path
  isHomePage.value = path === '/' || path === '/index.md'
}

// 计算是否应该显示返回按钮
// 规则：在电脑端且在首页时不显示，其他情况都显示
const shouldShowButton = computed(() => {
  return !(isDesktop.value && isHomePage.value)
})

// 页面加载时检查
onMounted(() => {
  checkIfHomePage()
})

// 路由变化时检查
watch(() => route.path, () => {
  checkIfHomePage()
})

// 返回上一页或首页
const goBack = () => {
  if (typeof window !== 'undefined') {
    if (isHomePage.value) {
      // 如果在首页，不执行任何操作
      return
    } else {
      // 使用浏览器原生的返回功能
      window.history.back()
    }
  }
}
</script>

<template>
  <button 
    v-if="shouldShowButton" 
    class="nav-back-button" 
    @click="goBack" 
    :aria-label="isHomePage ? '首页' : '返回上一页'"
    :title="isHomePage ? '首页' : '返回上一页'"
  >
    <svg v-if="!isHomePage" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m15 18-6-6 6-6"/>
    </svg>
    <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  </button>
</template>

<style scoped>
.nav-back-button {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
  margin-right: 8px;
}

.nav-back-button:hover {
  background-color: var(--vp-c-hover);
}

.nav-back-button svg {
  width: 20px;
  height: 20px;
}

.fade-in {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>