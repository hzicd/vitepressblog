---
layout: page
aside: false
sidebar: false
comment: false
footer: false
transparentNav: true
---




<SimpleBanner :customBgImages="['/img/img_bg/lyyhdd.webp',
                                '/img/img_bg/bg_kenan2.webp',
                                '/img/img_bg/bg_girl.webp',
                                '/img/img_bg/bg_kenan1.webp',
                                '/img/img_bg/bg_girl2.webp',
                                '/img/img_bg/bg_gou.webp', 
                                '/img/img_bg/bg_start.webp', 
                                '/img/img_bg/bg_lanping.webp',
                                '/img/img_bg/bg_term.webp']" scrollText="Hi，I'm huazi" fontSize="30px" :showArrow="false" />

<div class="avatar-container">
  <img src="/img/img_bg/xxg5.webp" alt="Avatar" class="avatar" />
</div>

<style scoped>
.avatar-container {
  position: fixed;
  bottom: 180px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  animation: avatarFadeIn 1s ease-out forwards;
  animation-delay: 1s;
  opacity: 0;
}

@keyframes avatarFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  animation: avatarPulse 3s ease-in-out infinite;
}

@keyframes avatarPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@media (max-width: 768px) {
  .avatar-container {
    bottom: 120px;
  }

  .avatar {
    width: 60px;
    height: 60px;
  }
}
</style>






