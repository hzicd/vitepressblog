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
                                '/img/img_bg/bg_term.webp',
                                '/img/img_bg/bg_mao2.webp',
                                '/img/img_bg/bg_hmbb.webp', 
                                '/img/img_bg/bg_xen.webp',
                                '/img/img_bg/bg_tianqi.webp'
                                                             ]"
                                :showScrollIndicator="false"
                                 >
  
  <div class="profile-section">
    <ProfileCard
      avatarUrl="/img/img_bg/xxg55.webp"
      signature="挂着一副扑克脸的空心人"
      extraText="永远改不掉丢三落四"
    />
  </div>

  <div class="bottom-row">
    <div class="mbti-anim">
      <MbtiCard type="INTP" name="逻辑学家" />
    </div>
    <div class="bounce-anim">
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
    </div>
  </div>

</SimpleBanner>


<style>
.banner-content--center {
  flex-direction: column !important;
}

.profile-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0px;
  margin-top: 80px;
  animation: slideInTop 1s ease-out forwards;
  opacity: 0;
}

.bottom-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 60px;
  width: 100%;
  max-width: 960px;
}

.mbti-anim {
  animation: slideInLeft 1s ease-out forwards;
  opacity: 0;
  animation-delay: 0.3s;
}

.bounce-anim {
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

@keyframes slideInTop {
  from {
    opacity: 0;
    transform: translateY(-60px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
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

  .banner-content--center {
    position: relative !important;
    flex-direction: column !important;
    justify-content: flex-start !important;
    align-items: center !important;
    top: auto !important;
    left: auto !important;
    transform: none !important;
    padding: 350px 16px 40px 16px !important;
    gap: 50px;
  }

  .profile-section {
    margin-top: 0;
    width: 100%;
    animation-duration: 0.8s;
  }

  .bottom-row {
    flex-direction: column;
    gap: 50px;
    width: 100%;
    margin-top: 0;
  }

  .mbti-anim {
    animation: slideInBottom 0.8s ease-out forwards;
    animation-delay: 0.3s;
  }

  .bounce-anim {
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

<PostListWithImage :posts="posts" title="一些碎碎念" />

<script setup>
const posts = [
  {
    url: "/Life_log/life_list/zt1",
    title: "国男和国女",
    image: "/img/img_life/gngn.webp",
    date: "2026-05-11",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2026-2-3",
    title: "备份的重要性",
    image: "/img/img_life/wenjianjia.webp",
    date: "2026-02-03",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2026-1-31",
    title: "寂思",
    image: "/img/img_life/mind.webp",
    date: "2026-01-31",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2026-1-29",
    title: "活着",
    image: "/img/img_life/hospital.webp",
    date: "2026-01-29",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-12-2",
    title: "谈玩腾讯手游",
    date: "2025-12-02",
    image: "/img/img_lqbz/wwqy1.webp",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-11-14",
    title: "时间会奖励那些爱记录的人",
    image: "/img/img_lqbz/jiluba.webp",
    date: "2025-11-14",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-10-12",
    title: "糟糕的一天",
    image: "/img/img_life/zg1.webp",
    date: "2025-10-12",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-8-22",
    title: "刷抖音有感人生的不同",
    image: "/img/img_life/mind.webp",
    date: "2025-08-22",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-8-7",
    title: "糟糕烦心事",
    image: "/img/img_life/jianying.webp",
    date: "2025-08-07",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-8-1",
    title: "暑假工离职",
    image: "/img/img_life/niuma1.webp",
    date: "2025-08-01",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-7-20",
    title: "计划赶不上变化",
    image: "/img/img_life/mind.webp",
    date: "2025-07-20",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-7-19",
    title: "初当牛马有感",
    image: "/img/img_life/niuma.webp",
    date: "2025-07-19",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-7-15",
    title: "梦",
    date: "2025-07-15",
    image: "/img/img_life/cunmeng.webp",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-7-13",
    title: "看up主数字游牧人的后感",
    image: "/img/img_life/mind.webp",
    date: "2025-07-13",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-6-15",
    title: "云端代码托管的捣鼓",
    image: "/img/img_lqbz/cicd3.webp",
    date: "2025-06-15",
    frontmatter: { titleTag: "🔒" }
  },
  {
    url: "/Life_log/life_list/2025-6-11",
    title: "心累",
    image: "/img/img_lqbz/sk.webp",
    date: "2025-06-11",
    frontmatter: { titleTag: "🔒" }
  }
]
</script>
