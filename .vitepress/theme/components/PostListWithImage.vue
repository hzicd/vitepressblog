<script setup lang="ts">
import { withBase } from "vitepress";
import { computed, ref, watch } from "vue";

interface Post {
  url: string;
  title?: string;
  date: string;
  description?: string;
  image?: string;
  frontmatter?: {
    titleTag?: string;
  };
}

interface Props {
  posts: Post[];
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: "文章列表",
});

const STORAGE_KEY = "tk-post-list-current-year";

const allGroupedPosts = computed(() => {
  const result: Record<string, Post[]> = {};
  props.posts.forEach((post) => {
    const year = new Date(post.date).getFullYear().toString();
    if (!result[year]) result[year] = [];
    result[year].push(post);
  });
  return result;
});

const sortedYears = computed(() =>
  Object.keys(allGroupedPosts.value).sort((a, b) => parseInt(b) - parseInt(a))
);

const currentPage = ref(0);

const loadCurrentPage = () => {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
  if (saved !== null) {
    const idx = parseInt(saved, 10);
    if (!isNaN(idx) && idx >= 0 && idx < sortedYears.value.length) {
      currentPage.value = idx;
      return;
    }
  }
  const currentYear = new Date().getFullYear().toString();
  const idx = sortedYears.value.indexOf(currentYear);
  currentPage.value = idx !== -1 ? idx : 0;
};

watch(sortedYears, () => {
  if (sortedYears.value.length > 0) loadCurrentPage();
}, { immediate: true });

const totalPages = computed(() => sortedYears.value.length);

const currentYear = computed(() => sortedYears.value[currentPage.value]);

const currentPosts = computed(() =>
  currentYear.value ? allGroupedPosts.value[currentYear.value] || [] : []
);

const yearCounts = computed(() => {
  const counts: Record<string, number> = {};
  Object.entries(allGroupedPosts.value).forEach(([year, posts]) => {
    counts[year] = posts.length;
  });
  return counts;
});

const displayedYears = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  if (total <= 3) return sortedYears.value;
  if (current === 0) return sortedYears.value.slice(0, 3);
  if (current === total - 1) return sortedYears.value.slice(total - 3, total);
  return sortedYears.value.slice(current - 1, current + 2);
});

const goToYear = (year: string) => {
  const idx = sortedYears.value.indexOf(year);
  if (idx !== -1 && idx !== currentPage.value) {
    currentPage.value = idx;
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, idx.toString());
  }
};
</script>

<template>
  <div class="tk-post-list">
    <div class="tk-post-list__header">
      <h2>{{ title }}</h2>
      <div class="count">{{ posts.length }} 篇文章</div>
    </div>

    <div class="tk-post-list__year-bar">
      <span class="year-label">{{ currentYear }} 年</span>
      <span class="year-count">{{ yearCounts[currentYear] || 0 }} 篇</span>
    </div>

    <Transition name="post-fade" mode="out-in">
      <div class="tk-post-list__content" :key="currentYear">
        <article
          v-for="(post, index) in currentPosts"
          :key="`${post.url}-${index}`"
          class="tk-post-item"
          :style="{ animationDelay: `${index * 40}ms` }"
        >
        <a :href="post.url ? withBase(post.url) : undefined" class="tk-post-item__link">
          <div class="tk-post-item__image">
            <img
              v-if="post.image"
              :src="withBase(post.image)"
              :alt="post.title"
            />
            <div v-else class="tk-post-item__image-placeholder">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </div>
          </div>

          <div class="tk-post-item__body">
            <h3 class="tk-post-item__title">
              <span v-if="post.frontmatter?.titleTag" class="title-tag">{{ post.frontmatter.titleTag }}</span>
              {{ post.title || '...' }}
            </h3>
            <p v-if="post.description" class="tk-post-item__description">
              {{ post.description }}
            </p>
            <span class="tk-post-item__date">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ post.date }}
            </span>
          </div>
        </a>
      </article>
    </div>
    </Transition>

    <div class="tk-post-list__pagination" v-if="totalPages > 1">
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
        <button
          v-for="year in displayedYears"
          :key="year"
          class="pagination-number"
          :class="{ 'pagination-number--active': year === currentYear }"
          @click="goToYear(year)"
          :aria-label="year"
          :aria-current="year === currentYear ? 'page' : undefined"
        >
          {{ year }}
        </button>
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
.tk-post-list {
  margin: auto;
  width: 100%;
  padding: 30px 40px;
  box-shadow: var(--vp-shadow-3);
  border-radius: 10px;
  background-color: var(--vp-c-bg);
  position: relative;
  overflow: hidden;
}

.tk-post-list::before {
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
  .tk-post-list {
    width: 1300px;
  }
}

@media (max-width: 1280px) {
  .tk-post-list {
    padding: 20px 20px;
  }
}

.tk-post-list__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.tk-post-list__header h2 {
  font-size: 28px;
  line-height: 28px;
  font-weight: 600;
  margin: 0;
}

.tk-post-list__header .count {
  font-size: 14px;
  opacity: 0.8;
  font-weight: 300;
  font-style: oblique;
}

.tk-post-list__content {
  display: flex;
  flex-direction: column;
}

.tk-post-item + .tk-post-item {
  border-top: 1px solid var(--vp-c-divider);
}

.tk-post-item__link {
  display: flex;
  gap: 24px;
  padding: 20px 0;
  text-decoration: none;
  color: inherit;
  transition: background-color 0.2s ease;
}

.tk-post-item__link:hover {
  background-color: var(--vp-c-bg-soft);
  margin: 0 -16px;
  padding-left: 16px;
  padding-right: 16px;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .tk-post-item__link {
    flex-direction: column;
    gap: 12px;
  }

  .tk-post-item__link:hover {
    margin: 0 -8px;
    padding-left: 8px;
    padding-right: 8px;
  }
}

.tk-post-item__image {
  flex-shrink: 0;
  width: 200px;
  height: 130px;
  border-radius: 8px;
  overflow: hidden;
}

@media (max-width: 768px) {
  .tk-post-item__image {
    width: 100%;
    height: 180px;
  }
}

.tk-post-item__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.tk-post-item__link:hover .tk-post-item__image img {
  transform: scale(1.06);
}

.tk-post-item__image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--vp-c-bg-soft);
  color: var(--vp-c-text-3);
}

.tk-post-item__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.tk-post-item__title {
  font-size: 17px;
  font-weight: 600;
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.title-tag {
  display: inline-block;
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 4px;
  background: var(--vp-c-brand);
  color: var(--vp-c-bg);
  font-weight: 500;
  flex-shrink: 0;
}

.tk-post-item__description {
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tk-post-item__date {
  font-size: 13px;
  opacity: 0.5;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tk-post-list__year-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.tk-post-list__year-bar .year-label {
  font-size: 24px;
  font-weight: 500;
}

.tk-post-list__year-bar .year-count {
  font-size: 14px;
  opacity: 0.6;
  font-weight: 300;
}

.tk-post-list__pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
}

.pagination-numbers {
  display: flex;
  align-items: center;
  gap: 8px;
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

/* page transition */
.post-fade-enter-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.post-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.post-fade-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.post-fade-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* item stagger */
.tk-post-item {
  animation: postItemIn 0.35s ease-out both;
}
@keyframes postItemIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>