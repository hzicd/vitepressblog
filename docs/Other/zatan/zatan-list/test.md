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
  {
    title: 'Vue 3 组合式 API 实战',
    url: './vue3',
    date: '2025-01-15',
    author: '李四',
    description: '深入探讨 Vue 3 组合式 API 的使用技巧和最佳实践，包括 setup 语法糖、响应式系统、生命周期等核心概念',
    coverImg: '/img/cicd2.png',
    tags: ['Vue', '前端'],
    sticky: 2,
  },
  {
    title: 'React Hooks 深度解析',
    url: './react-hooks',
    date: '2025-01-10',
    author: '王五',
    description: '全面解析 React Hooks 的原理和使用场景，包括 useState、useEffect、useMemo 等常用 Hook 的实战应用',
    coverImg: '/img/cicd3.png',
    tags: ['React', '前端'],
    sticky: 3,
  },
  {
    title: 'TypeScript 高级类型技巧',
    url: './typescript',
    date: '2025-01-05',
    author: '赵六',
    description: '分享 TypeScript 高级类型的使用技巧，包括泛型、条件类型、映射类型等，让你的代码更加类型安全',
    coverImg: '/img/cicd1.png',
    tags: ['TypeScript', '前端'],
    sticky: 4,
  },
  {
    title: 'Node.js 性能优化指南',
    url: './nodejs',
    date: '2024-12-28',
    author: '钱七',
    description: '详细介绍 Node.js 后端开发的性能优化策略，包括异步处理、内存管理、缓存策略等实用技巧',
    coverImg: '/img/cicd2.png',
    tags: ['Node.js', '后端'],
    sticky: 5,
  },
  {
    title: 'CSS Grid 布局完全指南',
    url: './css-grid',
    date: '2024-12-20',
    author: '孙八',
    description: '全面介绍 CSS Grid 网格布局的使用方法，从基础概念到复杂布局的实现，助你掌握现代 CSS 布局技术',
    coverImg: '/img/cicd3.png',
    tags: ['CSS', '前端'],
    sticky: 6,
  },
  {
    title: 'Docker 容器化部署实践',
    url: './docker',
    date: '2024-12-15',
    author: '周九',
    description: '从零开始学习 Docker 容器技术，包括镜像构建、容器管理、Docker Compose 等实用内容',
    coverImg: '/img/cicd1.png',
    tags: ['Docker', 'DevOps'],
    sticky: 7,
  },
  {
    title: 'Git 工作流最佳实践',
    url: './git',
    date: '2024-12-10',
    author: '吴十',
    description: '分享团队协作中的 Git 工作流管理，包括分支策略、代码审查、版本发布等实践经验',
    coverImg: '/img/cicd2.png',
    tags: ['Git', '工具'],
    sticky: 8,
  },
  {
    title: 'Webpack 5 配置详解',
    url: './webpack',
    date: '2024-12-05',
    author: '郑十一',
    description: '深入讲解 Webpack 5 的配置和优化技巧，包括模块联邦、缓存策略、代码分割等高级特性',
    coverImg: '/img/cicd3.png',
    tags: ['Webpack', '前端'],
    sticky: 9,
  },
  {
    title: '微前端架构设计',
    url: './micro-frontend',
    date: '2024-11-28',
    author: '王十二',
    description: '探讨微前端架构的设计理念和实现方案，包括 qiankun、single-spa 等主流框架的使用',
    coverImg: '/img/cicd1.png',
    tags: ['架构', '前端'],
    sticky: 10,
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
