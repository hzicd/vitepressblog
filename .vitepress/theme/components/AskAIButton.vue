<!-- Ask AI 导航栏按钮：一比一复刻 vitepress.dev 官网 VPNavBarAskAiButton
     官网位置：位于 .VPNavBarSearch 容器内、搜索按钮右侧 -->
<script setup>
import { askaiOpen } from '../askai-store'
</script>

<template>
  <button
    type="button"
    class="VPNavBarAskAiButton"
    aria-label="询问 AI"
    aria-keyshortcuts="Control+I Meta+I"
    @click="askaiOpen = true"
  >
    <span class="vpi-sparkles" aria-hidden="true"></span>
  </button>
</template>

<style>
/* 官网同款 sparkles 图标（官网 vp-icons.css 原样拷贝，1.6.3 主题未内置） */
.vpi-sparkles {
  --icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg fill='none' stroke='black' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8'%3E%3Cpath d='M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594zM20 2v4m2-2h-4'/%3E%3Ccircle cx='4' cy='20' r='2'/%3E%3C/g%3E%3C/svg%3E");
}

/* 官网同款按钮样式（style.DBaMudVZ.css 原样拷贝）
   基础样式 = 移动端图标按钮，>=48rem = 桌面端圆角方块 */
.VPNavBarAskAiButton {
  display: flex;
  align-items: center;
  height: var(--vp-nav-height);
  padding: 0.5rem 0.875rem;
  font-size: 1.25rem;
  color: var(--vp-c-text-1);
  background: transparent;
  border: none;
  cursor: pointer;
}

@media (min-width: 48rem) {
  .VPNavBarAskAiButton {
    height: auto;
    padding: 0.71875rem;
    font-size: 0.9375rem;
    color: var(--vp-c-text-2);
    background-color: transparent;
    border-radius: 0.5rem;
    transition: color 0.3s;
  }

  .VPNavBarAskAiButton:hover {
    color: var(--vp-c-brand-1);
  }

  /* 官网同款：搜索按钮与 Ask AI 按钮之间的 0.5rem 间距 */
  .VPNavBar .VPNavBarSearch {
    gap: 0.5rem;
  }
}
</style>
