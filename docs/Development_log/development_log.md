---
layout: page
sidebar: false
aside: false
title: 开发日志归档
---

<script setup>

const posts = [
  {
  url: "/Development_log/log/2026-29",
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
.archives-container {
  position: relative;
  padding-top: 40px;
}

/* 使用全局样式覆盖 */
.archives-container--custom-margin > div[class*="tk-archives"] {
  margin: 25px auto !important;
}

.archives-decoration {
  position: absolute;
  top: 10px;
  left: 9%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
  z-index: 99;
}

.archives-decoration-center {
  position: absolute;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
  z-index: 99;
}

.archives-decoration-right {
  position: absolute;
  top: 8px;
  right: 9%;
  transform: translateX(50%);
  display: flex;
  gap: 20px;
  z-index: 99;
}

.archives-decoration img,
.archives-decoration-center img,
.archives-decoration-right img {
  width: 60px;
  height: 60px;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.archives-decoration img:hover,
.archives-decoration-center img:hover,
.archives-decoration-right img:hover {
  transform: scale(1.1) translateY(-5px);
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

@media (max-width: 768px) {
  .archives-container {
    padding-top: 23px;
  }

  .archives-decoration {
    top: 6px;
  }

  .archives-decoration-center {
    top: 4px;
  }

  .archives-decoration-right {
    top: 5.5px;
  }

  .archives-decoration,
  .archives-decoration-center,
  .archives-decoration-right {
    gap: 10px;
  }

  .archives-decoration img,
  .archives-decoration-center img,
  .archives-decoration-right img {
    width: 45px;
    height: 45px;
  }

  .archives-decoration-bottom {
    bottom: 10px;
    right: 10px;
  }

  .archives-decoration-bottom img {
    width: 60px;
    height: 60px;
  }
}
</style>

<div class="archives-container archives-container--custom-margin">
  <div class="archives-decoration">
    <img src="/img/xxg4.png" alt="decoration" />
  </div>
  <div class="archives-decoration-center">
    <img src="/img/xxg2.png" alt="decoration center" />
  </div>
  <div class="archives-decoration-right">
    <img src="/img/xxg5.png" alt="decoration right" />
  </div>
  <div class="archives-decoration-bottom">
    <img src="/img/xxg1.png" alt="decoration bottom" />
  </div>
  <ArchivesUI :posts="posts" :title="$frontmatter.title"/>
</div>
