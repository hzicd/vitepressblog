<!-- 图片集 -->
<template>
  <div :class="['bounce-cards-wrapper', className]" :style="containerStyle">
    <div
      v-for="(src, idx) in images"
      :key="idx"
      ref="cardRefs"
      class="bounce-card"
      :style="{ transform: transformStyles[idx] ?? 'none' }"
      @mouseenter="() => pushSiblings(idx)"
      @mouseleave="resetSiblings"
    >
      <div v-if="!imageLoaded[idx]" class="shimmer-container"></div>
      <img
        class="bounce-card-img"
        :src="src"
        :alt="`card-${idx}`"
        :style="{ opacity: imageLoaded[idx] ? 1 : 0 }"
        @load="() => onImageLoad(idx)"
        @error="() => onImageError(idx)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch, nextTick, computed } from 'vue';
import { gsap } from 'gsap';

interface BounceCardsProps {
  className?: string;
  images?: string[];
  containerWidth?: number | string;
  containerHeight?: number | string;
  animationDelay?: number;
  animationStagger?: number;
  easeType?: string;
  transformStyles?: string[];
  enableHover?: boolean;
}

const props = withDefaults(defineProps<BounceCardsProps>(), {
  className: '',
  images: () => [],
  containerWidth: 400,
  containerHeight: 400,
  animationDelay: 0.5,
  animationStagger: 0.06,
  easeType: 'elastic.out(1, 0.8)',
  transformStyles: () => [
    'rotate(10deg) translate(-170px)',
    'rotate(5deg) translate(-85px)',
    'rotate(-3deg)',
    'rotate(-10deg) translate(85px)',
    'rotate(2deg) translate(170px)'
  ],
  enableHover: true
});

const containerStyle = computed(() => ({
  width: typeof props.containerWidth === 'number' ? `${props.containerWidth}px` : props.containerWidth,
  height: typeof props.containerHeight === 'number' ? `${props.containerHeight}px` : props.containerHeight
}));

const imageLoaded = ref(new Array(props.images.length).fill(false));
const cardRefs = ref<HTMLElement[]>([]);

const getNoRotationTransform = (transformStr: string): string => {
  const hasRotate = /rotate\([\s\S]*?\)/.test(transformStr);
  if (hasRotate) {
    return transformStr.replace(/rotate\([\s\S]*?\)/, 'rotate(0deg)');
  } else if (transformStr === 'none') {
    return 'rotate(0deg)';
  } else {
    return `${transformStr} rotate(0deg)`;
  }
};

const getPushedTransform = (baseTransform: string, offsetX: number): string => {
  const translateRegex = /translate\(([-0-9.]+)px\)/;
  const match = baseTransform.match(translateRegex);
  if (match) {
    const currentX = parseFloat(match[1]);
    const newX = currentX + offsetX;
    return baseTransform.replace(translateRegex, `translate(${newX}px)`);
  } else {
    return baseTransform === 'none' ? `translate(${offsetX}px)` : `${baseTransform} translate(${offsetX}px)`;
  }
};

const pushSiblings = (hoveredIdx: number) => {
  if (!props.enableHover) return;

  props.images.forEach((_, i) => {
    gsap.killTweensOf(cardRefs.value[i]);

    const baseTransform = props.transformStyles[i] || 'none';

    if (i === hoveredIdx) {
      const noRotationTransform = getNoRotationTransform(baseTransform);
      gsap.to(cardRefs.value[i], {
        transform: noRotationTransform,
        duration: 0.4,
        ease: 'back.out(1.4)',
        overwrite: 'auto'
      });
    } else {
      const offsetX = i < hoveredIdx ? -160 : 160;
      const pushedTransform = getPushedTransform(baseTransform, offsetX);
      const distance = Math.abs(hoveredIdx - i);
      const delay = distance * 0.05;

      gsap.to(cardRefs.value[i], {
        transform: pushedTransform,
        duration: 0.4,
        ease: 'back.out(1.4)',
        delay,
        overwrite: 'auto'
      });
    }
  });
};

const resetSiblings = () => {
  if (!props.enableHover) return;

  props.images.forEach((_, i) => {
    gsap.killTweensOf(cardRefs.value[i]);
    const baseTransform = props.transformStyles[i] || 'none';
    gsap.to(cardRefs.value[i], {
      transform: baseTransform,
      duration: 0.4,
      ease: 'back.out(1.4)',
      overwrite: 'auto'
    });
  });
};

const onImageLoad = (idx: number) => {
  imageLoaded.value[idx] = true;
};

const onImageError = (idx: number) => {
  imageLoaded.value[idx] = true;
};

const playEntranceAnimation = () => {
  gsap.killTweensOf(cardRefs.value);
  gsap.set(cardRefs.value, { opacity: 0, scale: 0 });

  gsap.fromTo(
    cardRefs.value,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      stagger: props.animationStagger,
      ease: props.easeType,
      delay: props.animationDelay
    }
  );
};

onMounted(playEntranceAnimation);
watch(
  () => props.images,
  async () => {
    await nextTick();
    gsap.set(cardRefs.value, { opacity: 0, scale: 0 });
    playEntranceAnimation();
  }
);

onUnmounted(() => {
  gsap.killTweensOf(cardRefs.value);
});
</script>

<style scoped>
.bounce-cards-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bounce-card {
  position: absolute;
  width: 200px;
  aspect-ratio: 1 / 1;
  border: 5px solid white;
  border-radius: 25px;
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  background: #0b0b0b;
  opacity: 0;
}

.bounce-card-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 2;
  transition: opacity 0.7s ease-out;
}

.shimmer-container {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: #0b0b0b;
  overflow: hidden;
  background: linear-gradient(110deg, transparent 40%, rgba(255, 255, 255, 0.1) 50%, transparent 60%);
  background-size: 600% 600%;
  background-position: -600% 0;
  animation: shimmer-sweep 6s infinite;
}

@keyframes shimmer-sweep {
  0% {
    background-position: -600% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
</style>
