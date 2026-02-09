---
layout: home
sidebar: false
aside: false
---

<script setup>
import { ref, computed } from 'vue';

const stickyPosts = [
  {
    title: '置顶文章',
    url: './lgngn',
    date: '2025-01-20',
    author: '张三',
    description: '分析 2025 年前端技术的发展趋势，包括 AI 辅助开发、WebAssembly、边缘计算等按时打卡放假啊；是的就发了；手机垃圾；老师都解封了；就进来看加入叫4理解3啦叫2了解啦3几了；可3距离；开3记录叫几节课解决了墙帮我卡机 ',
    coverImg: '/img/cicd1.png',

    tags: ['2025'],
    sticky: 1,
    titleTag: '置顶',
  },
  {
    title: '置顶文章',
    url: './lgngn',
    date: '2025-01-20',
    author: '张三',
    description: '分析 2025 年前端技术的发展趋势，包括 AI 辅助开发、WebAssembly、边缘计算等按时打卡放假啊；是的就发了；手机垃圾；老师都解封了；就进来看加入叫4理解3啦叫2了解啦3几了；可3距离；开3记录叫几节课解决了墙帮我卡机 ',
    coverImg: '/img/cicd1.png',

    tags: ['2025'],
    sticky: 1,
    titleTag: '置顶',
  },
  {
    title: '置顶文章',
    url: './lgngn',
    date: '2025-01-20',
    author: '张三',
    description: '分析 2025 年前端技术的发展趋势，包括 AI 辅助开发、WebAssembly、边缘计算等按时打卡放假啊；是的就发了；手机垃圾；老师都解封了；就进来看加入叫4理解3啦叫2了解啦3几了；可3距离；开3记录叫几节课解决了墙帮我卡机 ',
    coverImg: '/img/cicd1.png',

    tags: ['2025'],
    sticky: 1,
    titleTag: '置顶',
  },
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

<div v-if="selectedTag" class="filter-bar">
  <span class="filter-label">当前筛选：</span>
  <span class="filter-tag">{{ selectedTag }}</span>
  <button class="filter-clear" @click="showAll">显示全部</button>
</div>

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

@media (max-width: 960px) {
  .main-layout {
    flex-direction: column;
  }
  
  .sidebar-right {
    width: 100%;
    position: static;
  }
}
</style>
