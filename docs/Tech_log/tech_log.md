---
layout: page
sidebar: false
aside: false
title: 技术blog

---

<script setup>

const posts = [
{
  url: "/Tech_log/log/2026-1-13",
  title: "国内Docker镜像配置",
  date: "2026-01-13"
},
{
  url: "/Tech_log/log/2025-11-26",
  title: "个人对CI/CD的原理理解",
  date: "2025-11-26"
}
];
</script>
<ArchivesUI :posts="posts" :title="$frontmatter.title"/>
