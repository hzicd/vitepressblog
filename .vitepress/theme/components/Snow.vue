<!-- 季节性雪花飘落特效：鼠标吹散雪花 + 按钮/图片顶部随时间累积积雪 -->
<script setup>
import { onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute } from 'vitepress'

const props = defineProps({
  // 积雪目标：VitePress 按钮、首页 features 卡片、首页主图、正文图片，以及手动标记 .snow-pile 的元素
  targets: { type: String, default: '.VPButton, .VPFeature, .VPHero .image-src, .vp-doc img, .snow-pile' },
  excluded: { type: String, default: '.VPNav, .VPSidebar, .VPFooter, .VPLocalNav, .askai-overlay, .VPLocalSearchBox, [role="dialog"], footer, .modal' },
  maxFlakes: { type: Number, default: 260 },
  areaPerFlake: { type: Number, default: 7500 },
  pileGrowth: { type: Number, default: 0.25 },
  // 位于页面内容(z-index 10)之上、导航(30)/侧边栏(60)/弹窗(100)之下
  zIndex: { type: Number, default: 15 }
})

const route = useRoute()

const TAU = Math.PI * 2
const SPRITE_SIZE = 96
const MOUSE_RADIUS = 130
const FADE_IN_SECONDS = 1.5
const PILE_STEP = 3
const PILE_SPREAD = 14
const PILE_MARGIN = 6

const random = (min, max) => min + Math.random() * (max - min)
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const wrap = (value, min, max) => min + (((value - min) % (max - min)) + (max - min)) % (max - min)

let reducedMotion = null
let canvas = null
let ctx = null
let softDot = null
let blurryDot = null
let crystals = []
let flakes = []
let piles = []
let width = 0
let height = 0
let elapsed = 0
let lastTime = 0
let lastScroll = 0
let mouseX = -9999
let mouseY = -9999
let rafId = 0
let running = false

function createSprite(draw) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = SPRITE_SIZE
  const spriteCtx = sprite.getContext('2d')
  spriteCtx.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2)
  draw(spriteCtx, SPRITE_SIZE / 2)
  return sprite
}

function createDot(core) {
  return createSprite((c, radius) => {
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, radius)
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
    gradient.addColorStop(core, 'rgba(240, 247, 255, 0.85)')
    gradient.addColorStop(1, 'rgba(215, 232, 255, 0)')
    c.fillStyle = gradient
    c.fillRect(-radius, -radius, radius * 2, radius * 2)
  })
}

function createCrystal(branches, hexagon) {
  return createSprite((c, radius) => {
    const arm = radius * 0.82
    c.strokeStyle = '#f4f9ff'
    c.lineWidth = 5
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.shadowColor = 'rgba(170, 210, 255, 0.9)'
    c.shadowBlur = 7
    c.beginPath()

    for (let i = 0; i < 6; i++) {
      const angle = i * TAU / 6
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      c.moveTo(0, 0)
      c.lineTo(cos * arm, sin * arm)

      for (const [distance, length] of branches) {
        for (const side of [-1, 1]) {
          const branchAngle = angle + side * TAU / 6
          c.moveTo(cos * arm * distance, sin * arm * distance)
          c.lineTo(
            cos * arm * distance + Math.cos(branchAngle) * arm * length,
            sin * arm * distance + Math.sin(branchAngle) * arm * length
          )
        }
      }
    }

    if (hexagon > 0) {
      for (let i = 0; i <= 6; i++) {
        const angle = i * TAU / 6
        c[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * arm * hexagon, Math.sin(angle) * arm * hexagon)
      }
    }

    c.stroke()
  })
}

function createFlake() {
  const kind = Math.random()
  const flake = {
    x: random(0, width),
    y: random(0, height),
    phase: random(0, TAU),
    swaySpeed: random(0.4, 1.1),
    angle: random(0, TAU),
    spin: 0,
    pushX: 0,
    pushY: 0
  }

  if (kind < 0.8) {
    flake.depth = random(0.15, 0.7)
    flake.sprite = softDot
    flake.size = 2 + flake.depth * 7
    flake.alpha = 0.25 + flake.depth * 0.75
    flake.lands = Math.random() < 0.6
  } else if (kind < 0.96) {
    flake.depth = random(0.5, 0.95)
    flake.sprite = crystals[Math.floor(random(0, crystals.length))]
    flake.size = 6 + flake.depth * 14
    flake.alpha = 0.3 + flake.depth * 0.45
    flake.spin = random(-0.9, 0.9)
    flake.lands = Math.random() < 0.6
  } else {
    flake.depth = random(1.1, 1.5)
    flake.sprite = blurryDot
    flake.size = random(28, 60)
    flake.alpha = random(0.08, 0.16)
  }

  return flake
}

function resize() {
  if (!canvas || !ctx) return
  const newWidth = canvas.clientWidth
  const newHeight = canvas.clientHeight
  const ratio = Math.min(window.devicePixelRatio || 1, 2)

  for (const flake of flakes) {
    flake.x *= newWidth / (width || newWidth)
    flake.y *= newHeight / (height || newHeight)
  }

  width = newWidth
  height = newHeight
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

  const count = Math.min(props.maxFlakes, Math.round(width * height / props.areaPerFlake))
  flakes.length = Math.min(flakes.length, count)
  while (flakes.length < count) {
    flakes.push(createFlake())
  }
  flakes.sort((a, b) => a.depth - b.depth)
}

function createPile(target) {
  const pileCanvas = document.createElement('canvas')
  pileCanvas.setAttribute('aria-hidden', 'true')
  pileCanvas.style.cssText = `position: absolute; z-index: ${props.zIndex - 1}; pointer-events: none; display: none;`
  document.body.appendChild(pileCanvas)

  return {
    target,
    canvas: pileCanvas,
    ctx: pileCanvas.getContext('2d'),
    seed: random(0, 100),
    width: 0,
    height: 0,
    snow: [],
    lastSeen: elapsed,
    visible: false,
    dirty: false
  }
}

function getImageTops(image, columns, targetHeight) {
  const tops = new Array(columns).fill(0)

  try {
    const rows = Math.min(Math.ceil(targetHeight), 400)
    const sample = document.createElement('canvas')
    sample.width = columns
    sample.height = rows
    const sampleCtx = sample.getContext('2d', { willReadFrequently: true })
    sampleCtx.drawImage(image, 0, 0, columns, rows)
    const data = sampleCtx.getImageData(0, 0, columns, rows).data

    for (let i = 0; i < columns; i++) {
      let row = 0
      while (row < rows && data[(row * columns + i) * 4 + 3] < 128) {
        row++
      }
      tops[i] = row / rows * targetHeight
    }
  } catch {
    // 跨域图片无法读取像素，退化为矩形顶部
  }

  return tops
}

function buildPile(pile, newWidth, newHeight) {
  const columns = Math.max(2, Math.round(newWidth / PILE_STEP) + 1)
  const oldSnow = pile.snow
  const radius = Math.min(parseFloat(getComputedStyle(pile.target).borderTopLeftRadius) || 0, newHeight / 2, newWidth / 2)
  const maxSnow = Math.min(18, 5 + newHeight * 0.1)

  pile.width = newWidth
  pile.height = newHeight
  pile.step = newWidth / (columns - 1)
  pile.tops = pile.target.tagName === 'IMG'
    ? getImageTops(pile.target, columns, newHeight)
    : new Array(columns).fill(0)

  for (let i = 0; i < columns; i++) {
    const edge = Math.min(i, columns - 1 - i) * pile.step
    if (edge < radius) {
      pile.tops[i] = Math.max(pile.tops[i], radius - Math.sqrt(radius * radius - (radius - edge) * (radius - edge)))
    }
  }

  const solid = pile.tops.map(top => top < newHeight / 2)
  const edges = new Array(columns).fill(0)
  for (let i = 0; i < columns; i++) {
    edges[i] = solid[i] ? (i ? edges[i - 1] + pile.step : 0) : 0
  }
  for (let i = columns - 1; i >= 0; i--) {
    edges[i] = Math.min(edges[i], solid[i] && i < columns - 1 ? edges[i + 1] + pile.step : 0)
  }

  pile.caps = pile.tops.map((top, i) => {
    const x = i * pile.step
    const slope = Math.abs(pile.tops[Math.min(i + 1, columns - 1)] - pile.tops[Math.max(i - 1, 0)]) / (pile.step * 2)
    const bumps = 0.78 + Math.sin(x * 0.021 + pile.seed) * 0.13 + Math.sin(x * 0.057 + pile.seed * 2) * 0.09
    const taper = Math.pow(Math.sin(Math.min(edges[i] / 26, 1) * Math.PI / 2), 0.7)
    return solid[i] ? maxSnow * bumps * taper / (1 + (edges[i] > radius ? slope * slope : 0)) : 0
  })

  pile.snow = pile.caps.map((cap, i) => {
    const old = oldSnow.length ? oldSnow[Math.round(i / (columns - 1) * (oldSnow.length - 1))] : 0
    return Math.min(old, cap)
  })

  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const deepest = Math.max(0, ...pile.tops.filter((top, i) => solid[i]))
  const canvasWidth = Math.ceil(newWidth)
  const canvasHeight = Math.ceil(maxSnow + deepest + PILE_MARGIN * 2)
  pile.offset = maxSnow + PILE_MARGIN
  pile.canvas.width = Math.round(canvasWidth * ratio)
  pile.canvas.height = Math.round(canvasHeight * ratio)
  pile.canvas.style.width = canvasWidth + 'px'
  pile.canvas.style.height = canvasHeight + 'px'
  pile.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  pile.dirty = true
}

function updatePiles() {
  const rects = piles.map(pile => pile.target.getBoundingClientRect())

  piles.forEach((pile, index) => {
    const rect = rects[index]
    const target = pile.target
    const ready = target.tagName !== 'IMG' || (target.complete && target.naturalWidth > 0)
    const shown = ready && rect.width > 0 && rect.height > 0 && !target.closest('.collapsing') && target.isConnected
    pile.canvas.style.display = shown ? 'block' : 'none'
    pile.visible = shown && rect.bottom > 0 && rect.top < height + 50

    if (!shown) {
      pile.lastSeen = elapsed
      return
    }

    if (!pile.visible) {
      return
    }

    if (Math.abs(rect.width - pile.width) > 0.5 || Math.abs(rect.height - pile.height) > 0.5) {
      buildPile(pile, rect.width, rect.height)
    }

    // 元素滚出视口期间「错过的」积雪，回来时一次性补齐
    const missed = elapsed - pile.lastSeen
    pile.lastSeen = elapsed
    if (missed > 0.5) {
      pile.snow = pile.snow.map((snow, i) => {
        const cap = pile.caps[i]
        return cap > 0 ? cap - (cap - snow) * Math.exp(-missed * props.pileGrowth / cap) : 0
      })
      pile.dirty = true
    }

    pile.left = rect.left
    pile.top = rect.top

    const left = (rect.left + window.scrollX).toFixed(1) + 'px'
    const top = (rect.top + window.scrollY - pile.offset).toFixed(1) + 'px'
    if (pile.canvas.style.left !== left) pile.canvas.style.left = left
    if (pile.canvas.style.top !== top) pile.canvas.style.top = top
  })
}

function land(flake, previousY) {
  for (const pile of piles) {
    const x = flake.x - pile.left
    if (!pile.visible || x < 0 || x > pile.width) continue

    const column = Math.round(x / pile.step)
    const surface = pile.top + pile.tops[column] - pile.snow[column]
    if (pile.caps[column] <= 0 || previousY >= surface || flake.y < surface) continue

    const amount = Math.min(flake.size * 0.4, 4)
    const reach = Math.ceil(PILE_SPREAD * 2.5 / pile.step)
    for (let i = Math.max(0, column - reach); i <= Math.min(pile.snow.length - 1, column + reach); i++) {
      const cap = pile.caps[i]
      if (cap > 0) {
        const distance = (i - column) * pile.step / PILE_SPREAD
        pile.snow[i] += amount * Math.exp(-distance * distance / 2) * Math.max(0, 1 - pile.snow[i] / cap)
        pile.snow[i] = Math.min(pile.snow[i], cap)
      }
    }
    pile.dirty = true

    flake.x = random(0, width)
    flake.y = -flake.size
    flake.pushX = flake.pushY = 0
    return
  }
}

function drawPile(pile) {
  const c = pile.ctx
  const last = pile.snow.length - 1

  const fill = (part, color, blur) => {
    c.fillStyle = color
    c.shadowBlur = blur
    c.beginPath()
    for (let start = 0; start <= last; start++) {
      if (pile.caps[start] <= 0) continue

      let end = start
      while (end < last && pile.caps[end + 1] > 0) end++

      const from = Math.max(start - 1, 0)
      const to = Math.min(end + 1, last)
      const bottom = i => pile.offset + pile.tops[clamp(i, start, end)] + Math.min(pile.snow[i], 1.5)
      const top = i => pile.offset + pile.tops[clamp(i, start, end)] - pile.snow[i] * part

      c.moveTo(from * pile.step, bottom(from))
      for (let i = from; i <= to; i++) c.lineTo(i * pile.step, top(i))
      for (let i = to; i >= from; i--) c.lineTo(i * pile.step, bottom(i))
      c.closePath()
      start = end
    }
    c.fill()
  }

  c.clearRect(0, 0, pile.canvas.width, pile.canvas.height)
  c.shadowColor = 'rgba(225, 238, 255, 0.8)'
  fill(1, '#f6faff', 3)
  fill(0.55, 'rgba(178, 205, 236, 0.35)', 0)
  fill(0.25, 'rgba(150, 184, 224, 0.35)', 0)
  pile.dirty = false
}

function update(flake, dt, wind, scroll) {
  const previousY = flake.y
  const sway = Math.sin(elapsed * flake.swaySpeed + flake.phase) * 14
  const dx = flake.x - mouseX
  const dy = flake.y - mouseY
  const distance = Math.hypot(dx, dy)

  if (distance > 0 && distance < MOUSE_RADIUS) {
    const force = (1 - distance / MOUSE_RADIUS) * 420 * flake.depth * dt
    flake.pushX += dx / distance * force
    flake.pushY += dy / distance * force
  }

  const damping = Math.exp(-1.8 * dt)
  flake.pushX *= damping
  flake.pushY *= damping

  flake.x += ((wind + sway) * flake.depth + flake.pushX) * dt
  flake.y += (18 + 62 * flake.depth + flake.pushY) * dt - scroll * flake.depth * 0.35
  flake.angle += flake.spin * dt

  flake.x = wrap(flake.x, -flake.size, width + flake.size)
  flake.y = wrap(flake.y, -flake.size, height + flake.size)

  if (flake.lands && Math.abs(scroll) < 2) {
    land(flake, previousY)
  }
}

function draw(flake, fade) {
  const half = flake.size / 2
  ctx.globalAlpha = flake.alpha * fade

  if (flake.spin) {
    ctx.save()
    ctx.translate(flake.x, flake.y)
    ctx.rotate(flake.angle)
    ctx.drawImage(flake.sprite, -half, -half, flake.size, flake.size)
    ctx.restore()
  } else {
    ctx.drawImage(flake.sprite, flake.x - half, flake.y - half, flake.size, flake.size)
  }
}

function frame(time) {
  if (reducedMotion.matches) {
    teardown()
    return
  }

  const dt = Math.min((time - (lastTime || time)) / 1000, 0.05)
  lastTime = time
  elapsed += dt

  const scroll = window.scrollY - lastScroll
  lastScroll = window.scrollY

  const wind = Math.sin(elapsed * 0.13) * 32 + Math.sin(elapsed * 0.37 + 1) * 16
  const fade = Math.min(elapsed / FADE_IN_SECONDS, 1)

  updatePiles()
  ctx.clearRect(0, 0, width, height)
  for (const flake of flakes) {
    update(flake, dt, wind, scroll)
    draw(flake, fade)
  }
  for (const pile of piles) {
    if (pile.visible && pile.dirty) drawPile(pile)
  }

  rafId = requestAnimationFrame(frame)
}

function onPointerMove(event) {
  if (event.pointerType === 'mouse') {
    mouseX = event.clientX
    mouseY = event.clientY
  }
}

function onPointerLeave() {
  mouseX = mouseY = -9999
}

function clearPiles() {
  for (const pile of piles) pile.canvas.remove()
  piles = []
}

function refreshPiles() {
  clearPiles()
  piles = Array.from(document.querySelectorAll(props.targets))
    .filter(target => !target.closest(props.excluded))
    .map(createPile)
  lastScroll = window.scrollY
}

function teardown() {
  if (!running) return
  running = false
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
  window.removeEventListener('pointermove', onPointerMove)
  document.documentElement.removeEventListener('pointerleave', onPointerLeave)
  clearPiles()
  if (canvas) canvas.remove()
  canvas = ctx = null
  flakes = []
  mouseX = mouseY = -9999
}

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (reducedMotion.matches) return

  canvas = document.createElement('canvas')
  ctx = canvas.getContext('2d')
  if (!ctx) return

  softDot = createDot(0.35)
  blurryDot = createDot(0.05)
  crystals = [
    createCrystal([[0.45, 0.32], [0.72, 0.2]], 0),
    createCrystal([[0.62, 0.3]], 0.34),
    createCrystal([[0.35, 0.2], [0.58, 0.28], [0.8, 0.15]], 0)
  ]

  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: ${props.zIndex}; pointer-events: none;`
  document.body.appendChild(canvas)

  refreshPiles()
  resize()
  lastScroll = window.scrollY
  running = true

  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerLeave)
  rafId = requestAnimationFrame(frame)
})

onUnmounted(teardown)

// VitePress 是 SPA：路由切换后重建积雪目标，避免画布绑定到旧页面的 DOM
watch(
  () => route.path,
  () => nextTick(() => {
    if (running) refreshPiles()
  })
)
</script>
