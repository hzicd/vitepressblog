<!-- .vitepress/theme/MyLayout.vue -->
<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute } from 'vitepress'
import { nextTick, provide, ref, onMounted, onUnmounted } from 'vue'
import BackButton from './BackButton.vue'

const { isDark } = useData()
const route = useRoute()
const scrollProgress = ref(0)

const updateScrollProgress = () => {
  if (typeof window === 'undefined') return
  
  const scrollTop = window.scrollY
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
  const progress = (scrollTop / scrollHeight) * 100
  scrollProgress.value = Math.min(Math.max(progress, 0), 100)
}

onMounted(() => {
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

  const clipPath = [
    `circle(0px at ${x}px ${y}px)`,
    `circle(${Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    )}px at ${x}px ${y}px)`
  ]

  await document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  }).ready

  const animateClip = isDark.value ? [...clipPath].reverse() : clipPath

  document.documentElement.animate(
    { clipPath: animateClip },
    {
      duration: 300,
      easing: 'ease-in',
      fill: 'forwards',
      pseudoElement: `::view-transition-${isDark.value ? 'old' : 'new'}(root)`
    }
  )
})
</script>

<template>
  <div class="layout-container">
    <!-- 文章阅读进度条 -->
    <div class="reading-progress" :style="{ width: `${scrollProgress}%` }"></div>
    <DefaultTheme.Layout>
      <template #nav-bar-content-before>
        <BackButton />
      </template>
    </DefaultTheme.Layout>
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

::view-transition-old(root),
.dark::view-transition-new(root) {
  z-index: 1;
}

::view-transition-new(root),
.dark::view-transition-old(root) {
  z-index: 9999;
}

/* 恢复原始开关按钮 */
/* .VPSwitchAppearance {
  width: 22px !important;
} */

.VPSwitchAppearance .check {
  transform: none !important;
}

/* 修正因视图过渡导致的按钮图标偏移 */
.VPSwitchAppearance .check .icon {
  top: -2px;
}
</style>