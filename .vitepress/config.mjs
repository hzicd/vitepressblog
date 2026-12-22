import { defineConfig } from 'vitepress'
import nav from './nav.mjs'
import sidebar from './sidebar.mjs'
import vitepressProtectPlugin from "vitepress-protect-plugin"
import markdownItAttrs from 'markdown-it-attrs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const initialLoaderHTML = fs.readFileSync(path.resolve(__dirname, 'initial-loader.html'), 'utf-8')

function injectLoader(html) {
  return html.replace(/<\/body>/, `${initialLoaderHTML}</body>`)
}

// Vite 插件：dev 模式生效（处理 index.html）
function initialLoaderPlugin() {
  return {
    name: 'vitepress-initial-loader',
    transformIndexHtml: injectLoader
  }
}

export default defineConfig({
  vue: {
    template: {
      compilerOptions: {
        whitespace: 'preserve',
      },
    },
  },
  
  base: '/',
  title: "华子的博客",
  description: "",
  markdown: {
    image: {
      // 开启图片懒加载
      lazyLoading: true,
    },
    lineNumbers: true,
    config: (md) => {
      // 支持 ## 标题 {.center} / ![](图片) {.center-img} 这种属性写法
      md.use(markdownItAttrs, {
        leftDelimiter: '{',
        rightDelimiter: '}',
        allowedAttributes: [], // 空数组 = 允许所有属性
      })
    },
  },

  srcDir: "docs",
  // favicon图标
  head: [
    ['link', { rel: 'icon', href: '/img/favicon.ico' }],
    ['link', { rel: 'apple-touch-icon', href: '/img/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#ffffff' }]
  ],
  themeConfig: {
     //本地搜索
    search: {
      provider: 'local',
    },
    appearance: 'light',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '明暗切换',
    outline: {
      level: [1,2,3],
      label: '本章大纲'
    },
    logo: "/img/favicon.ico",
    nav: nav,
    sidebar: sidebar,
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    footer: {
      message: '到底咯~',
      copyright: 'Copyright ©2025 - 2026 华子的博客. All Rights Reserved.',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/hzicd' },
      { icon: 'gitee', link: 'https://gitee.com/grith/vitepressblog' },
      { icon: 'gitlab', link: 'https://jihulab.com/SongG/myblog' },

    ]
  },
  // build 模式：对每个生成的页面 HTML 注入 loader
  transformHtml(code) {
    return injectLoader(code)
  },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/echarts')) return 'echarts'
            if (id.includes('node_modules/gsap')) return 'gsap'
            if (id.includes('node_modules/three')) return 'three'
            if (id.includes('node_modules/motion') || id.includes('node_modules/@vueuse/motion')) return 'motion'
          },
        },
      },
    },
    plugins: [
      initialLoaderPlugin(),
      vitepressProtectPlugin({
        disableF12: false, // 禁用F12开发者模式
        disableCopy: false, // 禁用文本复制
        disableSelect: false, // 禁用文本选择
        disableRightClick: false, // 启用右键菜单
      }),
    ],
  },
})
