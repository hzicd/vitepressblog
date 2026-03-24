<!-- 文章卡片组件,展示文章标题、摘要、封面图、作者、日期、标签等信息 -->
<script setup lang="ts">
import { computed, ref, onMounted } from "vue";

interface PostData {
  title: string;
  url: string;
  date?: string;
  author?: string;
  categories?: string[];
  tags?: string[];
  description?: string;
  excerpt?: string;
  coverImg?: string;
  sticky?: number;
  titleTag?: string;
}

interface Props {
  post: PostData;
  showCover?: boolean;
  coverMode?: 'default' | 'full';
  showExcerpt?: boolean;
  excerptPosition?: 'top' | 'bottom';
  showMore?: boolean;
  moreLabel?: string;
  showAuthor?: boolean;
  showDate?: boolean;
  showCategory?: boolean;
  showTag?: boolean;
  splitSeparator?: boolean;
  dateFormat?: string;
  titleTagPosition?: 'left' | 'right';
  isFirst?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showCover: true,
  coverMode: 'default',
  showExcerpt: true,
  excerptPosition: 'bottom',
  showMore: true,
  moreLabel: '阅读更多 >',
  showAuthor: true,
  showDate: true,
  showCategory: true,
  showTag: true,
  splitSeparator: false,
  dateFormat: 'yyyy-MM-dd',
  titleTagPosition: 'right',
});

const articleWordCount = ref(0);

const formatDate = (date?: string) => {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const excerpt = computed(() => {
  return props.post.description || props.post.excerpt || '';
});

const wordCount = computed(() => {
  return articleWordCount.value;
});

const fetchArticleContent = async () => {
  try {
    let url = props.post.url;
    if (url.endsWith('/')) {
      url = url.slice(0, -1);
    }
    if (url.endsWith('.html')) {
      url = url.slice(0, -5);
    }
    
    const markdownUrl = `${url}.md`;
    const response = await fetch(markdownUrl);
    if (response.ok) {
      const content = await response.text();
      articleWordCount.value = content.length;
    }
  } catch (error) {
    console.error('Failed to fetch article content:', error);
  }
};

onMounted(() => {
  fetchArticleContent();
});

const coverImgList = computed(() => {
  if (!props.post.coverImg) return [];
  return Array.isArray(props.post.coverImg) ? props.post.coverImg : [props.post.coverImg];
});

const coverImg = computed(() => {
  if (coverImgList.value.length === 0) return '';
  const randomIndex = Math.floor(Math.random() * coverImgList.value.length);
  return coverImgList.value[randomIndex];
});

const isShowInfo = computed(() => {
  return props.showAuthor || props.showDate || props.showCategory || props.showTag;
});
</script>

<template>
  <div class="tk-post-item fade-in" :class="{ 'first-item': isFirst }">
    <i
      v-if="post.sticky"
      class="pin"
      :title="`置顶 ${post.sticky}`"
      aria-label="置顶"
    />

    <div class="list flx">
      <div class="left">
        <a class="left__title hover-color sle" :href="post.url" :aria-label="post.title">
          <span v-if="post.titleTag && titleTagPosition === 'left'" class="title-tag left">
            {{ post.titleTag }}
          </span>
          <span class="title-text">{{ post.title }}</span>
          <span v-if="post.titleTag && titleTagPosition === 'right'" class="title-tag right">
            {{ post.titleTag }}
          </span>
        </a>

        <div
          v-if="showExcerpt && excerpt && excerptPosition === 'top'"
          class="left__excerpt top"
          aria-label="文章摘要"
        >
          <div class="excerpt" v-html="excerpt" />
          <a v-if="showMore" class="more" :href="post.url" :aria-label="moreLabel">
            {{ moreLabel }}
          </a>
        </div>

        <div class="left__footer" aria-label="文章信息">
          <template v-if="isShowInfo">
            <span v-if="showAuthor && post.author" class="tk-article-info__item">
              <span class="tk-article-info__icon">👤</span>
              <span class="tk-article-info__text">{{ post.author }}</span>
            </span>

            <span v-if="showDate && post.date" :class="['tk-article-info__item', { split: splitSeparator }]">
              <span class="tk-article-info__icon">📅</span>
              <span class="tk-article-info__text">{{ formatDate(post.date) }}</span>
            </span>

            <span v-if="showCategory && wordCount" :class="['tk-article-info__item', { split: splitSeparator }]">
              <span class="tk-article-info__icon">📝</span>
              <span class="tk-article-info__text">约{{ wordCount }} 字</span>
            </span>

            <span v-if="showTag && post.tags?.length" :class="['tk-article-info__item', { split: splitSeparator }]">
              <span class="tk-article-info__icon">🏷️</span>
              <template v-for="(tag, index) in post.tags" :key="index">
                <span class="tk-article-info__text">
                  {{ tag }}
                </span>
              </template>
            </span>
          </template>
        </div>

        <div
          v-if="showExcerpt && excerpt && excerptPosition === 'bottom'"
          class="left__excerpt bottom"
          aria-label="文章摘要"
        >
          <div class="excerpt" v-html="excerpt" />
          <a v-if="showMore" class="more" :href="post.url" :aria-label="moreLabel">
            {{ moreLabel }}
          </a>
        </div>
      </div>

      <div v-if="showCover && coverImg" class="right flx-align-center">
        <a :href="post.url" :class="`${coverMode} cover`" aria-label="封面图">
          <div
            v-if="coverMode === 'default'"
            class="cover-img"
            :style="`background-image: url(${coverImg});`"
          />
          <img v-else :src="coverImg" class="cover-img" alt="封面图" />
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tk-post-item {
  margin-bottom: 14px;
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 2px 10px 2px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1), transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  background-color: var(--vp-c-bg-elv);
}



.tk-post-item:hover {
  box-shadow: 0 1px 16px 4px rgba(0, 0, 0, 0.2);
  transform: scale(1.01);
}

.dark .tk-post-item {
  box-shadow: 0 2px 10px 2px rgba(255, 255, 255, 0.12);
}

.dark .tk-post-item:hover {
  box-shadow: 0 3px 12px 3px rgba(255, 255, 255, 0.2);
}

.pin {
  position: absolute;
  overflow: hidden;
  width: 30px;
  height: 30px;
  top: -4px;
  left: -4px;
  opacity: 0.5;
  z-index: 9;
}

.pin::before {
  content: "";
  position: absolute;
  width: 120%;
  height: 30px;
  background-image: linear-gradient(45deg, var(--vp-c-brand-1), var(--vp-c-brand-1));
  transform: rotate(-45deg) translateY(-20px);
  box-shadow: 0 5px 10px rgba(0, 0, 0, 0.23);
}

.list {
  display: flex;
  width: 100%;
}

.left {
  width: 100%;
  padding: 16px 24px;
  flex: 1;
}

.left__title {
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: color 0.2s;
  gap: 8px;
}

.left__title:hover {
  color: var(--vp-c-brand-1);
}

.title-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 4px;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-weight: 500;
  flex-shrink: 0;
}

.title-tag.left {
  margin-right: 0;
}

.title-tag.right {
  margin-left: 0;
}

.left__excerpt {
  margin: 8px 0;
}

.left__excerpt.top {
  margin-bottom: 8px;
}

.left__excerpt.bottom {
  border-top: 1px solid var(--vp-c-divider);
  margin-top: 8px;
  padding-top: 8px;
}

.excerpt {
  color: #86909c;
  font-size: 14px;
  line-height: 1.6;
}

.dark .excerpt {
  color: #9facba;
}

.excerpt h1,
.excerpt h2,
.excerpt h3 {
  display: none;
}

.excerpt img {
  max-height: 280px;
  max-width: 100%;
  margin: 0 auto;
}

.more {
  float: right;
  line-height: 16px;
  color: var(--vp-c-brand-2);
  margin-right: 16px;
  text-decoration: none;
}

.more:hover {
  color: var(--vp-c-brand-1);
}

.left__footer {
  margin-top: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.tk-article-info__item {
  display: inline-flex;
  align-items: center;
  margin-right: 16px;
}

.tk-article-info__item.split:not(:last-child)::after {
  content: "";
  display: inline-block;
  width: 0.8px;
  height: 8px;
  margin: 0 10px;
  background-color: var(--vp-c-text-2);
}

.tk-article-info__icon {
  vertical-align: -1px;
  margin-right: 3px;
  font-size: 12px;
}

.tk-article-info__text {
  color: var(--vp-c-text-2);
  text-decoration: none;
}

.tk-article-info__text:hover {
  color: var(--vp-c-brand-1);
}

.right {
  display: flex;
  align-items: center;
}

.cover {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.cover.default .cover-img {
  width: 160px;
  height: 100px;
  border-radius: 2px;
  margin-right: 24px;
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center;
}

.cover.full {
  height: 100%;
}

.cover.full .cover-img {
  max-width: 200px;
  height: 140px;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 8% 100%);
  transition: transform 0.3s linear;
}

.cover.full .cover-img:hover {
  transform: scale(1.1, 1.1);
}

@media (max-width: 640px) {
  .right {
    display: none;
  }

  .left {
    padding: 12px 16px;
  }

  .left__title {
    font-size: 18px;
  }
}

.flx {
  display: flex;
}

.flx-align-center {
  align-items: center;
}

.sle {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hover-color {
  transition: color 0.2s;
}

.hover-color:hover {
  color: var(--vp-c-brand-1);
}

.post-list-enter-active,
.post-list-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.post-list-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.post-list-leave-to {
  opacity: 0;
  transform: scale(0.95);
  height: 0;
  margin: 0;
  padding: 0;
}

.post-list-leave-active {
  position: absolute;
  width: 100%;
}

.post-list-move {
  transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-in {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
