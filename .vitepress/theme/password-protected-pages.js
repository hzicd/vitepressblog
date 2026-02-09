// 密码保护页面配置文件
// 可以单独维护，方便后期修改

// 配置需要密码保护的页面
export const protectedPages = {
  // 测试页面
  '/test-password-protection': {
    password: '123456',
    expire: 24 * 60 * 60 * 1000
    },
  '/Life_log/life_list/2025-7-15': {password: 'm666.'},
  '/Life_log/life_list/2025-10-12': {password: 'pdl666.'},
  '/Life_log/life_list/2026-1-29': {password: 'hz666.'},
  '/Life_log/life_list/2026-1-31': {password: 'sj666.'}

}

// 创建密码验证界面
export const createPasswordGate = (targetPath, pageConfig) => {
  // 创建覆盖层，彩色渐变背景
  const overlay = document.createElement('div')
  overlay.id = 'passwordOverlay'
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 25%, #45b7d1 50%, #96ceb4 75%, #ffeaa7 100%);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 99999;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    overflow: hidden;
  `
  
  // 添加背景装饰元素
  const backgroundDecor = document.createElement('div')
  backgroundDecor.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  `
  
  // 添加装饰圆圈
  for (let i = 0; i < 8; i++) {
    const circle = document.createElement('div')
    circle.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      animation: float ${5 + Math.random() * 10}s infinite ease-in-out;
      ${i % 2 === 0 ? 'animation-delay: -' + (Math.random() * 5) + 's;' : ''}
    `
    
    const size = 100 + Math.random() * 200
    const x = Math.random() * 100
    const y = Math.random() * 100
    
    circle.style.width = size + 'px'
    circle.style.height = size + 'px'
    circle.style.left = x + '%'
    circle.style.top = y + '%'
    
    backgroundDecor.appendChild(circle)
  }
  
  overlay.appendChild(backgroundDecor)
  
  // 创建密码容器，玻璃态设计
  const container = document.createElement('div')
  container.style.cssText = `
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    padding: 3rem;
    border-radius: 24px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    text-align: center;
    width: 100%;
    max-width: 480px;
    animation: slideUp 0.6s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    border: 1px solid rgba(255, 255, 255, 0.3);
    position: relative;
    overflow: hidden;
  `
  
  // 创建内容，现代化设计风格
  container.innerHTML = `
    <style>
      /* 背景浮动动画 */
      @keyframes float {
        0%, 100% {
          transform: translateY(0px) translateX(0px);
        }
        33% {
          transform: translateY(-20px) translateX(10px);
        }
        66% {
          transform: translateY(10px) translateX(-10px);
        }
      }
      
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
        0%, 100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4); }
        70% { box-shadow: 0 0 0 20px rgba(102, 126, 234, 0); }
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
        color: #1e293b;
        background: none;
        background-clip: none;
        -webkit-background-clip: none;
        -webkit-text-fill-color: #1e293b;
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
        color: #64748b;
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
        border: 2px solid #e2e8f0;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.8);
        color: #1e293b;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-sizing: border-box;
        font-weight: 500;
      }
      
      /* 输入框聚焦 */
      #passwordInput:focus {
        outline: none;
        border-color: #667eea;
        background: white;
        box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1), 0 8px 32px rgba(102, 126, 234, 0.2);
        transform: translateY(-2px);
      }
      
      /* 输入框占位符 */
      #passwordInput::placeholder {
        color: #94a3b8;
        font-weight: 400;
      }
      
      /* 按钮 */
      #verifyBtn {
        width: 100%;
        padding: 1.25rem 2rem;
        font-size: 1.125rem;
        font-weight: 700;
        color: white;
        background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 50%, #96ceb4 100%);
        border: none;
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        text-transform: uppercase;
        letter-spacing: 0.75px;
        box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
        animation: buttonPulse 2s infinite;
      }
      
      /* 按钮悬停 */
      #verifyBtn:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 40px rgba(255, 107, 107, 0.5);
        background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 50%, #96ceb4 100%);
      }
      
      /* 按钮点击 */
      #verifyBtn:active {
        transform: translateY(-1px);
        box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
      }
      
      /* 按钮容器 */
      .button-container {
        display: flex;
        gap: 1rem;
        width: 100%;
        margin-bottom: 1rem;
      }
      
      /* 返回按钮样式 */
      #backBtn {
        width: 100%;
        padding: 1.25rem 2rem;
        font-size: 1.125rem;
        font-weight: 700;
        color: white;
        background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 50%, #96ceb4 100%);
        border: none;
        border-radius: 16px;
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        text-transform: uppercase;
        letter-spacing: 0.75px;
        box-shadow: 0 8px 25px rgba(255, 107, 107, 0.4);
        animation: buttonPulse 2s infinite;
      }
      
      /* 返回按钮悬停 */
      #backBtn:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 40px rgba(255, 107, 107, 0.5);
        background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 50%, #96ceb4 100%);
      }
      
      /* 返回按钮点击 */
      #backBtn:active {
        transform: translateY(-1px);
        box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
      }
      
      /* 错误消息 */
      #errorMessage {
        margin: 1.25rem 0 0 0;
        color: #ef4444;
        font-size: 1rem;
        font-weight: 600;
        animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
      }
      
      /* 辅助文字 */
      .helper {
        margin: 2rem 0 0 0;
        color: #94a3b8;
        font-size: 0.875rem;
        font-weight: 500;
      }
      
      /* 辅助文字 */
      .helper {
        margin: 2rem 0 0 0;
        color: #94a3b8;
        font-size: 0.875rem;
        font-weight: 500;
      }
      
      /* 装饰线条 */
      .decor-line {
        display: none;
      }
    </style>
    <div class="password-container">
        <h2><span class="site-icon" id="siteIcon"><img src='/img/favicon.ico'></span> 安全验证</h2>
        <p class="desc">此文章受密码保护，请输入密码访问</p>
        <div class="input-wrapper">
          <input type="password" placeholder="请输入密码" id="passwordInput" autocomplete="off" />
        </div>
        <div class="button-container">
          <button id="verifyBtn">立即验证</button>
          <button id="backBtn">返回首页</button>
        </div>
        <p id="errorMessage" class="error-message" style="display: none;"></p>
      </div>
  `
  
  overlay.appendChild(container)
  document.body.appendChild(overlay)
  
  // 获取元素
  const passwordInput = container.querySelector('#passwordInput')
  const verifyBtn = container.querySelector('#verifyBtn')
  const backBtn = container.querySelector('#backBtn')
  const errorMessage = container.querySelector('#errorMessage')
  const siteIcon = container.querySelector('#siteIcon')
  
  // 图标列表
  const iconImages = [
    '/img/favicon.ico',
    '/img/favicon2.ico',
    '/img/favicon1.ico'
  ]
  let currentIconIndex = 0
  
  // 图标点击切换功能
  siteIcon.addEventListener('click', () => {
    siteIcon.classList.add('switching')
    
    currentIconIndex = (currentIconIndex + 1) % iconImages.length
    const img = siteIcon.querySelector('img')
    img.src = iconImages[currentIconIndex]
    
    setTimeout(() => {
      siteIcon.classList.remove('switching')
    }, 500)
  })
  
  // 聚焦输入框
  passwordInput.focus()
  
  // 返回按钮点击事件
  backBtn.addEventListener('click', () => {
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
      localStorage.setItem(accessKey, JSON.stringify(accessInfo))
      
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