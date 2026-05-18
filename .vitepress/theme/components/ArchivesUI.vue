
<!-- 文章归档组件,按年份和月份展示文章列表,包含贡献图表和分页功能 -->
<script setup lang="ts">
import { withBase } from "vitepress";
import { computed, ref, onMounted, nextTick, watch, defineAsyncComponent } from "vue";
const ContributeChart = defineAsyncComponent(() => import("./ContributeChart.vue"));

interface Post {
  url: string;
  title: string;
  date: string;
  frontmatter?: {
    titleTag?: string;
  };
}

interface Props {
  posts: Post[];
  title?: string;
  totalCountLabel?: string;
  yearLabel?: string;
  monthLabel?: string;
  countLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: "归档",
  totalCountLabel: "共 {count} 篇文章",
  yearLabel: "年",
  monthLabel: "月",
  countLabel: " 篇",
});

const STORAGE_KEY = 'archives-current-year';
const timelineItemListInstance = ref<HTMLLIElement[]>([]);

const currentPage = ref(0);

const loadCurrentPage = () => {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved !== null) {
    const savedIndex = parseInt(saved, 10);
    if (!isNaN(savedIndex) && savedIndex >= 0 && sortedYears.value.length > 0 && savedIndex < sortedYears.value.length) {
      currentPage.value = savedIndex;
    }
  } else {
    const currentYear = new Date().getFullYear().toString();
    const currentIndex = sortedYears.value.indexOf(currentYear);
    if (currentIndex !== -1) {
      currentPage.value = currentIndex;
    }
  }
};

const saveCurrentPage = (page: number) => {
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, page.toString());
};

const allGroupedPosts = computed(() => {
  const result: Record<string, Record<string, Post[]>> = {};

  props.posts.forEach(post => {
    const date = new Date(post.date);
    const year = date.getFullYear().toString();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    if (!result[year]) {
      result[year] = {};
    }
    if (!result[year][month]) {
      result[year][month] = [];
    }
    result[year][month].push(post);
  });

  return result;
});

const sortedYears = computed(() => {
  return Object.keys(allGroupedPosts.value).sort((a, b) => parseInt(b) - parseInt(a));
});

watch(sortedYears, () => {
  if (sortedYears.value.length > 0) {
    loadCurrentPage();
  }
}, { immediate: true });

const totalPages = computed(() => {
  return sortedYears.value.length;
});

const currentYear = computed(() => {
  return sortedYears.value[currentPage.value];
});

const groupedPosts = computed(() => {
  if (!currentYear.value) return {};
  return {
    [currentYear.value]: allGroupedPosts.value[currentYear.value]
  };
});

const displayedYears = computed(() => {
  const years: (string | number)[] = [];
  const total = totalPages.value;
  const current = currentPage.value;
  
  if (total <= 3) {
    return sortedYears.value;
  } else {
    if (current === 0) {
      for (let i = 0; i <= 2; i++) {
        years.push(sortedYears.value[i]);
      }
    } else if (current === total - 1) {
      for (let i = total - 3; i < total; i++) {
        years.push(sortedYears.value[i]);
      }
    } else {
      for (let i = current - 1; i <= current + 1; i++) {
        years.push(sortedYears.value[i]);
      }
    }
  }
  
  return years;
});

const goToYear = (year: string) => {
  const index = sortedYears.value.indexOf(year);
  if (index !== -1 && index !== currentPage.value) {
    currentPage.value = index;
    saveCurrentPage(index);
  }
};

const yearCounts = computed(() => {
  const counts: Record<string, number> = {};

  Object.entries(groupedPosts.value).forEach(([year, months]) => {
    counts[year] = Object.values(months).reduce((sum, posts) => sum + posts.length, 0);
  });

  return counts;
});

const animateItems = () => {
  // 清空数组，防止重复添加
  timelineItemListInstance.value = [];
  
  nextTick(() => {
    if (timelineItemListInstance.value.length > 0) {
      timelineItemListInstance.value.forEach((item, index) => {
        // 重置动画状态
        item.style.opacity = "0";
        item.style.transform = "translateY(10px)";
        
        // 重新执行动画
        setTimeout(() => {
          item.style.opacity = "1";
          item.style.transform = "translateY(0)";
        }, index * 50);
      });
    }
  });
};

onMounted(() => {
  animateItems();
});

// 当年份变化时，重新执行动画
watch(currentYear, () => {
  animateItems();
});
</script>

<template>
  <div class="tk-archives">
    <div class="tk-archives__header">
      <h1>{{ title }}</h1>
      <div class="count">
        {{ totalCountLabel.replace("{count}", posts.length) }}
      </div>
    </div>

    <div class="contribute-chart-container">
      <ContributeChart :posts="posts" />
    </div>

    <div class="tk-archives__timeline">
      <template v-for="(months, year) in groupedPosts" :key="year">
        <div class="tk-archives__timeline--year">
          <div class="year">{{ year }}{{ yearLabel }}</div>
          <div class="count">{{ yearCounts[year] }}{{ countLabel }}</div>
        </div>

        <div class="tk-archives__timeline__m">
          <template v-for="(posts, month) in months" :key="month">
            <div class="tk-archives__timeline__m--month">
              <div class="month">{{ month }}{{ monthLabel }}</div>
            </div>

            <ul>
              <li
                v-for="(item, index) in posts"
                :key="`${item.url}-${index}`"
                class="timeline-item"
                :ref="el => el && timelineItemListInstance.push(el)"
              >
                <a :href="item.url ? withBase(item.url) : undefined" :aria-label="item.title">
                  <span class="date">{{ item.date?.slice(5, 10) }}</span>
                  <span class="title">
                    <span v-if="item.frontmatter?.titleTag" class="title-tag">{{ item.frontmatter.titleTag }}</span>
                    {{ item.title }}
                  </span>
                </a>
              </li>
            </ul>
          </template>
        </div>
      </template>
    </div>

    <div class="tk-archives__pagination" v-if="totalPages > 1">
      <button 
        class="pagination-btn pagination-btn--prev" 
        :disabled="currentPage === 0"
        @click="goToYear(sortedYears[currentPage - 1])"
        aria-label="上一年"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m15 18-6-6 6-6"/>
        </svg>
      </button>
      
      <div class="pagination-numbers">
        <template v-for="year in displayedYears" :key="year">
          <button 
            v-if="year === -1"
            class="pagination-ellipsis"
            disabled
          >
            ...
          </button>
          <button 
            v-else
            class="pagination-number"
            :class="{ 'pagination-number--active': year === currentYear }"
            @click="goToYear(year)"
            :aria-label="year"
            :aria-current="year === currentYear ? 'page' : undefined"
          >
            {{ year }}
          </button>
        </template>
      </div>
      
      <button 
        class="pagination-btn pagination-btn--next" 
        :disabled="currentPage === totalPages - 1"
        @click="goToYear(sortedYears[currentPage + 1])"
        aria-label="下一年"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m9 18 6-6-6-6"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.tk-archives {
  margin:  auto;
  width: 100%;
  padding: 30px 40px;
  box-shadow: var(--vp-shadow-3);
  border-radius: 10px;
  background-color: var(--vp-c-bg);
  position: relative;
  overflow: hidden;
}

.tk-archives::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 18px;
  background-image: url('/img/img_bg/amimals_wall.avif');
  background-size: auto 100%;
  background-position: center;
  background-repeat: repeat-x;
  z-index: 1;
}

@media (min-width: 1280px) {
  .tk-archives {
    width: 1300px;
  }
}

@media (max-width: 1280px) {
  .tk-archives {
    padding: 20px 20px;
  }
}

@media (max-width: 768px) {
  .contribute-chart-container {
    display: none;
  }
}

.tk-archives__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.tk-archives__header h1 {
  font-size: 32px;
  line-height: 32px;
  font-weight: 600;
  margin: 0;
}

.tk-archives__header .count {
  font-size: 14px;
  opacity: 0.8;
  font-weight: 300;
  font-style: oblique;
}

.tk-archives__timeline {
  margin: 32px 0;
}

.tk-archives__timeline--year {
  border-bottom: 1px solid var(--vp-c-divider);
  margin-top: 32px;
  background-color: var(--vp-c-bg);
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tk-archives__timeline--year .year {
  padding: 8px 0;
  font-size: 24px;
  font-weight: 500;
}

.tk-archives__timeline--year .count {
  font-size: 14px;
  opacity: 0.8;
  font-weight: 300;
  font-style: oblique;
}

.tk-archives__timeline__m {
  margin-top: 16px;
}

.tk-archives__timeline__m--month {
  border-bottom: 1px solid var(--vp-c-divider);
  margin-top: 16px;
}

.tk-archives__timeline__m--month .month {
  padding-bottom: 8px;
  font-size: 19px;
}

.tk-archives__timeline__m ul {
  padding: 8px 16px;
  list-style: none;
  margin: 0;
}

.tk-archives__timeline__m li {
  line-height: 2;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.tk-archives__timeline__m li a {
  display: block;
  padding: 4px 0;
  transition: padding-left 0.2s ease;
  text-decoration: none;
  color: var(--vp-c-text-1);
}

.tk-archives__timeline__m li a:hover {
  padding-left: 16px;
  color: var(--vp-c-brand);
  background: var(--vp-c-bg-soft);
}

.tk-archives__timeline__m li .date {
  opacity: 0.6;
  font-size: 13.6px;
  margin-right: 8px;
}

.tk-archives__timeline__m li .title {
  font-size: 15px;
}

.tk-archives__timeline__m li .title-tag {
  display: inline-block;
  padding: 2px 8px;
  margin-right: 8px;
  font-size: 12px;
  border-radius: 4px;
  background: var(--vp-c-brand);
  color: var(--vp-c-bg);
  font-weight: 500;
}

.tk-archives__pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
  flex-wrap: nowrap;
  overflow-x: auto;
  padding-bottom: 10px;
}

.pagination-numbers {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.tk-archives__pagination::-webkit-scrollbar {
  height: 4px;
}

.tk-archives__pagination::-webkit-scrollbar-track {
  background: var(--vp-c-bg-soft);
  border-radius: 2px;
}

.tk-archives__pagination::-webkit-scrollbar-thumb {
  background: var(--vp-c-divider);
  border-radius: 2px;
}

.tk-archives__pagination::-webkit-scrollbar-thumb:hover {
  background: var(--vp-c-text-2);
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn:hover:not(:disabled) {
  background-color: var(--vp-c-bg);
  border-color: var(--vp-c-brand);
  color: var(--vp-c-brand);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-number {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 60px;
  height: 36px;
  padding: 0 16px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-number:hover:not(:disabled) {
  background-color: var(--vp-c-bg);
  border-color: var(--vp-c-brand);
  color: var(--vp-c-brand);
}

.pagination-number--active {
  background-color: var(--vp-c-brand);
  color: var(--vp-c-bg);
  border-color: var(--vp-c-brand);
  font-weight: 600;
}

.pagination-ellipsis {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background-color: transparent;
  border: none;
  cursor: default;
}

@media (max-width: 768px) {
  .tk-archives__pagination {
    gap: 8px;
    padding: 16px 0;
  }
  
  .pagination-btn,
  .pagination-ellipsis {
    min-width: 32px;
    height: 32px;
    font-size: 13px;
  }
  
  .pagination-number {
    min-width: 50px;
    height: 32px;
    padding: 0 12px;
    font-size: 13px;
  }
}
</style>
