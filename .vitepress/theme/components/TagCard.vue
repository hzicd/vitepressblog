<!-- 标签卡片组件,展示文章标签列表,支持标签点击和数量统计 -->
<script setup lang="ts">
import { computed } from "vue";

interface TagData {
  name: string;
  count: number;
}

interface Props {
  tags: string[];
  title?: string;
  limit?: number;
  showMore?: boolean;
  moreLabel?: string;
  moreLink?: string;
  tagColors?: Array<{
    border: string;
    bg: string;
    text: string;
  }>;
  selectedTag?: string | null;
}

const props = withDefaults(defineProps<Props>(), {
  title: '标签',
  limit: 21,
  showMore: true,
  moreLabel: '更多',
  moreLink: '/tags',
  tagColors: () => [
    { border: '#bfdbfe', bg: '#eff6ff', text: '#2563eb' },
    { border: '#e9d5ff', bg: '#faf5ff', text: '#9333ea' },
    { border: '#fbcfe8', bg: '#fdf2f8', text: '#db2777' },
    { border: '#a7f3d0', bg: '#ecfdf5', text: '#059669' },
    { border: '#fde68a', bg: '#fffbeb', text: '#d97706' },
    { border: '#a5f3fc', bg: '#ecfeff', text: '#0891b2' },
    { border: '#c7d2fe', bg: '#eef2ff', text: '#4f46e5' },
  ],
  selectedTag: null,
});

const emit = defineEmits<{
  tagClick: [tagName: string];
}>();

const tagData = computed(() => {
  const tagMap = new Map<string, number>();
  
  props.tags.forEach(tag => {
    tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
  });
  
  return Array.from(tagMap.entries()).map(([name, count]) => ({
    name,
    count,
  })).sort((a, b) => b.count - a.count);
});

const displayedTags = computed(() => {
  return tagData.value.slice(0, props.limit);
});

const getTagStyle = (index: number) => {
  const color = props.tagColors[index % props.tagColors.length];
  return {
    backgroundColor: color.bg,
    color: color.text,
    borderColor: color.border,
  };
};
</script>

<template>
  <div class="tk-tag-card card">
    <div class="tk-tag-card__header">
      <span class="title">{{ title }}</span>
    </div>
    
    <div class="tk-tag-card__list">
      <span
        v-for="(tag, index) in displayedTags"
        :key="tag.name"
        :style="getTagStyle(index)"
        :class="['tag-item', { 'tag-item--active': tag.name === selectedTag }]"
        class="tag-item"
        @click="emit('tagClick', tag.name)"
      >
        <span class="tag-name">{{ tag.name }}</span>
        <span class="tag-num">{{ tag.count }}</span>
      </span>
      
      <a
        v-if="showMore && tagData.length > limit"
        :href="moreLink"
        class="more"
      >
        {{ moreLabel }}
      </a>
    </div>
  </div>
</template>

<style scoped>
.tk-tag-card {
  padding: 15px;
  width: 350px;
  border-radius: 8px;
  box-shadow: 0 2px 10px 2px rgba(0, 0, 0, 0.1);
  background-color: var(--vp-c-bg-elv);
  transition: box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1), transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.tk-tag-card:hover {
  box-shadow: 0 1px 16px 4px rgba(0, 0, 0, 0.2);
  transform: scale(1.01);
}

.dark .tk-tag-card {
  box-shadow: 0 2px 10px 2px rgba(255, 255, 255, 0.12);
}

.dark .tk-tag-card:hover {
  box-shadow: 0 3px 12px 3px rgba(255, 255, 255, 0.2);
}

.tk-tag-card__header {
  margin-bottom: 10px;
}

.tk-tag-card__header .title {
  font-size: 19px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.tk-tag-card__list {
  position: relative;
  margin-top: 5px;
}

.tag-item {
  display: inline-block;
  position: relative;
  padding: 4px 12px 4px 8px;
  transition: all 0.3s ease;
  border-radius: 3px;
  margin: 0 5px 6px;
  height: 26px;
  line-height: 18px;
  font-size: 13px;
  text-align: center;
  border: 1px solid;
  text-decoration: none;
  cursor: pointer;
}

.tag-item:hover {
  transform: translateY(-2px) scale(1.05);
}

.tag-item--active {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-width: 2px;
  animation: fadeIn 0.4s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0.5;
    transform: scale(1);
  }
  to {
    opacity: 1;
    transform: scale(1.05);
  }
}

.tag-item--active:hover {
  transform: scale(1.08);
}

.tag-item .tag-name {
  font-weight: 500;
}

.tag-item .tag-num {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  font-size: 13px;
  padding: 0 4px;
  border-radius: 8px;
  background-color: var(--vp-c-bg);
  color: inherit;
  font-weight: 500;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid var(--vp-c-divider);
}

.more {
  font-size: 15px;
  line-height: 15px;
  color: var(--vp-c-text-1);
  text-decoration: none;
  margin-left: 5px;
}

.more:hover {
  transform: none;
  color: var(--vp-c-brand-1);
}

@media (max-width: 768px) {
  .tk-tag-card {
    width: 100%;
    padding: 12px;
  }
  
  .tk-tag-card__header .title {
    font-size: 17px;
  }
  
  .tag-item {
    font-size: 12px;
    height: 26px;
    line-height: 18px;
    padding: 4px 10px 4px 6px;
  }
}
</style>
