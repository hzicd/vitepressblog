---
layout: page
sidebar: false
aside: left
title: 生活日志归档
---
<SimpleBanner />
<script setup>

const posts = [
{
  url: "/Life_log/life_list/2026-2-3",
  title: "备份的重要性",
  date: "2026-02-03"
},
{
  url: "/Life_log/life_list/2026-1-31",
  title: "寂思",
  date: "2026-01-31",
  frontmatter:{
    titleTag: "🔒"
  }
},
{
  url: "/Life_log/life_list/2026-1-29",
  title: "活着",
  date: "2026-01-29",
  frontmatter:{
    titleTag: "🔒"
  }
},
{
  url: "/Life_log/life_list/2025-12-2",
  title: "谈玩腾讯手游",
  date: "2025-12-02",
  frontmatter:{
    titleTag: "推荐"
  }
},
{
  url: "/Life_log/life_list/2025-11-14",
  title: "时间会奖励那些爱记录的人",
  date: "2025-11-14"
},
{
  url: "/Life_log/life_list/2025-10-12",
  title: "糟糕的一天",
  date: "2025-10-12",
  frontmatter:{
    titleTag: "🔒"
  }
},
{
  url: "/Life_log/life_list/2025-8-22",
  title: "刷抖音有感人生的不同",
  date: "2025-08-22"
},
{
  url: "/Life_log/life_list/2025-8-7",
  title: "糟糕烦心事",
  date: "2025-08-07"
},
{
  url: "/Life_log/life_list/2025-8-1",
  title: "暑假工离职",
  date: "2025-08-01"
},
{
  url: "/Life_log/life_list/2025-7-20",
  title: "计划赶不上变化",
  date: "2025-07-20"
},
{
  url: "/Life_log/life_list/2025-7-19",
  title: "初当牛马有感",
  date: "2025-07-19"
},
{
  url: "/Life_log/life_list/2025-7-15",
  title: "梦",
  date: "2025-07-15",
  frontmatter:{
    titleTag: "🔒"
  }
},
{
  url: "/Life_log/life_list/2025-7-13",
  title: "看up主数字游牧人的后感",
  date: "2025-07-13"
},
{
  url: "/Life_log/life_list/2025-6-15",
  title: "云端代码托管的捣鼓",
  date: "2025-06-15"
},
{
  url: "/Life_log/life_list/2025-6-11",
  title: "心累",
  date: "2025-06-11"
}
];
</script>
<ArchivesUI :posts="posts" :title="$frontmatter.title"/>