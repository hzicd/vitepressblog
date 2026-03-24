<!-- 烟花组件 -->
<template>
  <div
    ref="containerRef"
    data-slot="fireworks-background"
    :class="['relative size-full overflow-hidden', className]"
    v-bind="$attrs"
  >
    <canvas
      v-bind="canvasProps"
      ref="canvasRef"
      :class="['absolute inset-0 size-full', canvasProps?.className]"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  population: {
    type: Number,
    default: 1
  },
  color: {
    type: [String, Array],
    default: undefined
  },
  fireworkSpeed: {
    type: [Object, Number],
    default: () => ({ min: 4, max: 8 })
  },
  fireworkSize: {
    type: [Object, Number],
    default: () => ({ min: 2, max: 5 })
  },
  particleSpeed: {
    type: [Object, Number],
    default: () => ({ min: 2, max: 7 })
  },
  particleSize: {
    type: [Object, Number],
    default: () => ({ min: 1, max: 5 })
  },
  className: {
    type: String,
    default: ''
  },
  canvasProps: {
    type: Object,
    default: () => ({})
  }
})

const canvasRef = ref(null)
const containerRef = ref(null)

const rand = (min, max) => Math.random() * (max - min) + min

const randInt = (min, max) => Math.floor(Math.random() * (max - min) + min)

const randColor = () => `hsl(${randInt(0, 360)}, 100%, 50%)`

const getValueByRange = (range) => {
  if (typeof range === 'number') {
    return range
  }
  return rand(range.min, range.max)
}

const getColor = (color) => {
  if (Array.isArray(color)) {
    return color[randInt(0, color.length)] ?? randColor()
  }
  return color ?? randColor()
}

function createParticle(x, y, color, speed, direction, gravity, friction, size) {
  const vx = Math.cos(direction) * speed
  const vy = Math.sin(direction) * speed
  const alpha = 1
  const decay = rand(0.005, 0.02)

  return {
    x,
    y,
    color,
    speed,
    direction,
    vx,
    vy,
    gravity,
    friction,
    alpha,
    decay,
    size,
    update() {
      this.vx *= this.friction
      this.vy *= this.friction
      this.vy += this.gravity
      this.x += this.vx
      this.y += this.vy
      this.alpha -= this.decay
    },
    draw(ctx) {
      ctx.save()
      ctx.globalAlpha = this.alpha
      ctx.beginPath()
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
      ctx.fillStyle = this.color
      ctx.fill()
      ctx.restore()
    },
    isAlive() {
      return this.alpha > 0
    }
  }
}

function createFirework(x, y, targetY, color, speed, size, particleSpeed, particleSize, onExplode) {
  const angle = -Math.PI / 2 + rand(-0.3, 0.3)
  const vx = Math.cos(angle) * speed
  const vy = Math.sin(angle) * speed
  const trail = []
  const trailLength = randInt(10, 25)

  return {
    x,
    y,
    targetY,
    color,
    speed,
    size,
    angle,
    vx,
    vy,
    trail,
    trailLength,
    exploded: false,
    update() {
      this.trail.push({ x: this.x, y: this.y })
      if (this.trail.length > this.trailLength) {
        this.trail.shift()
      }
      this.x += this.vx
      this.y += this.vy
      this.vy += 0.02
      if (this.vy >= 0 || this.y <= this.targetY) {
        this.explode()
        return false
      }
      return true
    },
    explode() {
      const numParticles = randInt(50, 150)
      const particles = []
      for (let i = 0; i < numParticles; i++) {
        const particleAngle = rand(0, Math.PI * 2)
        const localParticleSpeed = getValueByRange(particleSpeed)
        const localParticleSize = getValueByRange(particleSize)
        particles.push(
          createParticle(
            this.x,
            this.y,
            this.color,
            localParticleSpeed,
            particleAngle,
            0.05,
            0.98,
            localParticleSize
          )
        )
      }
      onExplode(particles)
    },
    draw(ctx) {
      ctx.save()
      ctx.beginPath()
      if (this.trail.length > 1) {
        ctx.moveTo(this.trail[0]?.x ?? this.x, this.trail[0]?.y ?? this.y)
        for (const point of this.trail) {
          ctx.lineTo(point.x, point.y)
        }
      } else {
        ctx.moveTo(this.x, this.y)
        ctx.lineTo(this.x, this.y)
      }
      ctx.strokeStyle = this.color
      ctx.lineWidth = this.size
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.restore()
    }
  }
}

onMounted(() => {
  const canvas = canvasRef.value
  const container = containerRef.value
  if (!canvas || !container) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  let maxX = container.offsetWidth
  let maxY = container.offsetHeight
  canvas.width = maxX
  canvas.height = maxY

  const setCanvasSize = () => {
    maxX = container.offsetWidth
    maxY = container.offsetHeight
    canvas.width = maxX
    canvas.height = maxY
  }
  window.addEventListener('resize', setCanvasSize)

  const explosions = []
  const fireworks = []

  const handleExplosion = (particles) => {
    explosions.push(...particles)
  }

  const launchFirework = () => {
    const x = rand(50, maxX - 50)
    const y = maxY
    const targetY = rand(maxY * 0.1, maxY * 0.4)
    const fireworkColor = getColor(props.color)
    const speed = getValueByRange(props.fireworkSpeed)
    const size = getValueByRange(props.fireworkSize)
    fireworks.push(
      createFirework(
        x,
        y,
        targetY,
        fireworkColor,
        speed,
        size,
        props.particleSpeed,
        props.particleSize,
        handleExplosion
      )
    )
    const timeout = rand(300, 800) / props.population
    setTimeout(launchFirework, timeout)
  }

  launchFirework()

  let animationFrameId
  const animate = () => {
    ctx.clearRect(0, 0, maxX, maxY)

    for (let i = fireworks.length - 1; i >= 0; i--) {
      const firework = fireworks[i]
      if (!firework?.update()) {
        fireworks.splice(i, 1)
      } else {
        firework.draw(ctx)
      }
    }

    for (let i = explosions.length - 1; i >= 0; i--) {
      const particle = explosions[i]
      particle?.update()
      if (particle?.isAlive()) {
        particle.draw(ctx)
      } else {
        explosions.splice(i, 1)
      }
    }

    animationFrameId = requestAnimationFrame(animate)
  }

  animate()

  const handleClick = (event) => {
    const x = event.clientX
    const y = maxY
    const targetY = event.clientY
    const fireworkColor = getColor(props.color)
    const speed = getValueByRange(props.fireworkSpeed)
    const size = getValueByRange(props.fireworkSize)
    fireworks.push(
      createFirework(
        x,
        y,
        targetY,
        fireworkColor,
        speed,
        size,
        props.particleSpeed,
        props.particleSize,
        handleExplosion
      )
    )
  }

  container.addEventListener('click', handleClick)

  window.cleanup = () => {
    window.removeEventListener('resize', setCanvasSize)
    container.removeEventListener('click', handleClick)
    cancelAnimationFrame(animationFrameId)
  }
})

onBeforeUnmount(() => {
  if (window.cleanup) {
    window.cleanup()
  }
})

defineExpose({
  container: containerRef
})
</script>

<style scoped>
</style>
