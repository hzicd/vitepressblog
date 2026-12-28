<div align="center">

![华子的博客图标](docs/public/img/favicon.ico)

# 华子的博客 · 一根烟のBlog

**基于 VitePress + Vue 3 深度定制的个人博客：知识库、技术日志、开发日志、生活随笔与音乐，配上一整套手写的动效组件。**

![在线站点](https://img.shields.io/badge/在线站点-grith.cn-2563eb)

![VitePress](https://img.shields.io/badge/VitePress-1.6.3-6c63ff)

![Vue](https://img.shields.io/badge/Vue-3.5-42b883)

![Node](https://img.shields.io/badge/Node.js-22.18-43853d)

[🌐 在线访问](https://grith.cn) · [🚀 本地运行](#本地运行) · [🧩 组件一览](#组件一览) · [📦 部署](#构建与部署) · [✍️ 写作约定](#写作约定)

</div>

## 这个项目做什么

这是一个"内容 + 主题"一体的静态博客站点。内容部分是一套持续更新的中文笔记（Python / Linux / Docker 系列教程、技术日志、开发日志、生活随笔等）；主题部分在 VitePress 默认主题之上扩展了 **20 多个 Vue 组件**，把全屏轮播横幅、樱花飘落、烟花与星轨背景、音乐播放器、文章归档热力图等效果直接以标签的形式写进 Markdown：

```md
<StarTrailBackground />   
<TextSwitch :texts="['春风若有怜花意，可否许我再少年', '年少时不可得之物，终将困其一生']" />
<MusicPlayer server="netease" id="3778678" type="playlist" />
```

保存后热更新即刻生效，不需要碰任何 Vue 代码。

## 界面预览

| 首页                                                                                     | 关于我（全屏横幅 + 个人卡片 + MBTI 卡片 + 图片堆叠卡片）                                                     |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| ![首页](https://github.com/user-attachments/assets/b8af8896-f50e-41f6-93a2-b6dce8c781b0) | ![关于我](https://github.com/user-attachments/assets/be95f49e-02d7-4ffe-9245-dcb6f619f36a) |

| 文案页（樱花 + 文字切换）                                                                          | Music（网易云音乐播放器）                                                                           |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![文案页](https://github.com/user-attachments/assets/0e6d228d-adc1-4a4d-89f8-35ec0b090985) | ![音乐播放器](https://github.com/user-attachments/assets/7b7f7173-e8e1-46f0-b372-4c3de4769ca1) |

| 留言板（星轨背景 + 彩纸）                                                                          | Tech log（烟花背景 + 文章卡片 + 日历 + 标签）                                                          |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ![留言板](https://github.com/user-attachments/assets/e717b635-e5a7-4ce7-9f4e-07363315a2da) | ![技术日志](https://github.com/user-attachments/assets/92cd330f-6da7-473b-b061-cfd02ea6dd64) |

| Development log（归档 + 贡献热力图）                                                              | 知识库页面（侧边栏 + 大纲 + 代码块标题）                                                                   |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![开发日志](https://github.com/user-attachments/assets/adb5b8d1-4e1c-4ba1-b468-909f7615b82b) | ![知识库页面](https://github.com/user-attachments/assets/0f390af2-4939-463e-8518-5d134bbf29e1) |

## 功能特性

- **全屏动效页面**：`SimpleBanner` 多图轮播 + 波浪过渡，可叠加樱花、烟花、星轨、彩纸等背景特效。
- **文章系统**：文章卡片、带封面图的文章列表、按年月归档、ECharts 贡献热力图、标签云、带农历的日历卡片。
- **多媒体**：支持网易云 / QQ 音乐 / 酷狗歌单或本地曲目的音乐播放器，图片点击放大（medium-zoom）。
- **阅读体验**：本地全文搜索、多级侧边栏、右侧大纲、阅读进度环形的返回顶部按钮、路由切换进度条、代码块标题栏。
- **互动**：基于 GitHub Discussions 的 Giscus 评论（需在页面 frontmatter 中开启 `comment: true`）。
- **视觉定制**：霞鹜文楷字体子集化加载、自定义鼠标光标、毛玻璃 / 透明化 / 彩虹文字等样式层、首次进入的加载动画。
- **性能**：首屏加载动画、重量级组件异步加载、按依赖手动分包（echarts / three / gsap / motion）、图片懒加载。

## 组件一览

所有组件在 `.vitepress/theme/index.js` 中全局注册，可直接在任意 Markdown 页面中使用。

| 组件                         | 作用                                                           | 使用页面        |
| -------------------------- | ------------------------------------------------------------ | ----------- |
| `SimpleBanner`             | 全屏横幅，支持多张背景图轮播、波浪动画、滚动提示                                     | 关于我、文案、开发日志 |
| `HomeUnderline`            | 首页标题的手写下划线动画                                                 | 首页          |
| `ProfileCard`              | 个人卡片：头像、签名、社交图标（悬浮二维码、点击复制）                                  | 关于我         |
| `MbtiCard`                 | MBTI 性格卡片                                                    | 关于我         |
| `BounceCards`              | 图片卡片堆叠，鼠标悬停时推开相邻卡片                                           | 关于我         |
| `PostListWithImage`        | 按年份分组的带图文章列表                                                 | 关于我         |
| `PostCard`                 | 文章卡片：标题、摘要、封面、作者、日期、标签                                       | 技术日志        |
| `ArchivesUI`               | 按年月归档文章，内置贡献热力图与分页                                           | 开发日志        |
| `ContributeChart`          | ECharts 日历热力图，展示文章发布分布                                       | 归档组件内部      |
| `CalendarCard`             | 日历卡片：日期、星期、周数、农历                                             | 技术日志        |
| `TagCard`                  | 标签卡片，显示每个标签的文章数                                              | 技术日志        |
| `TextSwitch`               | 多段文字轮播切换，GSAP 动画 + 毛玻璃                                       | 文案          |
| `MusicPlayer`              | 音乐播放器，支持 `server`（tencent / netease / kugou）歌单或 `songs` 本地曲目 | Music       |
| `LiteTree`                 | 在 Markdown 中以缩进列表语法绘制目录树                                     | Docker 教程   |
| `Sakura`                   | 樱花飘落 Canvas 背景                                               | 文案          |
| `FireworksBackground`      | 烟花 Canvas 背景                                                 | 技术日志        |
| `StarTrailBackground`      | 星轨 Canvas 背景                                                 | 留言板         |
| `confetti`                 | 进入页面时的彩纸庆祝动画                                                 | 留言板         |
| `Folder`                   | 可点击展开的文件夹动画                                                  | 已注册，可按需使用   |
| `BackButton` / `BackToTop` | 非首页返回按钮、带阅读进度的返回顶部按钮                                         | 全局布局        |

## 目录结构

```text
vitepress/
├── .vitepress/
│   ├── config.mjs              # 站点配置：标题、搜索、导航、SEO、分包、插件
│   ├── nav.mjs                 # 顶部导航
│   ├── sidebar.mjs             # 各知识库的侧边栏
│   ├── initial-loader.html     # 首次进入的加载动画
│   └── theme/
│       ├── index.js            # 主题入口：注册组件、Giscus、进度条、图片放大
│       ├── MyLayout.vue        # 全局布局（返回按钮、返回顶部）
│       ├── components/         # 上表中的全部组件
│       ├── password-protected-pages.js   # 页面访问密码配置
│       └── *.css               # 毛玻璃、透明、彩虹字、光标、代码块标题等样式
├── docs/                       # 站点内容（srcDir）
│   ├── index.md                # 首页
│   ├── Ku/                     # 知识库：Python / Linux / Docker
│   ├── Tech_log/               # 技术日志
│   ├── Development_log/        # 开发日志
│   ├── Life_log/               # 生活随笔（密码保护）
│   ├── Other/                  # 关于我、文案、Music、留言、Markdown、计算机基础…
│   └── public/                 # 图片、字体、光标、SVG、视频等静态资源
├── scripts/                    # 霞鹜文楷字体源文件
├── update-font.py              # 字体子集化脚本，按实际用字重新生成 woff2
└── package.json
```

## 本地运行

环境要求：Node.js 22.18、npm 10.9（与 `package.json` 的 `engines` 一致）。

```bash
git clone https://github.com/hzicd/vitepressblog.git
cd vitepressblog
npm install
npm run dev
```

终端出现 `http://localhost:5173/` 即启动成功，修改 Markdown 或组件后会自动热更新。

| 命令                | 说明                                |
| ----------------- | --------------------------------- |
| `npm run dev`     | 启动本地开发服务器                         |
| `npm run build`   | 构建静态站点，输出到 `docs/.vitepress/dist` |
| `npm run preview` | 本地预览构建产物                          |

## 构建与部署

```bash
npm run build
```

构建产物位于 `docs/.vitepress/dist`，是纯静态文件，可托管在 Nginx、对象存储或任意静态托管平台。  
我是用部署方案是的是netlify+腾讯免费cdn加速+自购域名。网站域名 [grith.cn](https://grith.cn)。

## 写作约定

- **页面属性语法**：通过 `markdown-it-attrs` 支持 `{.center}`、`{.center-img}` 这类写法，例如 `## 标题 {.center}`。
- **图片**：统一开启懒加载；正文图片点击可放大。
- **目录树**：使用 `<LiteTree>` 包裹缩进列表即可渲染成文件树。
- **评论**：在页面 frontmatter 中加入 `comment: true` 开启 Giscus。
- **密码保护**：在 `.vitepress/theme/password-protected-pages.js` 中配置路径与密码，支持 `目录/{*}` 通配整个目录。该机制是前端访问门，适合轻量遮挡，不能替代服务端鉴权。
- **字体更新**：先启动 `npm run dev`，在项目运行中，在另开一个终端，再运行 `python update-font.py`，脚本会抓取本地渲染页面中的实际用字，重新生成字体子集。

## 致谢

- [VitePress](https://vitepress.dev/) · [Vue](https://vuejs.org/) · [ECharts](https://echarts.apache.org/zh/index.html) · [GSAP](https://gsap.com/) · [Three.js](https://threejs.org/)
- [LiteTree](https://github.com/zhangfisher/lite-tree) · [Giscus](https://giscus.app/zh-CN) · [medium-zoom](https://medium-zoom.francoischalifour.com/) · [canvas-confetti](https://github.com/catdad/canvas-confetti)
- B站所有有关VitePress搭建教程UP主
- 免费部署托管平台[Netlify](https://app.netlify.com/)
- Teek主题的组件移植[Teek主题](https://vp.teek.top/)
- Yiov的保姆级别的中文VitePress教程[中文VitePress教程](https://vitepress.yiov.top/)

