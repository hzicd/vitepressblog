---
layout: home
sidebar: false
aside: false
transparentNav: false
---

<FireworksBackground 
  :population="2"
  :fireworkSpeed="{ min: 4, max: 8 }"
  :particleSpeed="{ min: 2, max: 7 }"
/>




---
<script setup>
import { ref, computed } from 'vue';

const stickyPosts = [
  {
    title: '在静态网站添加ASK AI教程',
    url: '/Tech_log/log/2026-12-31',
    date: '2026-12-31',
    author: 'SongG',
    description: '介绍如何在无后端的静态网页添加个人AI，隐藏大模型API key教程',
    coverImg: '/img/img_lqbz/askai.webp',
    tags: ['AI'],
    sticky: 5,
  },
  {
    title: 'Ansible使用案例',
    url: '/Tech_log/log/2026-5-7',
    date: '2026-05-07',
    author: 'SongG',
    description: '介绍Ansible的基础使用方法，和案例讲解',
    coverImg: '/img/img_lqbz/ansible.webp',
    tags: ['Ansible'],
    sticky: 4,
  },
  {
    title: '传统Lvs+KeepAlived架构',
    url: '/Tech_log/log/2026-5-6',
    date: '2026-05-06',
    author: 'SongG',
    description: '介绍传统Lvs+KeepAlived架构的配置和使用方法，实现高可用的负载均衡',
    coverImg: '/img/img_linux/linux_nat.webp',
    tags: ['Lvs', 'KeepAlived'],
    sticky: 3,
  },
  {
    title: '国内Docker镜像配置',
    url: '/Tech_log/log/2026-1-13',
    date: '2026-01-13',
    author: 'SongG',
    description: '介绍国内可用的Docker镜像源配置方法，创建个人镜像仓库解决Docker Hub拉取和推送镜像问题',
    coverImg: '/img/img_docker/dt2.webp',
    tags: ['Docker', '镜像配置'],
    sticky: 1,
    titleTag: '推荐',
  },
  {
    title: '个人对CI/CD的原理理解',
    url: '/Tech_log/log/2025-11-26',
    date: '2025-11-26',
    author: 'SongG',
    description: '分享个人对持续集成和持续部署(CI/CD)原理的理解和实践经验',
    coverImg: '/img/img_lqbz/cicd3.webp',
    tags: ['CI/CD', 'DevOps'],
    sticky: 2,
  }
];

const selectedTag = ref(null);

const filteredPosts = computed(() => {
  if (!selectedTag.value) {
    return stickyPosts;
  }
  return stickyPosts.filter(post => 
    post.tags && post.tags.includes(selectedTag.value)
  );
});

const allTags = stickyPosts.flatMap(post => post.tags || []);

const handleTagClick = (tagName) => {
  selectedTag.value = tagName === selectedTag.value ? null : tagName;
};

const showAll = () => {
  selectedTag.value = null;
};
</script>

<Transition name="filter-fade">
  <div v-if="selectedTag" class="filter-bar">
    <span class="filter-label">当前筛选：</span>
    <span class="filter-tag">{{ selectedTag }}</span>
    <button class="filter-clear" @click="showAll">显示全部</button>
  </div>
</Transition>

<div class="main-layout">
  <div class="content-left">
    <TransitionGroup name="post-list">
      <PostCard v-for="(post, index) in filteredPosts" :key="post.url" :post="post" :is-first="index === 0" />
    </TransitionGroup>
  </div>
  
  <div class="sidebar-right">
    <CalendarCard />
    <TagCard :tags="allTags" title="🏷️ 标签" :selected-tag="selectedTag" @tag-click="handleTagClick" />
  </div>
</div>

<style scoped>
.main-layout {
  display: flex;
  gap: 30px;
  align-items: flex-start;
}

.content-left {
  flex: 1;
  min-width: 0;
}

.sidebar-right {
  flex-shrink: 0;
  width: 350px;
  position: sticky;
  top: 94px;
}

.sidebar-right :deep(.calendar-card) {
  margin-bottom: 20px;
}

.filter-bar {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 20px;
  background-color: var(--vp-c-bg-soft);
  border-radius: 8px;
  border-left: 4px solid var(--vp-c-brand-1);
}

.filter-label {
  font-size: 14px;
  color: var(--vp-c-text-2);
  margin-right: 8px;
}

.filter-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  background-color: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  margin-right: 12px;
}

.filter-clear {
  padding: 6px 16px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-clear:hover {
  background-color: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  border-color: var(--vp-c-brand-1);
}

.filter-fade-enter-active,
.filter-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.filter-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.post-list-move,
.post-list-enter-active,
.post-list-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.post-list-enter-from,
.post-list-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.post-list-leave-active {
  position: absolute;
  width: 100%;
}

@media (max-width: 960px) {
  .main-layout {
    flex-direction: column;
  }
  
  .content-left {
    order: 2;
  }
  
  .sidebar-right {
    width: 100%;
    position: static;
    order: 1;
  }

  .sidebar-right :deep(.calendar-card) {
    display: none;
  }
}
</style>