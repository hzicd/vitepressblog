<template>
  <div class="mbti-container">
    <!-- 左侧文字信息 -->
    <div class="mbti-info">
      <p class="mbti-label">性格</p>
      <h2 class="mbti-name">{{ name }}</h2>
      <h3 class="mbti-type">{{ type }}</h3>
      <a
        :href="displayLink"
        target="_blank"
        rel="noopener noreferrer"
        class="mbti-link"
      >
        在 16personalities 了解更多关于 {{ name }}
      </a>
    </div>

    <!-- 右侧人物图标 -->
    <div class="mbti-card">
      <img
        :src="iconUrl"
        :alt="type"
        class="mbti-icon"
        loading="lazy"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const mbtiData = {
  INTP: { name: '逻辑学家', desc: '富有创造力的思考者，热衷于探索新颖的思路与智慧的挑战' },
  INTJ: { name: '建筑师', desc: '富有想象力和战略性思维的规划者，一切皆在计划之中' },
  ENTP: { name: '辩论家', desc: '聪明好奇的思想家，不会放过任何智力挑战' },
  ENTJ: { name: '指挥官', desc: '大胆、富有想象力且意志强大的领导者，总能找到或创造解决方法' },
  INFP: { name: '调停者', desc: '诗意、善良的利他主义者，总是热情地为正当理由提供帮助' },
  INFJ: { name: '提倡者', desc: '安静而神秘，同时鼓舞人心且不知疲倦的理想主义者' },
  ENFP: { name: '竞选者', desc: '热情、有创造力、社交自由的人，总能找到微笑的理由' },
  ENFJ: { name: '主人公', desc: '富有魅力且鼓舞人心的领导者，能够迷住他们的听众' },
  ISTJ: { name: '物流师', desc: '实际且注重事实的个人，可靠性不容怀疑' },
  ISFJ: { name: '守卫者', desc: '非常专注且热情的保护者，时刻准备着守护所爱之人' },
  ESTJ: { name: '总经理', desc: '出色的管理者，在管理事务或人员方面无与伦比' },
  ESFJ: { name: '执政官', desc: '极有同情心、爱交际、受欢迎的人，总是热心帮助别人' },
  ISTP: { name: '鉴赏家', desc: '大胆而实际的实验家，擅长使用各种工具' },
  ISFP: { name: '探险家', desc: '灵活有魅力的艺术家，时刻准备着探索和体验新事物' },
  ESTP: { name: '企业家', desc: '聪明、精力充沛且善于观察的人，真正享受生活在边缘' },
  ESFP: { name: '表演者', desc: '自发的、精力充沛的娱乐者，生活在他们周围永远不会无聊' }
}

const props = defineProps({
  type: {
    type: String,
    required: true
  },
  name: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  link: {
    type: String,
    default: ''
  },
  iconUrl: {
    type: String,
    default: ''
  }
})

const currentMbti = computed(() => mbtiData[props.type.toUpperCase()])
const displayName = computed(() => props.name || currentMbti.value.name)
const displayLink = computed(() => {
  if (props.link) return props.link
  return `https://www.16personalities.com/ch/${props.type.toLowerCase()}-%E4%BA%BA%E6%A0%BC`
})
const iconUrl = computed(() => {
  if (props.iconUrl) return props.iconUrl
  return `/svg/${props.type.toLowerCase()}.svg`
})
</script>

<style scoped>
.mbti-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 32px 0;
  padding: 24px 32px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.mbti-container:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.mbti-info {
  flex: 1;
}

.mbti-label {
  margin: 0 0 8px 0;
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.mbti-name {
  margin: 0 0 8px 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.mbti-type {
  margin: 0 0 16px 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #8b5cf6;
  line-height: 1.2;
}

.mbti-link {
  color: #6b7280;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.2s ease;
}

.mbti-link:hover {
  color: #8b5cf6;
  text-decoration: underline;
}

.mbti-card {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.mbti-card:hover {
  animation: float 0.6s ease-in-out infinite alternate;
}

.mbti-icon {
  width: 140px;
  height: 140px;
  transition: transform 0.3s ease;
}

.mbti-card:hover .mbti-icon {
  transform: scale(1.05) rotate(2deg);
}

@keyframes float {
  from {
    transform: translateY(0px);
  }
  to {
    transform: translateY(-8px);
  }
}

.dark .mbti-container {
  background: var(--vp-c-bg-soft);
  border-color: var(--vp-c-divider);
}

.dark .mbti-name {
  color: var(--vp-c-text-1);
}

.dark .mbti-label,
.dark .mbti-link {
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .mbti-container {
    flex-direction: column;
    text-align: center;
    padding: 24px;
    gap: 0;
  }

  /* 让信息块的子元素直接参与卡片 flex 排序，把链接移到图标下方 */
  .mbti-info {
    display: contents;
  }

  .mbti-label { order: 1; }
  .mbti-name  { order: 2; }
  .mbti-type  { order: 3; }
  .mbti-card  { order: 4; margin-bottom: 16px; }
  .mbti-link  { order: 5; }
  
  .mbti-icon {
    width: 100px;
    height: 100px;
  }
  
  .mbti-name {
    font-size: 1.5rem;
  }
  
  .mbti-type {
    font-size: 1.1rem;
  }
}
</style>