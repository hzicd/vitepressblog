<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

const scrollProgress = ref(0)
const visible = ref(false)

const radius = 21
const circumference = 2 * Math.PI * radius

const dashOffset = computed(() => {
  return circumference * (1 - scrollProgress.value / 100)
})

const updateScroll = () => {
  if (typeof window === 'undefined') return

  const scrollTop = window.scrollY
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
  const progress = (scrollTop / scrollHeight) * 100
  scrollProgress.value = Math.min(Math.max(progress, 0), 100)
  visible.value = scrollTop > 80
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', updateScroll, { passive: true })
  updateScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScroll)
})
</script>

<template>
  <Transition name="backtop">
    <button
      v-if="visible"
      class="back-to-top"
      @click="scrollToTop"
      aria-label="返回顶部"
      title="返回顶部"
    >
      <svg class="progress-ring" width="50" height="50" viewBox="0 0 50 50">
        <circle
          class="progress-track"
          cx="25" cy="25" :r="radius"
          fill="none"
          stroke-width="2.5"
        />
        <circle
          class="progress-fill"
          cx="25" cy="25" :r="radius"
          fill="none"
          stroke-width="2.5"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="dashOffset"
        />
      </svg>
      <svg class="rocket-icon" xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 1024 1024" fill="currentColor">
        <path d="M752.736 431.063C757.159 140.575 520.41 8.97 504.518 0.41V0l-0.45 0.205-0.41-0.205v0.41c-15.934 8.56-252.723 140.165-248.259 430.653-48.21 31.457-98.713 87.368-90.685 184.074 8.028 96.666 101.007 160.768 136.601 157.287 35.595-3.482 25.232-30.31 25.232-30.31l12.206-50.095s52.47 80.569 69.304 80.528c15.114-1.23 87-0.123 95.6 0h0.82c8.602-0.123 80.486-1.23 95.6 0 16.794 0 69.305-80.528 69.305-80.528l12.165 50.094s-10.322 26.83 25.272 30.31c35.595 3.482 128.574-60.62 136.602-157.286 8.028-96.665-42.475-152.617-90.685-184.074z m-248.669-4.26c-6.758-0.123-94.781-3.359-102.891-107.192 2.95-98.714 95.97-107.438 102.891-107.93 6.964 0.492 99.943 9.216 102.892 107.93-8.11 103.833-96.174 107.07-102.892 107.192z m-52.019 500.531c0 11.838-9.42 21.382-21.012 21.382a21.217 21.217 0 0 1-21.054-21.34V821.74c0-11.797 9.421-21.382 21.054-21.382 11.591 0 21.012 9.585 21.012 21.382v105.635z m77.333 57.222a21.504 21.504 0 0 1-21.34 21.626 21.504 21.504 0 0 1-21.34-21.626V827.474c0-11.96 9.543-21.668 21.299-21.668 11.796 0 21.38 9.708 21.38 21.668v157.082z m71.147-82.043c0 11.796-9.42 21.34-21.053 21.34a21.217 21.217 0 0 1-21.013-21.34v-75.367c0-11.755 9.421-21.299 21.013-21.299 11.632 0 21.053 9.544 21.053 21.3v75.366z"/>
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  bottom: 40px;
  right: 40px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: none;
  background: var(--vp-c-bg-soft);
  cursor: pointer;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
  transition: box-shadow 0.3s, transform 0.3s, background-color 0.3s;
  padding: 0;
}

.back-to-top:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  transform: translateY(-2px);
}

.back-to-top:active {
  transform: scale(0.92);
}

.progress-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 50px;
  height: 50px;
  transform: rotate(-90deg);
  pointer-events: none;
}

.progress-track {
  stroke: var(--vp-c-divider);
}

.progress-fill {
  stroke: #4f46e5;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.08s linear;
}

.rocket-icon {
  position: relative;
  z-index: 1;
  color: var(--vp-c-text-1);
}

.backtop-enter-active {
  transition: opacity 0.3s, transform 0.3s;
}

.backtop-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.backtop-enter-from,
.backtop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.8);
}
</style>
