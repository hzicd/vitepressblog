<!-- 樱花飘落特效组件,在页面上添加樱花飘落的动画效果 -->
<template>
  <canvas ref="sakuraCanvas" class="sakura-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const sakuraCanvas = ref(null)
let animationId = null
let sakuraList = null
let img = null

function Sakura(x, y, s, r, fn) {
  this.x = x
  this.y = y
  this.s = s
  this.r = r
  this.fn = fn
}

Sakura.prototype.draw = function (cxt) {
  cxt.save()
  let xc = 25 * this.s
  cxt.translate(this.x, this.y)
  cxt.rotate(this.r)
  cxt.drawImage(img, 0, 0, xc, xc)
  cxt.restore()
}

Sakura.prototype.update = function () {
  this.x = this.fn.x(this.x, this.y)
  this.y = this.fn.y(this.y, this.y)
  this.r = this.fn.r(this.r)
  if (this.x > window.innerWidth ||
      this.x < 0 ||
      this.y > window.innerHeight ||
      this.y < 0
  ) {
    this.r = getRandom('fnr')
    if (Math.random() > 0.4) {
      this.x = getRandom('x')
      this.y = 0
      this.s = getRandom('s')
      this.r = getRandom('r')
    } else {
      this.x = window.innerWidth
      this.y = getRandom('y')
      this.s = getRandom('s')
      this.r = getRandom('r')
    }
  }
}

function SakuraList() {
  this.list = []
}

SakuraList.prototype.push = function (sakura) {
  this.list.push(sakura)
}

SakuraList.prototype.update = function () {
  let i = 0, len = this.list.length
  for (; i < len; i++) {
    this.list[i].update()
  }
}

SakuraList.prototype.draw = function (cxt) {
  let i = 0, len = this.list.length
  for (; i < len; i++) {
    this.list[i].draw(cxt)
  }
}

SakuraList.prototype.size = function () {
  return this.list.length
}

function getRandom(option) {
  let ret, random
  switch (option) {
    case 'x':
      ret = Math.random() * window.innerWidth
      break
    case 'y':
      ret = Math.random() * window.innerHeight
      break
    case 's':
      ret = Math.random()
      break
    case 'r':
      ret = Math.random() * 6
      break
    case 'fnx':
      random = -0.5 + Math.random()
      ret = function (x) {
        return x + 0.5 * random - 1.7
      }
      break
    case 'fny':
      random = 1.5 + Math.random() * 0.7
      ret = function (x, y) {
        return y + random
      }
      break
    case 'fnr':
      random = Math.random() * 0.03
      ret = function (r) {
        return r + random
      }
      break
  }
  return ret
}

function startSakura() {
  if (typeof window === 'undefined') return
  
  const canvas = sakuraCanvas.value
  if (!canvas) return
  
  const cxt = canvas.getContext('2d')
  sakuraList = new SakuraList()
  
  for (let i = 0; i < 50; i++) {
    let sakura, randomX, randomY, randomS, randomR, randomFnx, randomFny, randomFnR
    randomX = getRandom('x')
    randomY = getRandom('y')
    randomR = getRandom('r')
    randomS = getRandom('s')
    randomFnx = getRandom('fnx')
    randomFny = getRandom('fny')
    randomFnR = getRandom('fnr')
    sakura = new Sakura(randomX, randomY, randomS, randomR, {
      x: randomFnx,
      y: randomFny,
      r: randomFnR
    })
    sakura.draw(cxt)
    sakuraList.push(sakura)
  }
  
  function animate() {
    cxt.clearRect(0, 0, canvas.width, canvas.height)
    sakuraList.update()
    sakuraList.draw(cxt)
    animationId = requestAnimationFrame(animate)
  }
  
  animate()
}

function stopSakura() {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  sakuraList = null
}

function handleResize() {
  if (sakuraCanvas.value) {
    sakuraCanvas.value.width = window.innerWidth
    sakuraCanvas.value.height = window.innerHeight
  }
}

function loadImage() {
  if (typeof Image === 'undefined') return
  
  img = new Image()
  
  const canvas = document.createElement('canvas')
  canvas.width = 50
  canvas.height = 50
  const ctx = canvas.getContext('2d')
  const centerX = 25
  const centerY = 25
  
  ctx.translate(centerX, centerY)
  
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.rotate((Math.PI * 2 / 5) * i)
    
    ctx.beginPath()
    ctx.moveTo(0, 0)
    
    ctx.bezierCurveTo(5, -10, 15, -20, 0, -25)
    ctx.bezierCurveTo(-15, -20, -5, -10, 0, 0)
    
    const gradient = ctx.createRadialGradient(0, -10, 0, 0, -10, 20)
    gradient.addColorStop(0, '#FFD1DC')
    gradient.addColorStop(0.5, '#FFB7C5')
    gradient.addColorStop(1, '#FF9EAA')
    
    ctx.fillStyle = gradient
    ctx.fill()
    
    ctx.restore()
  }
  
  ctx.beginPath()
  ctx.arc(0, 0, 3, 0, Math.PI * 2)
  ctx.fillStyle = '#FF6B7A'
  ctx.fill()
  
  img.src = canvas.toDataURL()
}

onMounted(() => {
  if (typeof window === 'undefined') return
  
  if (sakuraCanvas.value) {
    sakuraCanvas.value.width = window.innerWidth
    sakuraCanvas.value.height = window.innerHeight
  }
  
  window.addEventListener('resize', handleResize)
  
  loadImage()
  startSakura()
})

onUnmounted(() => {
  stopSakura()
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleResize)
  }
})
</script>

<style scoped>
.sakura-canvas {
  position: fixed;
  left: 0;
  top: 0;
  pointer-events: none;
  z-index: 9999;
}
</style>
