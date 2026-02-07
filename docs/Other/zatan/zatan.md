---
layout: page
sidebar: false
aside: false
title: 一些乱七八糟
---

<script setup>



const posts = [
{
  url: "/Other/zatan/zatan-list/lgngn",
  title: "论国男国女",
  date: "2026-01-01"
},
{
  url: "/Other/zatan/zatan-list/wenan",
  title: "文案",
  date: "2025-01-01"
},
{
  url: "/Other/zatan/zatan-list/test",
  title: "测试",
  date: "2026-01-01"
}
];
</script>
<ArchivesUI :posts="posts" :title="$frontmatter.title"/>

