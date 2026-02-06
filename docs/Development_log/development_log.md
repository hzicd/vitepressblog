---
layout: page
sidebar: false
aside: false
title: 开发日志归档
---

<script setup>

const posts = [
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
<ArchivesUI :posts="posts" :title="$frontmatter.title"/>
