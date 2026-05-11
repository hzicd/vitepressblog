---
layout: page
sidebar: false
aside: left
title: 生活日志归档
footer: false
---
<SimpleBanner :customBgImages="[
                                '/img/img_bg/bg_mao2.webp',
                                '/img/img_bg/bg_hmbb.webp', 
                                '/img/img_bg/bg_xen.webp',
                                '/img/img_bg/bg_tianqi.webp']" />

<PostListWithImage :posts="posts" title="一些碎碎念" />

<script setup>
const posts = [
  {
    url: "/Life_log/life_list/zt1",
    title: "国男和国女",
    image: "/img/img_life/gngn.webp",
    date: "2026-05-11"
  },
  {
    url: "/Life_log/life_list/2026-2-3",
    title: "备份的重要性",
    image: "/img/img_life/wenjianjia.webp",
    date: "2026-02-03"
  },
  {
    url: "/Life_log/life_list/2026-1-31",
    title: "寂思",
    image: "/img/img_life/mind.webp",
    date: "2026-01-31",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2026-1-29",
    title: "活着",
    image: "/img/img_life/hospital.webp",
    date: "2026-01-29",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-12-2",
    title: "谈玩腾讯手游",
    date: "2025-12-02",
    image: "/img/img_lqbz/wwqy1.webp",
    frontmatter: { titleTag: "推荐" }
  },
  {
    url: "/Life_log/life_list/2025-11-14",
    title: "时间会奖励那些爱记录的人",
    image: "/img/img_lqbz/jiluba.webp",
    date: "2025-11-14"
  },
  {
    url: "/Life_log/life_list/2025-10-12",
    title: "糟糕的一天",
    image: "/img/img_life/zg1.webp",
    date: "2025-10-12",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-8-22",
    title: "刷抖音有感人生的不同",
    image: "/img/img_life/mind.webp",
    date: "2025-08-22"
  },
  {
    url: "/Life_log/life_list/2025-8-7",
    title: "糟糕烦心事",
    image: "/img/img_life/jianying.webp",
    date: "2025-08-07"
  },
  {
    url: "/Life_log/life_list/2025-8-1",
    title: "暑假工离职",
    image: "/img/img_life/niuma1.webp",
    date: "2025-08-01"
  },
  {
    url: "/Life_log/life_list/2025-7-20",
    title: "计划赶不上变化",
    image: "/img/img_life/mind.webp",
    date: "2025-07-20"
  },
  {
    url: "/Life_log/life_list/2025-7-19",
    title: "初当牛马有感",
    image: "/img/img_life/niuma.webp",
    date: "2025-07-19"
  },
  {
    url: "/Life_log/life_list/2025-7-15",
    title: "梦",
    date: "2025-07-15",
    image: "/img/img_life/cunmeng.webp",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-7-13",
    title: "看up主数字游牧人的后感",
    image: "/img/img_life/mind.webp",
    date: "2025-07-13"
  },
  {
    url: "/Life_log/life_list/2025-6-15",
    title: "云端代码托管的捣鼓",
    image: "/img/img_lqbz/cicd3.webp",
    date: "2025-06-15"
  },
  {
    url: "/Life_log/life_list/2025-6-11",
    title: "心累",
    image: "/img/img_lqbz/sk.webp",
    date: "2025-06-11"
  }
]
</script>
