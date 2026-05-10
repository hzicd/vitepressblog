<!-- 文件夹 -->
<template>
  <div :style="{ transform: `scale(${props.size})` }" :class="props.class">
    <div :class="['folder', { 'is-open': open }]" @click="handleClick">
      <div class="folder-body" :style="{ backgroundColor: folderBackColor }">
        <span class="folder-tab" :style="{ backgroundColor: folderBackColor }"></span>
        <div v-for="(item, i) in papers" :key="i" :class="['paper', `paper-${i}`]" :style="getPaperStyle(i)">
          <slot :name="`item-${i + 1}`" :item="item" :index="i" :isOpen="open">
            <img v-if="item" :src="item" class="paper-img" alt="" />
          </slot>
        </div>
        <div class="folder-flap folder-front" :style="{ backgroundColor: props.color }"></div>
        <div class="folder-flap folder-right" :style="{ backgroundColor: props.color }"></div>
        <div class="star-badge">
          <svg class="star" viewBox="0 0 24 24" width="24" height="24">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" :fill="starColor" />
          </svg>
          <span class="star-label">Star</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  color?: string;
  size?: number;
  items?: (string | null)[];
  class?: string;
}

const props = withDefaults(defineProps<Props>(), {
  color: '#27FF64',
  size: 1,
  items: () => [],
  class: ''
});

const darkenColor = (hex: string, percent: number): string => {
  let color = hex.startsWith('#') ? hex.slice(1) : hex;
  if (color.length === 3) {
    color = color
      .split('')
      .map(c => c + c)
      .join('');
  }
  const num = parseInt(color, 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.max(0, Math.min(255, Math.floor(r * (1 - percent))));
  g = Math.max(0, Math.min(255, Math.floor(g * (1 - percent))));
  b = Math.max(0, Math.min(255, Math.floor(b * (1 - percent))));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
};

const starColor = computed(() => darkenColor(props.color, 0.2));
const open = ref(false);
const maxItems = 3;

const papers = computed(() => {
  const result = props.items.slice(0, maxItems);
  while (result.length < maxItems) {
    result.push(null);
  }
  return result;
});

const folderBackColor = computed(() => darkenColor(props.color, 0.08));
const paper1 = computed(() => darkenColor('#ffffff', 0.1));
const paper2 = computed(() => darkenColor('#ffffff', 0.05));
const paper3 = computed(() => '#ffffff');

const getPaperStyle = (index: number) => {
  const backgroundColor = index === 0 ? paper1.value : index === 1 ? paper2.value : paper3.value;
  return { backgroundColor };
};

const handleClick = () => {
  open.value = !open.value;
};
</script>

<style scoped>
.star-badge {
  position: absolute;
  z-index: 40;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  pointer-events: none;
}

.star {
  display: block;
  transition: transform 0.3s ease;
  filter: drop-shadow(0 1px 2px #FFD700);
}

.folder:not(.is-open):hover .star {
  transform: scale(1.15) rotate(15deg);
}

.star-label {
  font-size: 11px;
  font-weight: 700;
  color: #FFD700;
  letter-spacing: 0.5px;
  text-shadow: 0 1px 2px rgba(0,0,0,0.3);
}

.folder {
  position: relative;
  transition: all 0.2s ease-in;
  cursor: pointer;
}

.folder.is-open {
  transform: translateY(-8px);
}

.folder:not(.is-open):hover {
  transform: translateY(-8px);
}

.folder-body {
  position: relative;
  width: 100px;
  height: 80px;
  border-radius: 0 10px 10px 10px;
}

.folder-tab {
  position: absolute;
  z-index: 0;
  bottom: 98%;
  left: 0;
  width: 30px;
  height: 10px;
  border-radius: 5px 5px 0 0;
}

.paper {
  position: absolute;
  z-index: 20;
  bottom: 10%;
  left: 50%;
  transition: all 0.3s ease-in-out;
  overflow: hidden;
  border-radius: 10px;
}

.paper-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Closed state */
.folder:not(.is-open) .paper {
  transform: translate(-50%, 10%);
}

.folder:not(.is-open):hover .paper {
  transform: translate(-50%, 0);
}

/* Paper sizes */
.paper-0 { width: 70%; height: 80%; }
.paper-1 { width: 80%; height: 70%; }
.paper-2 { width: 90%; height: 60%; }

/* Open state — paper sizes */
.folder.is-open .paper-1 { height: 80%; }
.folder.is-open .paper-2 { height: 80%; }

/* Open state — fanned transforms */
.folder.is-open .paper-0 {
  transform: translate(-120%, -70%) rotate(-15deg);
}
.folder.is-open .paper-0:hover {
  transform: translate(-120%, -70%) rotate(-15deg) scale(1.1);
}

.folder.is-open .paper-1 {
  transform: translate(10%, -70%) rotate(15deg);
}
.folder.is-open .paper-1:hover {
  transform: translate(10%, -70%) rotate(15deg) scale(1.1);
}

.folder.is-open .paper-2 {
  transform: translate(-50%, -100%) rotate(5deg);
}
.folder.is-open .paper-2:hover {
  transform: translate(-50%, -100%) rotate(5deg) scale(1.1);
}

/* Flaps */
.folder-flap {
  position: absolute;
  z-index: 30;
  width: 100%;
  height: 100%;
  transform-origin: bottom;
  transition: all 0.3s ease-in-out;
  border-radius: 5px 10px 10px 10px;
}

.folder.is-open .folder-front,
.folder:not(.is-open):hover .folder-front {
  transform: skew(15deg) scaleY(0.6);
}

.folder.is-open .folder-right,
.folder:not(.is-open):hover .folder-right {
  transform: skew(-15deg) scaleY(0.6);
}
</style>
