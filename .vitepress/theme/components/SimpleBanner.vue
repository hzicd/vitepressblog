<!-- 简易横幅组件,支持多张背景图轮播、波浪动画和滚动提示 -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'

const props = defineProps({
  customBgImages: {
    type: Array as () => string[],
    default: () => []
  },
  scrollText: {
    type: String,
    default: '滚动探索'
  },
  showScrollIndicator: {
    type: Boolean,
    default: true
  },
  fontSize: {
    type: String,
    default: '14px'
  },
  showArrow: {
    type: Boolean,
    default: true
  },
  showBottomImage: {
    type: Boolean,
    default: true
  },
  contentPosition: {
    type: String,
    default: 'center',
    validator: (value: string) => {
      return ['left', 'center', 'right', 'flex'].includes(value)
    }
  },
  contentTop: {
    type: String,
    default: '50%'
  },
  contentLeft: {
    type: String,
    default: '50%'
  },
  contentRight: {
    type: String,
    default: 'auto'
  },
  contentBottom: {
    type: String,
    default: 'auto'
  }
})

const bgImages = ref<string[]>(props.customBgImages.length > 0 
  ? props.customBgImages 
  : [
      '/img/img_bg/bg_mao.webp',
    ]
)

const currentIndex = ref(0)
const bannerBg1 = ref<HTMLElement | null>(null)
const bannerBg2 = ref<HTMLElement | null>(null)
const activeBg = ref(1)

// 切换背景图片
function changeBackground() {
  currentIndex.value = (currentIndex.value + 1) % bgImages.value.length
  const nextBg = activeBg.value === 1 ? bannerBg2 : bannerBg1
  const currentBg = activeBg.value === 1 ? bannerBg1 : bannerBg2
  
  if (nextBg.value && currentBg.value) {
    nextBg.value.style.backgroundImage = `url(${bgImages.value[currentIndex.value]})`
    nextBg.value.style.opacity = '1'
    currentBg.value.style.opacity = '0'
    activeBg.value = activeBg.value === 1 ? 2 : 1
  }
}

// 预加载下一张图片
function preloadNextImage() {
  const nextIndex = (currentIndex.value + 1) % bgImages.value.length
  const img = new Image()
  img.src = bgImages.value[nextIndex]
}

onMounted(() => {
  if (bgImages.value.length > 1) {
    // 初始化背景 - 多张图片时使用双背景层
    if (bannerBg1.value) {
      bannerBg1.value.style.backgroundImage = `url(${bgImages.value[0]})`
      bannerBg1.value.style.opacity = '0'
      bannerBg1.value.classList.add('initial-load')
      // 强制重绘后显示，确保动画正常执行
      requestAnimationFrame(() => {
        if (bannerBg1.value) {
          bannerBg1.value.style.opacity = '1'
        }
      })
    }
    if (bannerBg2.value) {
      bannerBg2.value.style.backgroundImage = `url(${bgImages.value[1]})`
      bannerBg2.value.style.opacity = '0'
      // 第二张背景图不需要初始动画
    }
    preloadNextImage()

    // 每 5 秒切换背景
    setInterval(() => {
      changeBackground()
      preloadNextImage()
    }, 5000)
    
    // 1.2秒后移除初始加载类，确保背景切换动画正常工作
    setTimeout(() => {
      if (bannerBg1.value) {
        bannerBg1.value.classList.remove('initial-load')
      }
    }, 1200)
  } else {
    // 单张图片时只使用第一个背景层
    if (bannerBg1.value) {
      bannerBg1.value.style.backgroundImage = `url(${bgImages.value[0]})`
      bannerBg1.value.style.opacity = '0'
      bannerBg1.value.classList.add('initial-load')
      // 强制重绘后显示，确保动画正常执行
      requestAnimationFrame(() => {
        if (bannerBg1.value) {
          bannerBg1.value.style.opacity = '1'
        }
      })
      
      // 1.2秒后移除初始加载类
      setTimeout(() => {
        if (bannerBg1.value) {
          bannerBg1.value.classList.remove('initial-load')
        }
      }, 1200)
    }
  }
})
</script>

<template>
  <div class="banner-container">
    <!-- 背景图片 - 双层实现淡入淡出动画 -->
    <div ref="bannerBg1" class="banner-bg bg-layer-1"></div>
    <div ref="bannerBg2" class="banner-bg bg-layer-2"></div>
    
    <!-- 半透明遮罩 - 修改颜色 -->
    <div class="banner-mask"></div>

    <!-- 自定义内容插槽 -->
    <div 
      class="banner-content"
      :class="`banner-content--${contentPosition}`"
      :style="{
        top: contentTop,
        left: contentLeft,
        right: contentRight,
        bottom: contentBottom
      }"
    >
      <slot></slot>
    </div>

    <!-- 波浪动画 -->
    <div class="waves-container">
      <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
          viewBox="0 24 150 28" preserveAspectRatio="none" shape-rendering="auto">
        <defs>
          <path id="gentle-wave" d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"></path>
        </defs>
        <g class="parallax">
          <use class="use" xlink:href="#gentle-wave" x="48" y="0"></use>
          <use class="use" xlink:href="#gentle-wave" x="48" y="3"></use>
          <use class="use" xlink:href="#gentle-wave" x="48" y="5"></use>
          <use class="use" xlink:href="#gentle-wave" x="48" y="7"></use>
        </g>
      </svg>
    </div>

    <!-- 底部图片 -->
    <div v-if="showBottomImage" class="bottom-image"></div>

    <!-- 向下滚动提示 -->
    <div v-if="showScrollIndicator" class="scroll-indicator">
      <div class="scroll-text" :style="{ fontSize: props.fontSize }">{{ scrollText }}</div>
      <div v-if="showArrow" class="scroll-arrow">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 5v14M19 12l-7 7-7-7"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.banner-container {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  margin: calc(-1 * var(--vp-nav-height, 64px)) 0 0 0;
  padding: 0;
  animation: bannerFadeIn 1s ease-out forwards;
  opacity: 0;
}


.banner-content {
  position: absolute;
  transform: translate(-50%, -50%);
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1200px;
  padding: 0 20px;
}

.banner-content--left {
  left: 5%;
  transform: translateY(-50%);
  justify-content: flex-start;
}

.banner-content--center {
  left: 50%;
  transform: translate(-50%, -50%);
  justify-content: center;
}

.banner-content--right {
  right: 5%;
  left: auto;
  transform: translateY(-50%);
  justify-content: flex-end;
}

.banner-content--flex {
  left: 50%;
  transform: translate(-50%, -50%);
  justify-content: space-between;
}

@keyframes bannerFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.banner-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  transition: opacity 1.5s ease-in-out;
}

.banner-bg.initial-load {
  animation: bgFadeIn 1.2s ease-out forwards;
  opacity: 0;
}

@keyframes bgFadeIn {
  from {
    opacity: 0;
    transform: scale(1.05);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.bg-layer-1 {
  opacity: 0;
}

.bg-layer-2 {
  opacity: 0;
}

.banner-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #395AE3;
  opacity: 0;
  transition: all 0.3s ease;
  animation: maskFadeIn 0.8s ease-out forwards;
  animation-delay: 0.3s;
}

@keyframes maskFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 0.1;
  }
}

.waves-container {
  position: absolute;
  bottom: -20px;
  left: 0;
  width: 100%;
  height: 100px;
  z-index: 3;
  animation: wavesFadeIn 1s ease-out forwards;
  animation-delay: 0.5s;
  opacity: 0;
}

@keyframes wavesFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.waves-container svg {
  width: 100%;
  height: 100%;
  display: block;
}

.parallax > use {
  animation: move-forever 25s cubic-bezier(0.55, 0.5, 0.45, 0.5) infinite;
}

.parallax > use:nth-child(1) {
  animation-delay: -2s;
  animation-duration: 7s;
  fill: var(--vp-c-bg, #ffffff);
  fill-opacity: 0.7;
}

.parallax > use:nth-child(2) {
  animation-delay: -3s;
  animation-duration: 10s;
  fill: var(--vp-c-bg, #ffffff);
  fill-opacity: 0.5;
}

.parallax > use:nth-child(3) {
  animation-delay: -4s;
  animation-duration: 13s;
  fill: var(--vp-c-bg, #ffffff);
  fill-opacity: 0.3;
}

.parallax > use:nth-child(4) {
  animation-delay: -5s;
  animation-duration: 20s;
  fill: var(--vp-c-bg, #ffffff);
}

@keyframes move-forever {
  0% {
    transform: translate3d(-90px, 0, 0);
  }
  100% {
    transform: translate3d(85px, 0, 0);
  }
}

.bottom-image {
  position: absolute;
  bottom: -40px;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 120px;
  background-image: url('/img/img_bg/animals.avif');
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  z-index: 4;
  animation: bottomImageFadeIn 1s ease-out forwards;
  animation-delay: 0.7s;
  opacity: 0;
}

@keyframes bottomImageFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.scroll-indicator {
  position: absolute;
  bottom: 120px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  z-index: 4;
  cursor: pointer;
  animation: scrollIndicatorFadeIn 1s ease-out forwards, bounce 2s infinite;
  animation-delay: 0.9s, 2.9s;
  opacity: 0;
}

@keyframes scrollIndicatorFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.scroll-text {
  color: var(--vp-c-bg, #ffffff);
  font-weight: 500;
  letter-spacing: 1px;
  animation: scrollTextFadeIn 0.8s ease-out forwards;
  animation-delay: 1s;
  opacity: 0;
}

@keyframes scrollTextFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.scroll-arrow {
  color: var(--vp-c-bg, #ffffff);
  animation: arrowFadeIn 0.8s ease-out forwards, arrow-bounce 2s infinite;
  animation-delay: 1.1s, 3.1s;
  opacity: 0;
}

@keyframes arrowFadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateX(-50%) translateY(0);
  }
  40% {
    transform: translateX(-50%) translateY(-10px);
  }
  60% {
    transform: translateX(-50%) translateY(-5px);
  }
}

@keyframes arrow-bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(10px);
  }
  60% {
    transform: translateY(5px);
  }
}

@media (max-width: 768px) {
  .bottom-image {
    bottom: -32px;
    width: 90%;
    height: 80px;
  }

  .waves-container {
    height: 60px;
    bottom: -15px;
  }

  .scroll-indicator {
    bottom: 80px;
  }

  .scroll-text {
    font-size: 20px !important;
  }
}
</style>
