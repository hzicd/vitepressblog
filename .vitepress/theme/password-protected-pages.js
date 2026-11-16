// 密码保护页面配置文件
// 可以单独维护，方便后期修改

// 配置需要密码保护的页面
export const protectedPages = {
  // 测试页面
  '/test-password-protection': {
    password: '123456',
    expire: 24 * 60 * 60 * 1000
    },
  '/Life_log/life_log': {password: 'life666'},
  '/Life_log/life_list/2025-7-15': {password: 'm666.'},
  '/Life_log/life_list/2025-10-12': {password: 'pdl666.'},
  '/Life_log/life_list/2026-1-29': {password: 'hz666.'},
  '/Life_log/life_list/2026-1-31': {password: 'sj666.'},

}

// 节流函数
const throttle = (func, limit) => {
  let lastCall = 0;
  return function (...args) {
    const now = performance.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      func.apply(this, args);
    }
  };
};

// 创建密码验证界面
export const createPasswordGate = (targetPath, pageConfig) => {
  // 创建覆盖层，深色背景
  const overlay = document.createElement('div')
  overlay.id = 'passwordOverlay'
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: #0a0a0a;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 99999;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    overflow: hidden;
  `
  
  // 创建画布容器
  const canvasWrapper = document.createElement('div')
  canvasWrapper.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  `
  
  // 创建画布
  const canvas = document.createElement('canvas')
  canvas.style.cssText = `
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  `
  
  canvasWrapper.appendChild(canvas)
  overlay.appendChild(canvasWrapper)
  
  // 点阵配置
  const dotConfig = {
    dotSize: 3,
    gap: 24,
    baseColor: '#1a1a1a',
    activeColor: '#27FF64',
    proximity: 120,
    speedTrigger: 80,
    shockRadius: 200,
    shockStrength: 4,
    maxSpeed: 3000,
    resistance: 600,
    returnDuration: 1.2
  }
  
  // 点阵数据
  let dots = []
  let rafId = null
  
  // 鼠标指针状态
  const pointer = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    lastTime: 0,
    lastX: 0,
    lastY: 0
  }
  
  // 颜色转换函数
  function hexToRgb(hex) {
    const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
    if (!m) return { r: 0, g: 0, b: 0 };
    return {
      r: parseInt(m[1], 16),
      g: parseInt(m[2], 16),
      b: parseInt(m[3], 16)
    };
  }
  
  const baseRgb = hexToRgb(dotConfig.baseColor)
  const activeRgb = hexToRgb(dotConfig.activeColor)
  
  // 构建点阵网格
  function buildGrid() {
    const rect = overlay.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
    
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)
    
    const cols = Math.floor((rect.width + dotConfig.gap) / (dotConfig.dotSize + dotConfig.gap))
    const rows = Math.floor((rect.height + dotConfig.gap) / (dotConfig.dotSize + dotConfig.gap))
    const cell = dotConfig.dotSize + dotConfig.gap
    
    const gridW = cell * cols - dotConfig.gap
    const gridH = cell * rows - dotConfig.gap
    
    const extraX = rect.width - gridW
    const extraY = rect.height - gridH
    
    const startX = extraX / 2 + dotConfig.dotSize / 2
    const startY = extraY / 2 + dotConfig.dotSize / 2
    
    dots = []
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const cx = startX + x * cell
        const cy = startY + y * cell
        dots.push({ cx, cy, xOffset: 0, yOffset: 0, _inertiaApplied: false })
      }
    }
  }
  
  // 绘制点阵
  function draw() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    const { x: px, y: py } = pointer
    const proxSq = dotConfig.proximity * dotConfig.proximity
    
    for (const dot of dots) {
      const ox = dot.cx + dot.xOffset
      const oy = dot.cy + dot.yOffset
      const dx = dot.cx - px
      const dy = dot.cy - py
      const dsq = dx * dx + dy * dy
      
      let style = dotConfig.baseColor
      if (dsq <= proxSq) {
        const dist = Math.sqrt(dsq)
        const t = 1 - dist / dotConfig.proximity
        const r = Math.round(baseRgb.r + (activeRgb.r - baseRgb.r) * t)
        const g = Math.round(baseRgb.g + (activeRgb.g - baseRgb.g) * t)
        const b = Math.round(baseRgb.b + (activeRgb.b - baseRgb.b) * t)
        style = `rgb(${r},${g},${b})`
      }
      
      ctx.beginPath()
      ctx.arc(ox, oy, dotConfig.dotSize / 2, 0, Math.PI * 2)
      ctx.fillStyle = style
      ctx.fill()
    }
    
    rafId = requestAnimationFrame(draw)
  }
  
  // 鼠标移动处理
  function onMove(e) {
    const now = performance.now()
    const dt = pointer.lastTime ? now - pointer.lastTime : 16
    const dx = e.clientX - pointer.lastX
    const dy = e.clientY - pointer.lastY
    let vx = (dx / dt) * 1000
    let vy = (dy / dt) * 1000
    let speed = Math.hypot(vx, vy)
    
    if (speed > dotConfig.maxSpeed) {
      const scale = dotConfig.maxSpeed / speed
      vx *= scale
      vy *= scale
      speed = dotConfig.maxSpeed
    }
    
    pointer.lastTime = now
    pointer.lastX = e.clientX
    pointer.lastY = e.clientY
    pointer.vx = vx
    pointer.vy = vy
    pointer.speed = speed
    
    const rect = canvas.getBoundingClientRect()
    pointer.x = e.clientX - rect.left
    pointer.y = e.clientY - rect.top
    
    // 使用 GSAP 实现惯性效果
    if (typeof window !== 'undefined' && window.gsap) {
      for (const dot of dots) {
        const dist = Math.hypot(dot.cx - pointer.x, dot.cy - pointer.y)
        if (speed > dotConfig.speedTrigger && dist < dotConfig.proximity && !dot._inertiaApplied) {
          dot._inertiaApplied = true
          window.gsap.killTweensOf(dot)
          const pushX = (dot.cx - pointer.x + vx * 0.005) * 0.3
          const pushY = (dot.cy - pointer.y + vy * 0.005) * 0.3
          window.gsap.to(dot, {
            inertia: { xOffset: pushX, yOffset: pushY, resistance: dotConfig.resistance },
            onComplete: () => {
              window.gsap.to(dot, {
                xOffset: 0,
                yOffset: 0,
                duration: dotConfig.returnDuration,
                ease: 'elastic.out(1,0.75)'
              })
              dot._inertiaApplied = false
            }
          })
        }
      }
    }
  }
  
  // 点击处理
  function onClick(e) {
    const rect = canvas.getBoundingClientRect()
    const cx = e.clientX - rect.left
    const cy = e.clientY - rect.top
    
    if (typeof window !== 'undefined' && window.gsap) {
      for (const dot of dots) {
        const dist = Math.hypot(dot.cx - cx, dot.cy - cy)
        if (dist < dotConfig.shockRadius && !dot._inertiaApplied) {
          dot._inertiaApplied = true
          window.gsap.killTweensOf(dot)
          const falloff = Math.max(0, 1 - dist / dotConfig.shockRadius)
          const pushX = (dot.cx - cx) * dotConfig.shockStrength * falloff * 0.5
          const pushY = (dot.cy - cy) * dotConfig.shockStrength * falloff * 0.5
          window.gsap.to(dot, {
            inertia: { xOffset: pushX, yOffset: pushY, resistance: dotConfig.resistance },
            onComplete: () => {
              window.gsap.to(dot, {
                xOffset: 0,
                yOffset: 0,
                duration: dotConfig.returnDuration,
                ease: 'elastic.out(1,0.75)'
              })
              dot._inertiaApplied = false
            }
          })
        }
      }
    }
  }
  
  const throttledMove = throttle(onMove, 50)
  
  // 添加事件监听
  window.addEventListener('mousemove', throttledMove, { passive: true })
  window.addEventListener('click', onClick)
  window.addEventListener('resize', buildGrid)
  
  // 清理函数
  const cleanup = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
    }
    window.removeEventListener('mousemove', throttledMove)
    window.removeEventListener('click', onClick)
    window.removeEventListener('resize', buildGrid)
    if (typeof window !== 'undefined' && window.gsap) {
      dots.forEach(dot => window.gsap.killTweensOf(dot))
    }
  }
  
  // 将清理函数存储到 overlay 上，以便后续调用
  overlay._cleanup = cleanup
  
  // 创建密码容器，深色玻璃态设计
  const container = document.createElement('div')
  container.style.cssText = `
    background: rgba(20, 20, 20, 0.85);
    backdrop-filter: blur(20px);
    padding: 3rem;
    border-radius: 24px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    text-align: center;
    width: 100%;
    max-width: 480px;
    animation: slideUp 0.6s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    border: 1px solid rgba(39, 255, 100, 0.2);
    position: relative;
    overflow: hidden;
  `

  // 创建内容，现代化设计风格
  container.innerHTML = `
    <style>
      /* 容器入场动画 */
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(60px) scale(0.9);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      
      /* 错误抖动动画 */
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
      }
      
      /* 按钮脉冲动画 */
      @keyframes buttonPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(39, 255, 100, 0.4); }
        70% { box-shadow: 0 0 0 20px rgba(39, 255, 100, 0); }
      }
      
      /* 主容器 */
      .password-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        z-index: 2;
      }
      
      /* 锁图标 */
      .secure-icon {
        font-size: 5rem;
        margin-bottom: 1.5rem;
      }
      
      /* 标题 */
      h2 {
        margin: 0 0 1.5rem 0;
        font-size: 2rem;
        font-weight: 700;
        color: #ffffff;
        background: none;
        background-clip: none;
        -webkit-background-clip: none;
        -webkit-text-fill-color: #ffffff;
        letter-spacing: -0.5px;
        position: relative;
        z-index: 10;
        white-space: nowrap;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      
      /* 网站图标 */
      .site-icon {
        font-size: 1.5rem;
        cursor: pointer;
        transition: transform 0.3s ease;
      }
      
      .site-icon:hover {
        transform: scale(1.1);
      }
      
      .site-icon:active {
        transform: scale(0.95);
      }
      
      /* 图标切换动画 */
      @keyframes iconSwitch {
        0% {
          transform: rotate(0deg) scale(1);
          opacity: 1;
        }
        50% {
          transform: rotate(180deg) scale(0.5);
          opacity: 0;
        }
        100% {
          transform: rotate(360deg) scale(1);
          opacity: 1;
        }
      }
      
      .site-icon.switching {
        animation: iconSwitch 0.5s ease-in-out;
      }
      
      /* 描述文字 */
      .desc {
        margin: 0 0 2.5rem 0;
        color: #a0a0a0;
        font-size: 1.125rem;
        line-height: 1.6;
        max-width: 380px;
      }
      
      /* 输入框容器 */
      .input-wrapper {
        width: 100%;
        margin-bottom: 1.5rem;
        position: relative;
      }
      
      /* 输入框 */
      #passwordInput {
        width: 100%;
        padding: 1.25rem 1.5rem;
        font-size: 1.125rem;
        border: 2px solid #333;
        border-radius: 16px;
        background: rgba(30, 30, 30, 0.8);
        color: #ffffff;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-sizing: border-box;
        font-weight: 500;
      }
      
      /* 输入框聚焦 */
      #passwordInput:focus {
        outline: none;
        border-color: #27FF64;
        background: rgba(30, 30, 30, 0.95);
        box-shadow: 0 0 0 4px rgba(39, 255, 100, 0.1), 0 8px 32px rgba(39, 255, 100, 0.2);
        transform: translateY(-2px);
      }
      
      /* 输入框占位符 */
      #passwordInput::placeholder {
        color: #666;
        font-weight: 400;
      }
      
      /* 按钮 */
      #verifyBtn {
        width: 100%;
        padding: 1.25rem 2rem;
        font-size: 1.125rem;
        font-weight: 700;
        color: #0a0a0a;
        background: #27FF64;
        border: none;
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        text-transform: uppercase;
        letter-spacing: 0.75px;
        box-shadow: 0 8px 25px rgba(39, 255, 100, 0.4);
        animation: buttonPulse 2s infinite;
      }
      
      /* 按钮悬停 */
      #verifyBtn:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 40px rgba(39, 255, 100, 0.5);
        background: #2AFF6E;
      }
      
      /* 按钮点击 */
      #verifyBtn:active {
        transform: translateY(-1px);
        box-shadow: 0 6px 20px rgba(39, 255, 100, 0.4);
      }
      

      
      /* 错误消息 */
      #errorMessage {
        margin: 1.25rem 0 0 0;
        color: #ff6b6b;
        font-size: 1rem;
        font-weight: 600;
        animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
      }
      
      /* 辅助文字 */
      .helper {
        margin: 2rem 0 0 0;
        color: #666;
        font-size: 0.875rem;
        font-weight: 500;
      }
      
      /* 装饰线条 */
      .decor-line {
        display: none;
      }

      /* 左上角返回按钮 */
      #backButton {
        position: absolute;
        top: 1.25rem;
        left: 1.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.1);
        border: 2px solid rgba(255, 255, 255, 0.2);
        color: #a0a0a0;
        cursor: pointer;
        padding: 8px;
        border-radius: 12px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 10;
      }

      #backButton:hover {
        background: rgba(255, 255, 255, 0.15);
        border-color: #27FF64;
        color: #27FF64;
        transform: translateX(-3px);
      }

      #backButton svg {
        width: 20px;
        height: 20px;
      }

      /* 右上角首页按钮 */
      #homeButton {
        position: absolute;
        top: 1.25rem;
        right: 1.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.1);
        border: 2px solid rgba(255, 255, 255, 0.2);
        color: #a0a0a0;
        cursor: pointer;
        padding: 8px;
        border-radius: 12px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 10;
      }

      #homeButton:hover {
        background: rgba(255, 255, 255, 0.15);
        border-color: #27FF64;
        color: #27FF64;
        transform: translateX(3px);
      }

      #homeButton svg {
        width: 20px;
        height: 20px;
      }
    </style>
    <button id="backButton" title="返回上一页">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m15 18-6-6 6-6"/>
      </svg>
    </button>
    <button id="homeButton" title="返回首页">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    </button>
    <div class="password-container">
        <h2><span class="site-icon" id="siteIcon">
          <!-- 在这里粘贴您的 SVG 代码 -->
          <svg t="1774332595771" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4854" width="32" height="32"><path d="M920.50993 177.236945A136.414777 136.414777 0 0 0 818.979148 55.142965a1199.825795 1199.825795 0 0 0-306.611948-36.719993A1198.173395 1198.173395 0 0 0 205.020852 55.142965 136.781977 136.781977 0 0 0 102.93927 177.236945v271.360753a601.289897 601.289897 0 0 0 282.376752 521.056711 263.098755 263.098755 0 0 0 83.354385 32.497195 291.00595 291.00595 0 0 0 38.188794 3.121199h10.281598a296.881149 296.881149 0 0 0 38.372394-3.121199 264.016755 264.016755 0 0 0 83.170785-32.497195 601.289897 601.289897 0 0 0 282.376752-521.056711z" fill="#CAF6CA" p-id="4855"></path><path d="M506.859201 1024h-4.039199a344.433541 344.433541 0 0 1-36.719994-3.304799 285.497951 285.497951 0 0 1-89.963985-35.067594C190.700055 869.592426 84.579273 673.87486 84.579273 448.597698V177.236945A155.325573 155.325573 0 0 1 199.880053 36.782969a1238.748989 1238.748989 0 0 1 312.119947-36.719994 1239.483388 1239.483388 0 0 1 312.119947 36.719994 154.958374 154.958374 0 0 1 114.74998 139.535976v272.278753c0 225.277162-106.120782 420.994728-291.00595 536.662709a284.763551 284.763551 0 0 1-89.780385 35.067594 352.87914 352.87914 0 0 1-37.637993 3.304799H506.859201zM510.5312 36.782969A1146.765404 1146.765404 0 0 0 209.978052 72.034163 117.87118 117.87118 0 0 0 121.299267 178.154944v270.442754C121.299267 661.022862 221.17765 844.622831 395.04682 954.782812a251.715557 251.715557 0 0 0 76.744787 30.110395 312.119947 312.119947 0 0 0 35.801994 2.753999h8.996398a320.565545 320.565545 0 0 0 35.801994-2.753999A252.633557 252.633557 0 0 0 628.95318 954.782812c174.05277-110.159981 273.747553-293.75995 273.747553-506.185114V177.604144a117.87118 117.87118 0 0 0-88.127985-105.569981A1148.968604 1148.968604 0 0 0 512.3672 36.782969z" fill="#296629" p-id="4856"></path><path d="M197.126054 168.424146c36.719994-18.359997 86.842785-26.989195 154.774773-2.753999 0 0 65.361589 29.926795 91.799985 69.584388a25.703996 25.703996 0 0 1-2.2032 29.926795 26.071196 26.071196 0 0 1-35.618394 4.222799c-20.012397-18.359997-72.338388-68.849988-132.008377-81.151186a174.78717 174.78717 0 0 0-71.053188-2.0196 9.547198 9.547198 0 0 1-5.691599-17.809197zM847.069943 168.424146c-36.719994-18.359997-86.842785-26.989195-154.774774-2.753999 0 0-65.361589 29.926795-92.901584 69.584388a26.071196 26.071196 0 0 0 38.005194 34.149594c20.012397-18.359997 72.154788-68.849988 131.824777-81.151186a175.70517 175.70517 0 0 1 71.236788-2.0196 9.547198 9.547198 0 0 0 6.609599-17.809197z" fill="#296629" p-id="4857"></path><path d="M408.816818 407.471305H231.459248a18.359997 18.359997 0 0 1-15.605997-25.153195c11.015998-22.031996 38.372393-50.673591 104.651982-50.673592s93.635984 28.641595 104.835582 50.673592a18.359997 18.359997 0 0 1-16.523997 25.153195z" fill="#6BB36B" p-id="4858"></path><path d="M408.816818 425.831302H231.459248a36.719994 36.719994 0 0 1-32.129995-51.775191c11.566798-22.766396 42.595193-60.77159 121.17598-60.77159s110.159981 38.005194 121.175979 60.77159a34.700394 34.700394 0 0 1-1.4688 34.516794 35.618394 35.618394 0 0 1-31.395594 17.258397z m-89.045985-75.826787c-44.247592 0-74.908787 14.137198-88.311585 40.575593l176.62317-1.4688c-13.586398-25.153196-44.063992-39.106793-88.311585-39.106793z" fill="#296629" p-id="4859"></path><path d="M798.966751 407.471305h-178.09197a18.359997 18.359997 0 0 1-15.605997-25.153195c11.015998-22.031996 38.372393-50.673591 104.651982-50.673592s93.635984 28.641595 104.835582 50.673592a18.359997 18.359997 0 0 1-15.789597 25.153195z" fill="#6BB36B" p-id="4860"></path><path d="M798.966751 425.831302h-178.09197a36.719994 36.719994 0 0 1-32.129994-51.775191c11.566798-22.766396 42.595193-60.77159 121.175979-60.77159s110.159981 38.005194 121.17598 60.77159a34.700394 34.700394 0 0 1-1.4688 34.516794 35.618394 35.618394 0 0 1-30.661195 17.258397z m-89.045985-75.826787c-44.247592 0-74.908787 14.137198-88.311585 40.575593l176.62317-1.4688c-13.586398-25.153196-44.063992-39.106793-88.311585-39.106793z" fill="#296629" p-id="4861"></path><path d="M266.159642 651.659264s42.044393 121.910379 102.081583 145.411175a468.91432 468.91432 0 0 0 259.059555 10.832398 169.646371 169.646371 0 0 0 119.52358-139.352376 861.818253 861.818253 0 0 1-179.560769 76.377587l-50.489992-55.079991-53.243991 51.040791S340.150429 734.462849 266.159642 651.659264z" fill="#6BB36B" p-id="4862"></path><path d="M470.139207 444.191299V532.502884a47.001592 47.001592 0 0 1-21.664796 44.063992c-8.629199 3.488399-25.153196 6.425999-25.703996 26.071196a34.516794 34.516794 0 0 0 30.844795 34.700394c13.402798 1.1016 19.645197 1.1016 25.887596 9.363598s5.140799 18.359997 33.965994 18.359997c29.008795 0 27.907195-10.281598 34.149594-18.359997s12.301198-8.261999 25.703996-9.363598a34.700394 34.700394 0 0 0 31.028394-34.700394c0-19.645197-17.258397-22.582796-25.887595-26.071196a47.368792 47.368792 0 0 1-22.582796-44.063992v-88.311585" fill="#CAF6CA" p-id="4863"></path><path d="M512.5508 684.340058c-28.457995 0-39.106793-8.812798-47.001592-23.133596l-1.6524-2.754a24.418796 24.418796 0 0 0-10.281598-1.835999H451.77921a53.060391 53.060391 0 0 1-47.919592-53.794791 44.247592 44.247592 0 0 1 34.149595-41.309993l2.937599-1.1016A31.762795 31.762795 0 0 0 451.77921 532.502884v-88.311585a18.359997 18.359997 0 0 1 36.719994 0V532.502884a64.076389 64.076389 0 0 1-33.047994 60.955189l-4.59 1.6524c-9.547198 3.488399-9.730798 4.406399-9.730798 8.078399a15.973197 15.973197 0 0 0 13.953598 15.789597h2.203199a43.329593 43.329593 0 0 1 36.719994 16.523997c1.6524 2.2032 2.937599 4.589999 4.406399 6.793199l1.4688 2.754a34.333194 34.333194 0 0 0 13.402798 1.652399c10.832398 0 13.586398-1.6524 13.586397-1.835999l1.4688-2.5704a47.368792 47.368792 0 0 1 4.406399-6.793199 43.329593 43.329593 0 0 1 36.719994-16.523997h2.2032a16.156797 16.156797 0 0 0 13.953597-15.789597c0-3.671999 0-4.589999-9.914398-8.078399l-4.589999-1.6524A64.443589 64.443589 0 0 1 537.520396 532.502884v-88.311585a18.359997 18.359997 0 1 1 36.719993 0V532.502884a31.762795 31.762795 0 0 0 10.465199 26.989195l2.937599 1.1016a44.431192 44.431192 0 0 1 34.149594 41.309993 53.427591 53.427591 0 0 1-47.919592 53.794791h-2.203199a49.388392 49.388392 0 0 0-9.914398 1.1016c-1.1016 1.6524-1.4688 2.5704-2.0196 3.488399-8.078399 15.238797-18.727197 24.051596-47.185192 24.051596z m-13.402798-38.372393z" fill="#296629" p-id="4864"></path><path d="M512 840.400031h-1.4688a332.132343 332.132343 0 0 1-157.528773-30.293994c-71.971188-36.719994-85.741185-125.765979-86.291985-129.621578a18.359997 18.359997 0 0 1 36.719994-5.324399s11.750398 73.439987 66.830388 102.448782a304.041548 304.041548 0 0 0 141.371976 26.071196A304.225148 304.225148 0 0 0 653.739176 777.608842c55.079991-28.457995 66.830389-101.714383 66.830388-102.448782a18.359997 18.359997 0 0 1 36.719994 5.324399c0 3.855599-14.320798 91.799984-86.291985 129.621578a332.132343 332.132343 0 0 1-157.528773 30.293994z" fill="#296629" p-id="4865"></path><path d="M482.624005 661.022862a228.581961 228.581961 0 0 1-33.047994 46.267192 7.160399 7.160399 0 0 1-5.324399 2.0196 335.987943 335.987943 0 0 1-159.915573-65.177989A138.617976 138.617976 0 0 1 231.459248 564.449278c-1.6524-9.914398-5.507999-17.074797-13.219198-14.871597s-9.179998 2.5704-6.609599 24.235196 10.097998 66.463189 31.211995 89.963984a315.791946 315.791946 0 0 0 120.257979 84.272386c55.079991 21.297596 106.855182 21.113996 116.035181 11.933998s58.01759-82.436386 58.01759-82.436386z" fill="#296629" p-id="4866"></path><path d="M543.579195 661.022862a233.17196 233.17196 0 0 0 32.864394 46.267192 7.894799 7.894799 0 0 0 5.507999 2.0196c33.047994-1.4688 93.085184-18.359997 159.731973-65.177989a138.801576 138.801576 0 0 0 52.876791-80.416786c1.6524-9.914398 5.507999-17.074797 13.035598-14.871598s9.363598 2.5704 6.793198 24.235196-10.281598 66.463189-31.211994 89.963985a317.260746 317.260746 0 0 1-120.25798 84.272385c-55.079991 21.297596-107.038782 21.113996-116.03518 11.933998S488.499204 677.546859 488.499204 677.546859z" fill="#296629" p-id="4867"></path></svg>
          
          </span> 安全验证</h2>
        <p class="desc">此文章受密码保护，请输入密码访问</p>
        <div class="input-wrapper">
          <input type="password" placeholder="请输入密码" id="passwordInput" autocomplete="off" />
        </div>
        <button id="verifyBtn">立即验证</button>
        <p id="errorMessage" class="error-message" style="display: none;"></p>
      </div>
  `
  
  overlay.appendChild(container)
  document.body.appendChild(overlay)
  
  // 初始化点阵（在 overlay 添加到 DOM 之后）
  buildGrid()
  draw()
  
  // 获取元素
  const passwordInput = container.querySelector('#passwordInput')
  const verifyBtn = container.querySelector('#verifyBtn')
  const backButton = container.querySelector('#backButton')
  const homeButton = container.querySelector('#homeButton')
  const errorMessage = container.querySelector('#errorMessage')
  
  // 聚焦输入框
  passwordInput.focus()
  
  // 左上角返回按钮点击事件
  backButton.addEventListener('click', () => {
    // 清理动画和事件监听器
    if (overlay._cleanup) {
      overlay._cleanup()
    }
    // 移除密码门
    document.body.removeChild(overlay)
    // 返回上一页
    window.history.back()
  })

  // 右上角首页按钮点击事件
  homeButton.addEventListener('click', () => {
    // 清理动画和事件监听器
    if (overlay._cleanup) {
      overlay._cleanup()
    }
    // 移除密码门
    document.body.removeChild(overlay)
    // 跳转到首页
    window.location.href = '/'
  })
  
  // 验证密码
  const verifyPassword = () => {
    const password = passwordInput.value
    if (password === pageConfig.password) {
      // 密码正确，存储访问权限
      const accessKey = `protected_${targetPath.replace(/\//g, '_')}`
      const accessInfo = {
        expires: Date.now() + (pageConfig.expire || 24 * 60 * 60 * 1000)
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(accessKey, JSON.stringify(accessInfo))
      }
      
      // 清理动画和事件监听器
      if (overlay._cleanup) {
        overlay._cleanup()
      }
      
      // 移除密码门
      document.body.removeChild(overlay)
      
      // 刷新页面，确保路由事件不会再次触发密码检查
      window.location.reload()
    } else {
      // 密码错误，重新触发晃动动画
      errorMessage.textContent = '密码错误，请重试'
      errorMessage.style.display = 'block'
      
      // 重置动画：移除元素再添加，或重新触发动画
      errorMessage.style.animation = 'none'
      // 强制重排
      void errorMessage.offsetWidth
      // 重新应用动画
      errorMessage.style.animation = 'shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both'
      
      passwordInput.value = ''
      passwordInput.focus()
    }
  }
  
  // 添加事件监听
  verifyBtn.addEventListener('click', verifyPassword)
  passwordInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      verifyPassword()
    }
  })
}

// 导出默认配置
export default protectedPages