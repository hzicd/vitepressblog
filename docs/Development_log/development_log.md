---
layout: page
sidebar: false
aside: false
title: 开发日志归档
---
<SimpleBanner :showBottomImage="false" />
<script setup>

const posts = [
  {
  url: "/Development_log/log/2026-12-31",
  title: "性能优化和 Ask AI",
  date: "2026-12-31"
},
  {
  url: "/Development_log/log/2026-6-17",
  title: "更换域名和部署方式",
  date: "2026-06-17"
},
  {
  url: "/Development_log/log/2026-5-18",
  title: "优化访问速度",
  date: "2026-05-18"
},
  {
  url: "/Development_log/log/2026-5-11",
  title: "终极美化",
  date: "2026-05-11"
},
  {
  url: "/Development_log/log/2026-5-3",
  title: "增加loading页",
  date: "2026-05-03"
},
  {
  url: "/Development_log/log/2026-3-19",
  title: "美化页面",
  date: "2026-03-19"
},
  {
  url: "/Development_log/log/2026-2-9",
  title: "超级美化",
  date: "2026-02-9"
},
{
  url: "/Development_log/log/2026-1-16",
  title: "增加返回按钮和修复文章锁bug",
  date: "2026-01-16"
},
{
  url: "/Development_log/log/2026-1-15",
  title: "增加评论和部分文章上锁",
  date: "2026-01-15"
},
{
  url: "/Development_log/log/2026-1-14",
  title: "添加呼出动画和路由进度条",
  date: "2026-01-14"
},
{
  url: "/Development_log/log/2025-11-24",
  title: "gitee云端cicd实现",
  date: "2025-11-24"
},
{
  url: "/Development_log/log/2025-11-21",
  title: "dist结构化和增加搜索框",
  date: "2025-11-21"
},
{
  url: "/Development_log/log/2025-7-31",
  title: "本地自动化部署脚本",
  date: "2025-07-31"
},
{
  url: "/Development_log/log/2025-7-30",
  title: "元素堆叠顺序bug修复",
  date: "2025-07-30"
},
{
  url: "/Development_log/log/2025-6-18",
  title: "网站可以域名访问",
  date: "2025-06-18"
},
{
  url: "/Development_log/log/2025-6-17",
  title: "图片缩放功能的实现",
  date: "2025-06-17"
},
{
  url: "/Development_log/log/2025-6-10",
  title: "侧边栏和各个按钮链接实现",
  date: "2025-06-10"
},
{
  url: "/Development_log/log/2025-6-9",
  title: "首页和一些组件的美化",
  date: "2025-06-09"
},
{
  url: "/Development_log/log/2025-6-7",
  title: "前端主页界面框架基本完成",
  date: "2025-06-07"
},
{
  url: "/Development_log/log/01test",
  title: "第一次测试",
  date: "2025-06-07"
}
];
</script>

<style>
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 调整归档容器位置 */
.archives-container {
  position: relative;
  top: -25px;
}

.archives-decoration-top {
  position: absolute;
  top: -88px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 15px;
  z-index: 99;
}

.archives-decoration-top img {
  width: 100px;
  height: 100px;
  object-fit: contain;
  transition: transform 0.3s ease;
  opacity: 0;
  animation: fadeIn 0.8s ease forwards;
}

.archives-decoration-top img:nth-child(4),
.archives-decoration-top img:nth-child(5) {
  animation-delay: 0.1s;
}

.archives-decoration-top img:nth-child(3),
.archives-decoration-top img:nth-child(6) {
  animation-delay: 0.2s;
}

.archives-decoration-top img:nth-child(2),
.archives-decoration-top img:nth-child(7) {
  animation-delay: 0.3s;
}

.archives-decoration-top img:nth-child(1),
.archives-decoration-top img:nth-child(8) {
  animation-delay: 0.4s;
}

.archives-decoration-top img:hover {
  transform: scale(1.1) translateY(-5px);
}

/* 使用全局样式覆盖 */
.archives-container--custom-margin > div[class*="tk-archives"] {
  margin: 25px auto !important;
}

.archives-decoration-bottom {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 10;
}

.archives-decoration-bottom img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.archives-decoration-bottom img:hover {
  transform: scale(1.1) rotate(5deg);
}

.archives-decoration-bottom-left {
  position: absolute;
  bottom: 20px;
  left: 20px;
  z-index: 10;
}

.archives-decoration-bottom-left img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.archives-decoration-bottom-left img:hover {
  transform: scale(1.1) rotate(-5deg);
}

@media (min-width: 1920px) {


  .archives-decoration-top img {
    width: 100px;
    height: 100px;
  }

  .archives-decoration-bottom {
    bottom: 4px;
    right: 250px;
  }

  .archives-decoration-bottom-left {
    bottom: 4px;
    left: 250px;
  }
}

@media (min-width: 769px) and (max-width: 1919px) {
  .archives-decoration-top {
    top: -88px;
    left: 47%;
    transform: translateX(-50%);
  }
}

@media (max-width: 768px) {
  .archives-container {
    padding-top: px;
  }

  .archives-decoration-top {
    top: -54px;
    left: 33%;
    transform: translateX(-50%);
    gap: 0px;
  }

  .archives-decoration-top img {
    width: 60px;
    height: 60px;
    margin-right: -16px;
  }

  .archives-decoration-top img:last-child {
    margin-right: 0;
  }

  .archives-decoration-bottom {
    bottom: 10px;
    right: 10px;
  }

  .archives-decoration-bottom img {
    width: 60px;
    height: 60px;
  }

  .archives-decoration-bottom-left {
    bottom: 10px;
    left: 10px;
  }

  .archives-decoration-bottom-left img {
    width: 60px;
    height: 60px;
  }
}
</style>

<div class="archives-container archives-container--custom-margin">
  <div class="archives-decoration-top">
    <img src="/img/img_bg/xxgxs.webp" alt="cxcr" />
    <img src="/img/img_bg/xxcr.webp" alt="dadaguai" />
    <img src="/img/img_bg/cxcr.webp" alt="hxcr" />
    <img src="/img/img_bg/kxcr.webp" alt="jialuo" />
    <img src="/img/img_bg/txcr.webp" alt="kxcr" />
    <img src="/img/img_bg/jialuo.webp" alt="txcr" />
    <img src="/img/img_bg/hxcr.webp" alt="xxcr" />
    <img src="/img/img_bg/dadaguai.webp" alt="xxgxs" />
  </div>
  <div class="archives-decoration-bottom-left">
    <img src="/img/img_bg/tzjj.webp" alt="decoration bottom left" />
  </div>
  <div class="archives-decoration-bottom">
    <img src="/img/img_bg/zbs.webp" alt="decoration bottom" />
  </div>
  <ArchivesUI :posts="posts" :title="$frontmatter.title"/>
</div>
