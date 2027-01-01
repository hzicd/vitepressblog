import { h, nextTick, provide, defineAsyncComponent } from 'vue'
import DefaultTheme from 'vitepress/theme'
import giscusTalk from 'vitepress-plugin-comment-with-giscus'
import './style.css'
import './rainbow.css'
import './blur.css'
import './transparent.css'
import './custom-block.css'
import './vp-code-title.css'
import './cursors.css'
import './sidebarIcon.css'
import MyLayout from './components/MyLayout.vue'
import mediumZoom from 'medium-zoom'
import { onMounted, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import { NProgress } from 'nprogress-v2/dist/index.js' // 进度条组件
import 'nprogress-v2/dist/index.css' // 进度条样式

// 重量级组件异步加载，减小首屏体积
const confetti = defineAsyncComponent(() => import('./components/confetti.vue'))
const ContributeChart = defineAsyncComponent(() => import('./components/ContributeChart.vue'))
const TextSwitch = defineAsyncComponent(() => import('./components/TextSwitch.vue'))
const BounceCards = defineAsyncComponent(() => import('./components/BounceCards.vue'))
// 单页使用的组件异步加载，避免全部打进每个页面必载的 app.js
const HomeUnderline = defineAsyncComponent(() => import('./components/HomeUnderline.vue'))
const ArchivesUI = defineAsyncComponent(() => import('./components/ArchivesUI.vue'))
const PostCard = defineAsyncComponent(() => import('./components/PostCard.vue'))
const TagCard = defineAsyncComponent(() => import('./components/TagCard.vue'))
const CalendarCard = defineAsyncComponent(() => import('./components/CalendarCard.vue'))
const SimpleBanner = defineAsyncComponent(() => import('./components/SimpleBanner.vue'))
const Sakura = defineAsyncComponent(() => import('./components/Sakura.vue'))
const Snow = defineAsyncComponent(() => import('./components/Snow.vue'))
const FireworksBackground = defineAsyncComponent(() => import('./components/FireworksBackground.vue'))
const MbtiCard = defineAsyncComponent(() => import('./components/MbtiCard.vue'))
const ProfileCard = defineAsyncComponent(() => import('./components/ProfileCard.vue'))
const Folder = defineAsyncComponent(() => import('./components/Folder.vue'))
const PostListWithImage = defineAsyncComponent(() => import('./components/PostListWithImage.vue'))
const MusicPlayer = defineAsyncComponent(() => import('./components/MusicPlayer.vue'))
const StarTrailBackground = defineAsyncComponent(() => import('./components/StarTrailBackground.vue'))
const LiteTree = defineAsyncComponent(() => import('./lite-tree.js'))

// 导入密码保护页面配置
import { protectedPages, createPasswordGate } from './password-protected-pages.js'

export default {
  extends: DefaultTheme,
  Layout: MyLayout, // 视图过渡
  enhanceApp({ app, router }) {
    app.component('confetti', confetti)  // 欢迎离子组件
    app.component('HomeUnderline', HomeUnderline)
    app.component('ArchivesUI', ArchivesUI)
    app.component('ContributeChart', ContributeChart)
    app.component('PostCard', PostCard)
    app.component('TagCard', TagCard)
    app.component('CalendarCard', CalendarCard)
    app.component('SimpleBanner', SimpleBanner)
    app.component('TextSwitch', TextSwitch)
    app.component('Sakura', Sakura)
    app.component('Snow', Snow)
    app.component('FireworksBackground', FireworksBackground)
    app.component('MbtiCard', MbtiCard)
    app.component('ProfileCard', ProfileCard)
    app.component('BounceCards', BounceCards)
    app.component('Folder', Folder)
    app.component('PostListWithImage', PostListWithImage)
    app.component('MusicPlayer', MusicPlayer)
    app.component('StarTrailBackground', StarTrailBackground)
    app.component('LiteTree', LiteTree)

    // 添加全局密码保护脚本和 NProgress 配置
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
        
        // 检查页面是否需要密码保护（支持 {*}: 前缀通配，匹配目录下所有页面）
        const matchedKey = Object.keys(protectedPages).find(key =>
          key.endsWith('{*}')
            ? currentPath.startsWith(key.slice(0, -3))
            : key === currentPath
        )
        if (matchedKey) {
          const pageConfig = protectedPages[matchedKey]
          const accessKey = `protected_${currentPath.replace(/\//g, '_')}`
          
          // 检查是否有有效的访问权限
          const accessInfo = typeof localStorage !== 'undefined' ? localStorage.getItem(accessKey) : null
          let hasAccess = false
          
          if (accessInfo) {
            const parsed = JSON.parse(accessInfo)
            hasAccess = Date.now() <= parsed.expires
          }
          
          if (!hasAccess) {
            // 创建密码验证界面
            createPasswordGate(currentPath, pageConfig)
          }
        }
      }
      
      // 立即执行密码保护检查，防止页面内容泄露
      checkPasswordProtection()
      
      // 路由变化时检查密码保护
      router.onAfterRouteChanged = () => {
        NProgress.done() // 停止进度条
        checkPasswordProtection() // 检查密码保护
      }
    }
  },
  setup() {
    // Get frontmatter and route
    const { frontmatter } = useData();
    const route = useRoute();
    
    // Provide frontmatter data to all components
    provide('frontmatter', frontmatter);
    
    // giscus配置
    giscusTalk({
      repo: 'hzicd/vitepressblog', //仓库
      repoId: 'R_kgDOS5Tb4Q', //仓库ID
      category: 'General', // 讨论分类
      categoryId: 'DIC_kwDOS5Tb4c4DLUGK', //讨论分类ID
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
      false
    );
    
    // 复用单例，路由切换前先 detach 旧页面图片，避免实例持有已卸载 DOM 造成内存泄漏
    let zoomInstance = null
    const initZoom = () => {
      // mediumZoom('[data-zoomable]', { background: 'var(--vp-c-bg)' }) // 默认
      if (!zoomInstance) {
        zoomInstance = mediumZoom('.main img', { background: 'var(--vp-c-bg)' }) // 为所有图片启用放大
      } else {
        zoomInstance.detach()
        zoomInstance.attach('.main img')
      }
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
