---
layout: page
sidebar: false
aside: false
title: 一些乱七八糟
---

<SimpleBanner :customBgImages="[
                                '/img/img_bg/bg_mao2.webp',
                                '/img/img_bg/bg_hmbb.webp', 
                                '/img/img_bg/bg_xen.webp',
                                '/img/img_bg/bg_tianqi.webp']" />

<script setup>



const posts = [
{
  url: "/Other/zatan/zatan-list/lgngn",
  title: "论国男国女",
  date: "2026-01-01"
},
{
  url: "/Other/zatan/zatan-list/test",
  title: "测试",
  date: "2026-01-01"
}
];
</script>
<ArchivesUI :posts="posts" :title="$frontmatter.title"/>

