import { defineConfig } from 'vitepress'
import nav from './nav.mjs'
import sidebar from './sidebar.mjs'
import vitepressProtectPlugin from "vitepress-protect-plugin"
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const initialLoaderHTML = fs.readFileSync(path.resolve(__dirname, 'initial-loader.html'), 'utf-8')

// Vite 插件：dev 和 build 都生效
function initialLoaderPlugin() {
  return {
    name: 'vitepress-initial-loader',
    transformIndexHtml(html) {
      return html.replace(/<\/body>/, `${initialLoaderHTML}</body>`)
    }
  }
}

export default defineConfig({
  
  base: '/',
  title: "华子的博客",
  description: "",
  markdown: {
    image: {
      // 开启图片懒加载
      lazyLoading: true,
    },
    lineNumbers: true,
  },

  srcDir: "docs",
  // favicon图标
  head: [
    ['link', { rel: 'icon', href: '/img/favicon.ico' }],
    ['link', { rel: 'apple-touch-icon', href: '/img/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#ffffff' }]
  ],
  themeConfig: {
     //Algolia搜索
    search: {
      provider: 'algolia',
      options: {
        appId: 'TBTPSLLLXG',
        apiKey: '4f5c52cedf4e4aeccbe59ebcdccf8ad7',
        indexName: 'doc',
      },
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
      message: '到底了~',
      copyright: 'Copyright ©2025 - 2026 备案号：<a href="https://beian.miit.gov.cn/" target="_blank">豫ICP备2025131207号</a>',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/hzicd' },
      { icon: 'gitee', link: 'https://gitee.com/grith/vitepressblog' },
      { icon: 'qq', link: 'https://qm.qq.com/cgi-bin/qm/qr?k=ZtqABPum8lwqzUbX-JOwQhMOqowFYYqs' },

    ]
  },
  vite: {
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
