---
layout: page
aside: false
sidebar: false
comment: false
footer: false
transparentNav: true
---

<SimpleBanner :customBgImages="[
                                '/img/img_bg/lyyhdd.webp',
                                '/img/img_bg/bg_kenan2.webp',
                                '/img/img_bg/bg_girl.webp',
                                '/img/img_bg/bg_kenan1.webp',
                                '/img/img_bg/bg_girl2.webp',
                                '/img/img_bg/bg_gou.webp',
                                '/img/img_bg/bg_start.webp',
                                '/img/img_bg/bg_lanping.webp',
                                '/img/img_bg/bg_term.webp',                             ]"
                                :showScrollIndicator="false"
                                :showBottomImage="false"
                                contentPosition="flex"
                                contentTop="50%"  >
  
  <div class="profile-section">
    <ProfileCard
      avatarUrl="/img/img_bg/xxg55.webp"
      signature="一副扑克脸的空心人"
      extraText="一直睡下去，直到世界毁灭"
    />
    <MbtiCard type="INTP" name="逻辑学家" />
  </div>

  <div class="right-section">
    <BounceCards
      :images="[
       '/img/img_life/life2.webp',
       '/img/img_life/life3.webp',
       '/img/img_life/me.webp',
       '/img/img_life/me1.webp',
       '/img/img_life/sleep1.webp',
      ]"
      :container-width="500"
      :container-height="250"
      :animation-delay="0.5"
      :animation-stagger="0.06"
      ease-type="elastic.out(1, 0.8)"
      :transform-styles="[
        'rotate(5deg) translate(-150px)',
        'rotate(0deg) translate(-70px)',
        'rotate(-5deg)',
        'rotate(5deg) translate(70px)',
        'rotate(-5deg) translate(150px)'
      ]"
      :enable-hover="true"
    />
      <Folder :items="['/img/img_lqbz/lihongchou.webp', '/img/img_lqbz/flyf.webp', '/img/img_lqbz/yuhua.webp']" :size="2" color="#fff8dc" />
  </div>

</SimpleBanner>


<style>
.profile-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0px;
  margin-top: 80px;
  animation: slideInLeft 1s ease-out forwards;
  opacity: 0;
}

.right-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 180px;
  margin-bottom: 20px;
  animation: slideInRight 1s ease-out forwards;
  opacity: 0;
  animation-delay: 0.3s;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-100px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(100px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.bottom-image {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.bottom-image img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}

@media (max-width: 640px) {
  .bottom-image {
    padding: 10px;
  }
}

@media (max-width: 640px) {
  .banner-container {
    height: auto !important;
    min-height: 100vh !important;
    overflow: visible !important;
  }

  .banner-content--flex {
    position: relative !important;
    flex-direction: column !important;
    justify-content: flex-start !important;
    align-items: center !important;
    top: auto !important;
    left: auto !important;
    transform: none !important;
    padding: 140px 16px 40px 16px;
    gap: 50px;
  }

  .profile-section {
    margin-top: 350px;
    width: 100%;
    animation: slideInTop 0.8s ease-out forwards;
  }

  .right-section {
    gap: 80px;
    margin-bottom: 40px;
    width: 100%;
    animation: slideInBottom 0.8s ease-out forwards;
    animation-delay: 0.3s;
  }

  .bounce-cards-wrapper {
    max-width: 340px !important;
    width: 340px !important;
    height: 200px !important;
  }

  .bounce-card {
    width: 150px !important;
    border-width: 3px !important;
    border-radius: 18px !important;
  }

  @keyframes slideInTop {
    from {
      opacity: 0;
      transform: translateY(-40px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideInBottom {
    from {
      opacity: 0;
      transform: translateY(40px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>