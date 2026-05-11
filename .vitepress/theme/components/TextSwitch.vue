<!-- 文字切换组件,支持多段文字的切换动画和毛玻璃效果 -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'
import gsap from 'gsap'

interface Props {
  texts?: string[]
  interval?: number
  stagger?: number
  duration?: number
  autoPlay?: boolean
  textAlign?: 'left' | 'center' | 'right'
  fullscreen?: boolean
  fixed?: boolean
  top?: string
  left?: string
  right?: string
  bottom?: string
  glassWidth?: string
  glassPadding?: string
  fontSize?: string
}

const props = withDefaults(defineProps<Props>(), {
  texts: () => ['欢迎来到我的博客', '探索更多精彩内容', '记录生活与技术'],
  interval: 4000,
  stagger: 30,
  duration: 0.6,
  autoPlay: true,
  textAlign: 'center',
  fullscreen: false,
  fixed: false,
  top: '',
  left: '',
  right: '',
  bottom: '',
  glassWidth: '',
  glassPadding: '',
  fontSize: ''
})

const containerStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.top) style.top = props.top
  if (props.left) style.left = props.left
  if (props.right) style.right = props.right
  if (props.bottom) style.bottom = props.bottom
  return style
})

const glassStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.glassWidth) style.maxWidth = props.glassWidth
  if (props.glassPadding) style.padding = props.glassPadding
  return style
})

const textStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.fontSize) style.fontSize = props.fontSize
  return style
})

const currentIndex = ref(0)
const textContainerRef = ref<HTMLElement | null>(null)
const glassRef = ref<HTMLElement | null>(null)
const isAnimating = ref(false)
let autoPlayTimer: ReturnType<typeof setInterval> | null = null

const currentText = computed(() => props.texts[currentIndex.value] || '')

function splitText(text: string): string[] {
  return text.split('')
}

function createCharElements(text: string): void {
  if (!textContainerRef.value) return
  
  textContainerRef.value.innerHTML = ''
  
  const chars = splitText(text)
  chars.forEach((char) => {
    const span = document.createElement('span')
    span.className = 'char'
    span.textContent = char === ' ' ? '\u00A0' : char
    span.style.display = 'inline-block'
    span.style.opacity = '0'
    span.style.transform = 'translateY(30px)'
    textContainerRef.value!.appendChild(span)
  })
}

function animateIn(): Promise<void> {
  return new Promise((resolve) => {
    if (!textContainerRef.value) {
      resolve()
      return
    }
    
    const chars = textContainerRef.value.querySelectorAll('.char')
    
    gsap.to(chars, {
      opacity: 1,
      y: 0,
      duration: props.duration,
      stagger: props.stagger / 1000,
      ease: 'power3.out',
      onComplete: resolve
    })
  })
}

function animateOut(): Promise<void> {
  return new Promise((resolve) => {
    if (!textContainerRef.value) {
      resolve()
      return
    }
    
    const chars = textContainerRef.value.querySelectorAll('.char')
    
    gsap.to(chars, {
      opacity: 0,
      y: -30,
      duration: props.duration * 0.8,
      stagger: props.stagger / 1000,
      ease: 'power3.in',
      onComplete: resolve
    })
  })
}

async function switchText(): Promise<void> {
  if (isAnimating.value) return
  isAnimating.value = true
  
  await animateOut()
  
  currentIndex.value = (currentIndex.value + 1) % props.texts.length
  
  await nextTick()
  createCharElements(currentText.value)
  
  if (glassRef.value && textContainerRef.value) {
    const chars = textContainerRef.value.querySelectorAll('.char')
    let totalWidth = 0
    chars.forEach((char) => {
      totalWidth += (char as HTMLElement).offsetWidth
    })
    const padding = glassRef.value.computedStyleMap ? 
      parseInt(getComputedStyle(glassRef.value).paddingLeft) + parseInt(getComputedStyle(glassRef.value).paddingRight) :
      80
    const targetWidth = Math.min(Math.max(totalWidth + padding, 200), window.innerWidth * 0.8)
    
    await new Promise<void>((resolve) => {
      gsap.to(glassRef.value, {
        width: targetWidth,
        duration: 0.4,
        ease: 'power2.out',
        onComplete: resolve
      })
    })
  }
  
  await animateIn()
  
  isAnimating.value = false
}

function startAutoPlay(): void {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
  }
  
  if (props.autoPlay && props.texts.length > 1) {
    autoPlayTimer = setInterval(() => {
      switchText()
    }, props.interval)
  }
}

function stopAutoPlay(): void {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer)
    autoPlayTimer = null
  }
}

async function initAnimation(): Promise<void> {
  await nextTick()
  createCharElements(currentText.value)
  
  if (glassRef.value && textContainerRef.value) {
    const chars = textContainerRef.value.querySelectorAll('.char')
    let totalWidth = 0
    chars.forEach((char) => {
      totalWidth += (char as HTMLElement).offsetWidth
    })
    const padding = 80
    const targetWidth = Math.min(Math.max(totalWidth + padding, 200), window.innerWidth * 0.8)
    glassRef.value.style.width = targetWidth + 'px'
  }
  
  await animateIn()
}

onMounted(async () => {
  await initAnimation()
  startAutoPlay()
})

onUnmounted(() => {
  stopAutoPlay()
})

watch(() => props.texts, async () => {
  stopAutoPlay()
  currentIndex.value = 0
  await initAnimation()
  startAutoPlay()
}, { deep: true })

watch(() => props.autoPlay, (newVal) => {
  if (newVal) {
    startAutoPlay()
  } else {
    stopAutoPlay()
  }
})
</script>

<template>
  <div class="text-switch-container" :class="{ 'fullscreen': fullscreen, 'fixed': fixed }" :style="containerStyle">
    <div ref="glassRef" class="frosted-glass" :style="glassStyle">
      <div 
        ref="textContainerRef" 
        class="text-content"
        :style="{ textAlign: textAlign, ...textStyle }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.text-switch-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  min-height: 100px;
}

.text-switch-container.fixed {
  position: fixed;
  z-index: 100;
  min-height: auto;
  padding: 0;
}

.text-switch-container.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  padding: 0;
  z-index: 100;
}

.frosted-glass {
  position: relative;
  padding: 16px 40px;
  min-width: 200px;
  max-width: 80vw;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  overflow: hidden;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.frosted-glass::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.1) 0%,
    rgba(255, 255, 255, 0.05) 50%,
    rgba(255, 255, 255, 0.1) 100%
  );
  pointer-events: none;
}

.text-content {
  position: relative;
  z-index: 1;
  font-size: 18px;
  font-weight: 500;
  color: #ffffff;
  letter-spacing: 1px;
  white-space: nowrap;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.char {
  display: inline-block;
  will-change: transform, opacity;
}

@media (max-width: 768px) {
  .frosted-glass {
    padding: 12px 24px;
    max-width: 90vw;
  }
  
  .text-content {
    font-size: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .char {
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>
