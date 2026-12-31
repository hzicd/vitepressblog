<!-- .vitepress/theme/MyLayout.vue -->
<!-- 自定义布局组件,扩展默认主题,添加星星背景、返回按钮和阅读进度条 -->
<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute } from 'vitepress'
import { nextTick, provide, ref, onMounted, onUnmounted } from 'vue'
import BackButton from './BackButton.vue'
import BackToTop from './BackToTop.vue'
import AskAIButton from './AskAIButton.vue'
import AskAIChat from './AskAIChat.vue'

const { isDark, frontmatter } = useData()
const route = useRoute()
const scrollProgress = ref(0)
const hasScrolled = ref(false)

const updateScrollProgress = () => {
  if (typeof window === 'undefined') return
  
  const scrollTop = window.scrollY
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
  const progress = (scrollTop / scrollHeight) * 100
  scrollProgress.value = Math.min(Math.max(progress, 0), 100)
  
  hasScrolled.value = scrollTop > 0
}

onMounted(() => {
  // Vue 已就绪，移除 HTML 中的初始 loader
  if (window.__removeInitialLoader) window.__removeInitialLoader()

  window.addEventListener('scroll', updateScrollProgress)
  updateScrollProgress()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScrollProgress)
})

const enableTransitions = () =>
  typeof document !== 'undefined' &&
  typeof window !== 'undefined' &&
  'startViewTransition' in document &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches

provide('toggle-appearance', async ({ clientX: x, clientY: y }) => {
  if (!enableTransitions()) {
    isDark.value = !isDark.value
    return
  }

  const endRadius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  )

  document.documentElement.style.setProperty('--v-x', `${x}px`)
  document.documentElement.style.setProperty('--v-y', `${y}px`)

  const transition = document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  })

  await transition.ready

  const clipPath = isDark.value
    ? [
        `circle(${endRadius}px at ${x}px ${y}px)`,
        `circle(0px at ${x}px ${y}px)`
      ]
    : [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ]

  document.documentElement.animate(
    { clipPath },
    {
      duration: 300,
      easing: 'ease-in',
      pseudoElement: isDark.value
        ? '::view-transition-old(root)'
        : '::view-transition-new(root)'
    }
  )
})
</script>

<template>
  <div class="layout-container" :class="{ 'transparent-nav': frontmatter.transparentNav, 'has-scrolled': hasScrolled }">
    <DefaultTheme.Layout>
      <template #nav-bar-content-before>
        <BackButton />
      </template>
    </DefaultTheme.Layout>
    <div class="reading-progress" :style="{ width: `${scrollProgress}%` }"></div>
    <BackToTop />
    <!-- Ask AI 按钮注入到搜索按钮旁（官网同款位置：.VPNavBarSearch 容器内） -->
    <ClientOnly>
      <Teleport to=".VPNavBar .VPNavBarSearch">
        <AskAIButton />
      </Teleport>
    </ClientOnly>
    <AskAIChat />
  </div>
</template>

<style>
.layout-container {
  position: relative;
  min-height: 100vh;
}

/* 文章阅读进度条 */
.reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  background: linear-gradient(90deg, #4f46e5, #8b5cf6);
  z-index: 99999;
  transition: width 0.1s ease;
  box-shadow: 0 0 10px rgba(79, 70, 229, 0.5);
}

::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-old(root) {
  z-index: 1;
}
::view-transition-new(root) {
  z-index: 9999;
}

.dark::view-transition-old(root) {
  z-index: 9999;
  clip-path: circle(0px at var(--v-x, 50%) var(--v-y, 50%));
}
.dark::view-transition-new(root) {
  z-index: 1;
}

/* 恢复原始开关按钮 */
/* .VPSwitchAppearance {
  width: 22px !important;
} */

/* 导航栏底部线条控制 */
.layout-container:not(.has-scrolled) .VPNavBar {
  border-bottom: none !important;
}

.layout-container.has-scrolled .VPNavBar {
  border-bottom: 1px solid var(--vp-c-divider) !important;
  transition: border-bottom 0.3s ease;
}

/* 暗色模式下 footer 透明化，让星空背景透过显示 */
.dark .VPFooter {
  background-color: transparent !important;
}
</style>