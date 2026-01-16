import { h, nextTick, provide } from 'vue'
import DefaultTheme from 'vitepress/theme'
import giscusTalk from 'vitepress-plugin-comment-with-giscus'
import './style.css'
import './rainbow.css'
import './blur.css'
import './custom-block.css'
import './vp-code-title.css'
import confetti from './components/confetti.vue'
import HomeUnderline from './components/HomeUnderline.vue'
import MyLayout from './components/MyLayout.vue'
import BackButton from './components/BackButton.vue'
import mediumZoom from 'medium-zoom'
import { onMounted, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import { NProgress } from 'nprogress-v2/dist/index.js' // 进度条组件
import 'nprogress-v2/dist/index.css' // 进度条样式

// 导入密码保护页面配置
import { protectedPages, createPasswordGate } from './password-protected-pages.js'

export default {
  extends: DefaultTheme,
  Layout: MyLayout, // 视图过渡
  enhanceApp({ app, router }) {
    app.component('confetti', confetti)  // 欢迎离子组件
    app.component('HomeUnderline', HomeUnderline)
    app.component('BackButton', BackButton) // 注册返回按钮组件
    
    // 添加全局密码保护脚本和NProgress配置
    if (typeof window !== 'undefined') {
      // 配置进度条
      NProgress.configure({ showSpinner: false })
      
      // 路由切换时显示进度条
      router.onBeforeRouteChange = () => {
        NProgress.start() // 开始进度条
      }
      
      // 密码保护逻辑 - 处理带.html后缀的路径
      const checkPasswordProtection = () => {
        let currentPath = window.location.pathname
        
        // 移除URL末尾的.html后缀，确保路径匹配一致
        if (currentPath.endsWith('.html')) {
          currentPath = currentPath.slice(0, -5)
        }
        
        // 检查页面是否需要密码保护
        if (protectedPages[currentPath]) {
          const pageConfig = protectedPages[currentPath]
          const accessKey = `protected_${currentPath.replace(/\//g, '_')}`
          
          // 检查是否有有效的访问权限
          const accessInfo = localStorage.getItem(accessKey)
          let hasAccess = false
          
          if (accessInfo) {
            const parsed = JSON.parse(accessInfo)
            hasAccess = Date.now() <= parsed.expires
          }
          
          if (!hasAccess) {
            // 检查是否已经存在密码验证界面
            const existingOverlay = document.querySelector('#passwordOverlay')
            if (!existingOverlay) {
              // 创建密码验证界面
              createPasswordGate(currentPath, pageConfig)
            }
          }
        }
      }
      
      // 立即执行密码保护检查，防止页面内容泄露
      checkPasswordProtection()
      
      // 路由变化时检查密码保护
      router.onAfterRouteChanged = () => {
        NProgress.done() // 停止进度条
        
        // 确保页面内容被隐藏，直到密码检查完成
        const mainContent = document.querySelector('.main')
        if (mainContent) {
          mainContent.style.opacity = '0'
          mainContent.style.pointerEvents = 'none'
        }
        
        // 检查密码保护
        checkPasswordProtection()
        
        // 如果不需要密码保护，显示页面内容
        let currentPath = window.location.pathname
        if (currentPath.endsWith('.html')) {
          currentPath = currentPath.slice(0, -5)
        }
        
        if (!protectedPages[currentPath] || localStorage.getItem(`protected_${currentPath.replace(/\//g, '_')}`)) {
          setTimeout(() => {
            if (mainContent) {
              mainContent.style.opacity = '1'
              mainContent.style.pointerEvents = 'auto'
            }
          }, 100)
        }
      }
      
      // 监听popstate事件，处理浏览器前进后退
      window.addEventListener('popstate', checkPasswordProtection)
      
      // 监听hashchange事件，处理URL哈希变化
      window.addEventListener('hashchange', checkPasswordProtection)
    }
  },
  setup() {
    // Get frontmatter and route
    const { frontmatter } = useData();
    const route = useRoute();
    
    // giscus配置
    giscusTalk({
      repo: 'hzicd/vitepress_songg', //仓库
      repoId: 'R_kgDOQBVESQ', //仓库ID
      category: 'General', // 讨论分类
      categoryId: 'DIC_kwDOQBVESc4C0-fh', //讨论分类ID
      mapping: 'pathname',
      inputPosition: 'bottom',
      lang: 'zh-CN',
      },
      {
        frontmatter, route
      },
      //默认值为true，表示已启用，此参数可以忽略；
      //如果为false，则表示未启用
      //您可以使用“comment:true”序言在页面上单独启用它
      true
    );
    
    const initZoom = () => {
      // mediumZoom('[data-zoomable]', { background: 'var(--vp-c-bg)' }) // 默认
      mediumZoom('.main img', { background: 'var(--vp-c-bg)' }) // 为所有图片启用放大
    }
    onMounted(() => {
      initZoom()
    })
    watch(
      () => route.path,
      () => nextTick(() => initZoom())
    )
  }
}
