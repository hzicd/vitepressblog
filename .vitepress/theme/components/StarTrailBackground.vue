<!-- 星轨背景组件：在任意 md 页面使用 <StarTrailBackground /> 即可将该页背景替换为星轨动画 -->
<!-- 源码来源：https://lingqi.org/quotes（Next.js 原始逻辑移植为 Vue 组件） -->
<template>
  <div ref="rootRef" class="startrail-bg">
    <canvas ref="canvasRef" class="startrail-canvas"></canvas>
    <div class="startrail-cover"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useData } from 'vitepress'

const { isDark } = useData()
const rootRef = ref(null)
const canvasRef = ref(null)

let animationId = 0
let resizeHandler = null
// 记录进入页面前用户的外观偏好，离开时还原
let savedDark = null

// 返回 [min, max] 区间内的随机整数
const randInt = (min, max) => min + Math.round(Math.random() * (max - min))

onMounted(() => {
  const root = rootRef.value
  const s = canvasRef.value
  if (!root || !s) return

  // 挂载到 body 下：VPContent 的 fadeIn 动画 transform 会使内部 fixed 元素
  // 以其为定位基准，移到 body 才能保证背景铺满整个视口
  document.body.appendChild(root)
  document.documentElement.classList.add('startrail-active')

  // 星轨背景是深色的，强制切换为暗色外观保证文字可读，离开页面时还原
  savedDark = isDark.value
  if (!isDark.value) isDark.value = true

  // r = 离屏画布（只画一次星星）；s = 页面上可见的 canvas
  const r = document.createElement('canvas')

  // 可见画布尺寸 = 元素自身尺寸（宽 100vw，高 140vh）
  let e = s.offsetWidth
  let t = s.offsetHeight
  s.width = r.width = e
  s.height = r.height = t

  // 离屏画布放大到长边的 2.6 倍，保证旋转时四周都有星星
  const i = Math.max(e, t)
  r.width = 2.6 * i
  r.height = 2.6 * i

  const n = s.getContext('2d') // 可见画布上下文
  const l = r.getContext('2d') // 离屏画布上下文
  const stars = []
  let a = 0 // 帧计数器

  // 1. 可见画布先铺深灰底色
  n.fillStyle = 'rgba(21,21,21,1)'
  n.fillRect(0, 0, e, t)
  n.lineCap = 'round'

  // 2. 生成 10000 颗星星：RGB 各取 120~255，透明度 0.30~1.00，半径固定 1.2
  for (let k = 1e4; k--;) {
    stars.push({
      x: randInt(-r.width, r.width),
      y: randInt(-r.height, r.height),
      size: 1.2,
      color: `rgba(${randInt(120, 255)},${randInt(120, 255)},${randInt(120, 255)},${randInt(30, 100) / 100})`
    })
  }

  // 3. 把所有星星一次性画到离屏画布上
  for (let k = stars.length; k--;) {
    const star = stars[k]
    l.beginPath()
    l.arc(star.x, star.y, star.size, 0, Math.PI * 2, true)
    l.fillStyle = star.color
    l.closePath()
    l.fill()
  }

  // 4. 把旋转中心移到可见画布的「右上角」(width, 0)
  n.translate(s.width, 0)

  // 5. 动画循环：每帧叠加绘制星星图 → 偶尔盖一层半透明黑 → 微量旋转
  const animate = () => {
    animationId = window.requestAnimationFrame(animate)
    n.drawImage(r, -r.width / 2, -r.height / 2)
    // 开始 150 帧后，每 8 帧盖一层 4% 透明度的黑色，让旧星迹慢慢变淡
    if (++a > 150 && a % 8 === 0) {
      n.fillStyle = 'rgba(0,0,0,.04)'
      n.fillRect(-3 * i, -3 * i, 6 * i, 6 * i)
    }
    // 每帧旋转 0.015°，累积旋转产生"星轨"拖尾
    n.rotate(0.015 * Math.PI / 180)
  }
  animate()

  // 6. 窗口尺寸变化时重置画布并重新铺底色
  resizeHandler = () => {
    s.width = e = s.offsetWidth
    s.height = t = s.offsetHeight
    n.fillStyle = 'rgba(21,21,21,1)'
    n.fillRect(0, 0, e, t)
    // 重设 canvas 尺寸会重置变换矩阵，需重新把旋转中心移回右上角
    n.translate(s.width, 0)
  }
  window.addEventListener('resize', resizeHandler)
})

onBeforeUnmount(() => {
  // 清理动画帧与事件监听，避免离开页面后泄漏
  if (animationId) cancelAnimationFrame(animationId)
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
  // 还原用户进入页面前的外观偏好
  if (savedDark !== null) isDark.value = savedDark
  document.documentElement.classList.remove('startrail-active')
  if (rootRef.value && rootRef.value.parentNode) {
    rootRef.value.parentNode.removeChild(rootRef.value)
  }
})
</script>

<style>
/* ===== 星轨背景本体 ===== */
.startrail-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.startrail-canvas {
  display: block;
  width: 100%;
  height: 140%; /* 比视口高 40%，旋转时才不会露边 */
}

.startrail-cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, .2);
}

/* ===== 星轨背景激活时：整页背景透明，让星空透出 ===== */
/* 组件激活时会强制切换为暗色外观，此处仅处理暗色下的半透明融合 */
html.startrail-active body,
html.startrail-active #app,
html.startrail-active .Layout {
  background: transparent !important;
}

html.startrail-active .VPContent {
  background: transparent !important;
}

/* 导航栏 / 侧边栏半透明，让星空在顶栏边缘若隐若现 */
html.startrail-active .VPNavBar,
html.startrail-active .VPLocalNav {
  background-color: rgba(20, 20, 20, 0.35) !important;
  backdrop-filter: blur(10px);
}

html.startrail-active .VPSidebar {
  background-color: rgba(25, 25, 25, 0.8) !important;
  backdrop-filter: blur(10px);
}

html.startrail-active .VPFooter {
  background-color: transparent !important;
}

/* 正文区域加半透明深色底，柔化星空保证阅读舒适 */
html.startrail-active .vp-doc {
  background-color: rgba(30, 30, 30, 0.8);
  backdrop-filter: blur(8px);
  border-radius: 12px;
}

</style>
