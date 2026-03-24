---
layout: page
title: 文案
footer: false

transparentNav: true
---

<SimpleBanner :customBgImages="['/img/img_bg/bg_yourena.webp',
                                '/img/img_bg/lyystart.webp',
                                '/img/img_bg/xyyheji.webp',
                                '/img/img_bg/duolaam.webp',
                                '/img/img_bg/hmbbjihe.webp',
                                '/img/img_bg/bg_bkq.webp',
                                '/img/img_bg/lbxx1.webp',
                                '/img/img_bg/classroom.webp', 
                                '/img/img_bg/laopo.webp',
                                '/img/img_bg/lyystop.webp',
                                '/img/img_bg/men.webp',
                                '/img/img_bg/suixing.webp',                             ]"
                                :showScrollIndicator="false"  />

<TextSwitch 
  :texts="[
    '春风若有怜花意，可否许我再少年',
    '红尘万丈任蹉跎，寥落繁华不由己',
    '年少时不可得之物，终将困其一生',
    '其实人和树是一样的，越是向往高处的光明，他的根越要扎向黑暗的地底',
    '生命是一团欲望，欲望不能满足便痛苦，满足便无聊',
    '三五之夜，明月半墙，桂影斑驳，风影移动，珊珊可爱'
  ]"
  :interval="5000"
  :stagger="40"
  :duration="0.7"
  fixed
  top="75%"
  left="50%"
  style="transform: translateX(-50%);"
/>

<Sakura />