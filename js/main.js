/**
 * 与光同尘官网主脚本
 */

// 注册 GSAP 插件
gsap.registerPlugin(ScrollTrigger);

/**
 * 页面翻页效果 - 平滑智能吸附（四屏）
 */
function initPageSnap() {
  const sections = [
    { el: document.querySelector('.hero'), name: 'hero' },
    { el: document.querySelector('.character-showcase'), name: 'showcase' },
    { el: document.querySelector('.business-section'), name: 'business' },
    { el: document.querySelector('.bottom-cards'), name: 'bottom-cards' }
  ].filter(section => section.el); // Filter out missing sections
  
  if (sections.length === 0) return;
  
  // 使用 directional snap - 根据滚动方向智能吸附
  ScrollTrigger.create({
    snap: {
      snapTo: (progress, self) => {
        const scrollY = window.pageYOffset;
        const windowHeight = window.innerHeight;
        const maxScroll = document.documentElement.scrollHeight - windowHeight;
        
        // 实时计算每个区域的吸附点
        const snapData = sections.map(section => ({
          position: section.el.offsetTop,
          progress: section.el.offsetTop / maxScroll
        }));
        
        // 如果已经滚动超过底部卡片区域底部，不再吸附
        const bottomCardsBottom = sections[3].el.offsetTop + sections[3].el.offsetHeight;
        if (scrollY > bottomCardsBottom - windowHeight * 0.5) {
          return progress;
        }
        
        const direction = self.direction;
        const velocity = Math.abs(self.getVelocity());
        
        // 快速滚动时不吸附，保持流畅
        if (velocity > 1500) {
          return progress;
        }
        
        // 找到当前最近的吸附点
        let closestIndex = 0;
        let minDistance = Math.abs(progress - snapData[0].progress);
        
        snapData.forEach((snap, index) => {
          const distance = Math.abs(progress - snap.progress);
          if (distance < minDistance) {
            minDistance = distance;
            closestIndex = index;
          }
        });
        
        // 根据滚动方向和距离决定吸附目标
        const currentSnap = snapData[closestIndex];
        const threshold = 0.05; // 12% 的阈值，更灵敏
        
        if (direction > 0) {
          // 向下滚动
          if (progress > currentSnap.progress + threshold && closestIndex < snapData.length - 1) {
            return snapData[closestIndex + 1].progress;
          }
        } else if (direction < 0) {
          // 向上滚动
          if (progress < currentSnap.progress - threshold && closestIndex > 0) {
            return snapData[closestIndex - 1].progress;
          }
        }
        
        return currentSnap.progress;
      },
      duration: { min: 0.4, max: 0.8 },
      delay: 0,
      ease: 'sine.inOut',
      directional: true
    }
  });
}

// 页面加载完成后初始化翻页效果
window.addEventListener('load', () => {
  // 使用 requestAnimationFrame 确保 DOM 完全渲染后再初始化
  requestAnimationFrame(() => {
    initPageSnap();
    ScrollTrigger.refresh();
  });
});

/**
 * 角色展示轮播数据配置
 */
const showcaseData = [
  {
    id: 2,
    leftVideo: 'assets/videos/青青角色.mp4',
    mode: 'auto', // 'auto' 自动循环播放 | 'manual' 手动控制动画
    drawerVideo: 'assets/videos/showcasePV2/showcasePV2.m3u8',
    drawerVideoCover: 'assets/images/qingqingFM.jpg',
    drawerTopImage: 'assets/images/2-1-2.png',
    drawerTopImageStyle: null,// 可选的样式对象，用于控制顶部图片的样式
    drawerBottomImages: [
      {
        type: 'text',
        content: '与光同尘出品',
        style: {
          background: 'linear-gradient(278deg, rgba(237, 167, 5, 1) 0%, rgba(255, 240, 127, 1) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily:'PingFang SC',
          fontSize: 'clamp(1.2rem, 1.3vw, 1.3vw)',
          fontWeight: '400',
          opacity: '1',
          letterSpacing: '0.4rem'
        }
      },
      {
        type: 'text',
        content: '纯AI国漫原创动画',
        style: {
          background: 'linear-gradient(278deg, rgba(237, 167, 5, 1) 0%, rgba(255, 240, 127, 1) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily:'PingFang SC',
          fontSize: 'clamp(1.2rem, 1.3vw, 1.3vw)',
          fontWeight: '400',
          opacity: '1',
          letterSpacing: '1rem'
        }
      },
    ]
  },
  {
    id: 1,
    leftVideo: 'assets/videos/传武角色.mp4',
    mode: 'auto', // 'auto' 自动循环播放 | 'manual' 手动控制动画
    drawerVideo: 'assets/videos/showcasePV1.mp4',
    drawerVideoCover: 'assets/images/cwFM.jpg',
    drawerTopImage: 'assets/images/2-1.png',
    drawerTopImageStyle:{width: '46%'}, // 可选的样式对象，用于控制顶部图片的样式
    drawerBottomImages: [
      {
        type: 'text',
        content: '改编自阅文集团旗下腾讯动漫同名漫画《传武》',
        style: {
          color: '#ffffff',
          fontSize: 'clamp(1.2rem, 1vw, 1vw)',
          fontFamily:'PingFang SC',
          fontWeight: '300',
          opacity: '1'
        }
      },
      {
        type: 'image',
        content: 'assets/images/2-4.png'
      }
    ]
  },
  {
    id: 3,
    leftVideo: 'assets/videos/video_showcase2-3.mp4',
    mode: 'manual', // 'auto' 自动循环播放 | 'manual' 手动控制动画
    drawerVideo: 'assets/videos/showcasePV2/showcasePV2.m3u8',
    drawerVideoCover: 'assets/images/qingqingFM.jpg',
    drawerTopImage: 'assets/images/2-1-2.png',
    drawerTopImageStyle: null, // 可选的样式对象，用于控制顶部图片的样式
    drawerBottomImages: [
      {
        type: 'text',
        content: '与光同尘出品',
        style: {
          background: 'linear-gradient(278deg, rgba(237, 167, 5, 1) 0%, rgba(255, 240, 127, 1) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily:'PingFang SC',
          fontSize: 'clamp(1rem, 1.3vw, 1.3vw)',
          fontWeight: '400',
          opacity: '1',
          letterSpacing: '0.4rem'
        }
      },
      {
        type: 'text',
        content: '纯AI国漫原创动画',
        style: {
          background: 'linear-gradient(278deg, rgba(237, 167, 5, 1) 0%, rgba(255, 240, 127, 1) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily:'PingFang SC',
          fontSize: 'clamp(1rem, 1.3vw, 1.3vw)',
          fontWeight: '400',
          opacity: '1',
          letterSpacing: '1rem'
        }
      },
    ]
  },

];

/**
 * 页面加载完成后初始化
 */
document.addEventListener('DOMContentLoaded', () => {
  // 初始化多语言支持
  if (typeof initLanguageSelector === 'function') {
    initLanguageSelector();
    updatePageContent();
    updateLanguageSelector();
  }
  
  initHeader();
  initHero();
  initCharacterShowcase();
  initBusinessSection();
  initBottomCards();
  initScrollToTop();
});

/**
 * 导航栏移动端菜单
 */
function initHeader() {
  const header = document.querySelector('.header');
  const menuBtn = document.querySelector('.header__menu-btn');
  const mobileNav = document.querySelector('.header__mobile-nav');
  const mobileLinks = document.querySelectorAll('.header__mobile-link');
  
  // 移动端菜单切换
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      menuBtn.classList.toggle('header__menu-btn--active');
      mobileNav.classList.toggle('header__mobile-nav--active');
      document.body.style.overflow = mobileNav.classList.contains('header__mobile-nav--active') ? 'hidden' : '';
    });
    
    // 点击菜单项关闭菜单
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuBtn.classList.remove('header__menu-btn--active');
        mobileNav.classList.remove('header__mobile-nav--active');
        document.body.style.overflow = '';
      });
    });
    
    // 点击菜单外部关闭菜单
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target) && mobileNav.classList.contains('header__mobile-nav--active')) {
        menuBtn.classList.remove('header__menu-btn--active');
        mobileNav.classList.remove('header__mobile-nav--active');
        document.body.style.overflow = '';
      }
    });
  }
}

/**
 * 回到顶部按钮
 */
function initScrollToTop() {
  const scrollToTopBtn = document.querySelector('[data-scroll-to-top]');
  
  if (!scrollToTopBtn) return;
  
  // 监听滚动，显示/隐藏按钮
  let ticking = false;
  function updateScrollButton() {
    const scrollY = window.scrollY || window.pageYOffset;
    
    if (scrollY > 300) {
      scrollToTopBtn.classList.add('scroll-to-top--visible');
    } else {
      scrollToTopBtn.classList.remove('scroll-to-top--visible');
    }
    
    ticking = false;
  }
  
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollButton);
      ticking = true;
    }
  });
  
  // 点击回到顶部
  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * Hero 视频轮播区域
 */
function initHero() {
  const videoPlayer = document.querySelector('[data-video-player]');
  const dots = document.querySelectorAll('[data-video-dot]');
  
  // 视频列表 - 目前使用相同的视频地址
  const videoUrls = [
    'assets/videos/video_WebTitle/video_WebTitle.m3u8',
    'https://lingee-video.tos-cn-beijing.volces.com/video_WebTitle_batch.mp4',
    'https://lingee-video.tos-cn-beijing.volces.com/video_WebTitle_batch.mp4'
  ];
  
  let currentVideoIndex = 0;
  let isTransitioning = false;
  let hlsInstance = null; // 存储 HLS 实例
  
  /**
   * 更新圆点状态
   * @param {number} index - 当前视频索引
   */
  function updateDots(index) {
    dots.forEach((dot, i) => {
      if (i === index) {
        dot.classList.add('hero__dot--active');
      } else {
        dot.classList.remove('hero__dot--active');
      }
    });
  }
  
  /**
   * 加载视频（支持 HLS 和普通 MP4）
   * @param {string} videoUrl - 视频地址
   */
  function loadVideo(videoUrl) {
    // 清理之前的 HLS 实例
    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }
    
    // 检查是否为 M3U8 格式
    if (videoUrl && videoUrl.endsWith('.m3u8')) {
      // 检查浏览器是否原生支持 HLS
      if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari 等浏览器原生支持
        videoPlayer.src = videoUrl;
      } else if (typeof Hls !== 'undefined' && Hls.isSupported()) {
        // 使用 HLS.js 库
        hlsInstance = new Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(videoUrl);
        hlsInstance.attachMedia(videoPlayer);
        
        // 错误处理
        hlsInstance.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                console.error('HLS 网络错误，尝试恢复...');
                hlsInstance.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                console.error('HLS 媒体错误，尝试恢复...');
                hlsInstance.recoverMediaError();
                break;
              default:
                console.error('HLS 致命错误，无法恢复');
                hlsInstance.destroy();
                break;
            }
          }
        });
      } else {
        console.error('浏览器不支持 HLS 播放');
      }
    } else {
      // 普通 MP4 视频
      videoPlayer.src = videoUrl;
    }
  }
  
  /**
   * 切换到指定视频
   * @param {number} index - 目标视频索引
   */
  function goToVideo(index) {
    if (isTransitioning || index === currentVideoIndex) return;
    
    isTransitioning = true;
    
    // 立即更新圆点状态，提供快速交互反馈
    updateDots(index);
    currentVideoIndex = index;
    const nextVideoUrl = videoUrls[currentVideoIndex];
    
    // 淡出当前视频
    gsap.to(videoPlayer, {
      opacity: 0,
      duration: 3,
      ease: 'power2.out',
      onComplete: () => {
        // 加载新视频源
        loadVideo(nextVideoUrl);
        videoPlayer.load();
        videoPlayer.play();
        
        // 等待0.5秒后淡入新视频
        gsap.to(videoPlayer, {
          opacity: 1,
          duration: 1,
          delay: 0.5,
          ease: 'power2.in',
          onComplete: () => {
            isTransitioning = false;
          }
        });
      }
    });
  }
  
  /**
   * 播放下一个视频
   */
  function playNextVideo() {
    const nextIndex = (currentVideoIndex + 1) % videoUrls.length;
    // goToVideo(nextIndex);
  }
  
  // 监听视频播放结束事件
  if (videoPlayer) {
    // 初始化第一个视频（支持 HLS）
    const initialVideoUrl = videoUrls[0];
    loadVideo(initialVideoUrl);
    
    videoPlayer.addEventListener('ended', playNextVideo);
    
    // 确保视频自动播放
    videoPlayer.play().catch(err => {
      console.log('视频自动播放失败:', err);
    });
  }
  
  // 圆点点击事件
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goToVideo(index);
    });
  });
}

/**
 * 将样式对象转换为内联样式字符串
 * @param {Object} styleObj - 样式对象
 * @returns {string} 内联样式字符串
 */
function objectToStyleString(styleObj) {
  if (!styleObj || typeof styleObj !== 'object') {
    return '';
  }
  return Object.entries(styleObj)
    .map(([key, value]) => {
      // 将驼峰命名转换为短横线命名 (fontSize -> font-size)
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `${cssKey}: ${value}`;
    })
    .join('; ');
}

/**
 * 创建轮播项的 HTML
 * @param {Object} data - 轮播数据
 * @returns {string} HTML 字符串
 */
function createSliderItemHTML(data) {
  return `
    <div class="character-showcase__slider-item">
      <div class="character-showcase__container">
        <!-- 左侧视频 -->
        <div class="character-showcase__video-left">
          <video 
            src="${data.leftVideo}"
            class="character-showcase__video character-showcase__video-left-element"
            data-video-mode="${data.mode || 'manual'}"
            preload="" 
            poster=""
            muted=""
            playsinline
            ${data.mode === 'auto' ? 'loop autoplay' : ''}
          >
            您的浏览器不支持视频播放
          </video>
        </div>

        <!-- 右侧折叠抽屉 -->
        <div class="character-showcase__drawer" data-drawer>
          <!-- 折叠按钮 -->
          <button class="character-showcase__drawer-toggle" data-drawer-toggle aria-label="展开/收起">
            <img src="assets/images/0-Arrow.png" alt="折叠箭头" class="character-showcase__drawer-arrow">
          </button>
          
          <!-- 抽屉内容 -->
          <div class="character-showcase__drawer-content" data-drawer-content>
            <!-- 顶部图片 -->
            <div class="character-showcase__drawer-top-image">
              <img 
                src="${data.drawerTopImage}" 
                alt="漫剧信息"
                ${data.drawerTopImageStyle ? `style="${objectToStyleString(data.drawerTopImageStyle)}"` : ''}
              >
            </div>
            
            <!-- 中间视频 -->
            <div class="character-showcase__drawer-video">
              <video 
                src="${data.drawerVideo}"
                class="character-showcase__video"
                ${data.drawerVideoCover ? `poster="${data.drawerVideoCover}"` : ''}
                loop
                playsinline
              >
                您的浏览器不支持视频播放
              </video>
              <button class="character-showcase__play-btn" aria-label="播放/暂停">
                <svg class="play-icon" width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="30" cy="30" r="28" stroke="white" stroke-width="2" fill="rgba(0, 0, 0, 0.5)"/>
                  <path d="M24 20L24 40L40 30L24 20Z" fill="white"/>
                </svg>
                <svg class="pause-icon" width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style="display: none;">
                  <circle cx="30" cy="30" r="28" stroke="white" stroke-width="2" fill="rgba(0, 0, 0, 0.5)"/>
                  <rect x="22" y="20" width="6" height="20" fill="white"/>
                  <rect x="32" y="20" width="6" height="20" fill="white"/>
                </svg>
              </button>
            </div>
            
            <!-- 底部图片 -->
            <div class="character-showcase__drawer-bottom-images">
              ${data.drawerBottomImages.map(item => {
                if (item.type === 'text') {
                  const styleString = objectToStyleString(item.style);
                  return `
                    <div class="character-showcase__drawer-bottom-text" style="${styleString}">
                      ${item.content}
                    </div>
                  `;
                } else {
                  const imgSrc = typeof item === 'string' ? item : item.content;
                  return `
                    <div class="character-showcase__drawer-bottom-image">
                      <img src="${imgSrc}" alt="漫剧详情">
                    </div>
                  `;
                }
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * 渲染轮播内容
 */
function renderShowcaseSlider() {
  const sliderTrack = document.querySelector('[data-slider-track]');
  const dotsContainer = document.querySelector('[data-showcase-dots]');
  
  if (!sliderTrack || !dotsContainer) return;
  
  // 生成轮播项
  const sliderHTML = showcaseData.map(item => createSliderItemHTML(item)).join('');
  sliderTrack.innerHTML = sliderHTML;
  
  // 生成圆点
  const dotsHTML = showcaseData.map((item, index) => {
    const activeClass = index === 0 ? 'character-showcase__dot--active' : '';
    return `<button class="character-showcase__dot ${activeClass}" data-showcase-dot="${index}"></button>`;
  }).join('');
  dotsContainer.innerHTML = dotsHTML;
}

/**
 * 角色展示区域动画和轮播
 */
function initCharacterShowcase() {
  // 先渲染内容
  renderShowcaseSlider();
  
  const sliderWrapper = document.querySelector('[data-showcase-slider]');
  if (!sliderWrapper) return;
  
  const sliderTrack = sliderWrapper.querySelector('.character-showcase__slider-track');
  const sliderItems = sliderWrapper.querySelectorAll('.character-showcase__slider-item');
  const dots = sliderWrapper.querySelectorAll('[data-showcase-dot]');
  
  let currentIndex = 0;
  const totalSlides = sliderItems.length;
  let isTransitioning = false;
  
  // 确保初始状态第一个圆点高亮
  if (dots.length > 0) {
    dots[0].classList.add('character-showcase__dot--active');
  }
  
  /**
   * 切换到指定幻灯片
   * @param {number} index - 目标索引
   */
  function goToSlide(index) {
    if (isTransitioning) return;
    
    isTransitioning = true;
    currentIndex = index;
    
    // 使用 GSAP 动画切换
    gsap.to(sliderTrack, {
      x: `-${currentIndex * 100}%`,
      duration: 0.8,
      ease: 'power3.inOut',
      onComplete: () => {
        isTransitioning = false;
      }
    });
    
    // 更新圆点状态
    dots.forEach((dot, i) => {
      if (i === currentIndex) {
        dot.classList.add('character-showcase__dot--active');
      } else {
        dot.classList.remove('character-showcase__dot--active');
      }
    });
  }
  
  /**
   * 下一张
   */
  function nextSlide() {
    const nextIndex = (currentIndex + 1) % totalSlides;
    goToSlide(nextIndex);
  }
  
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goToSlide(index);
    });
  });
  
  // 自动轮播
  let autoPlayInterval = setInterval(nextSlide, 50000);
  
  // 鼠标悬停时暂停自动轮播
  sliderWrapper.addEventListener('mouseenter', () => {
    clearInterval(autoPlayInterval);
  });
  
  sliderWrapper.addEventListener('mouseleave', () => {
    autoPlayInterval = setInterval(nextSlide, 50000);
  });
  
  // 键盘导航
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      prevSlide();
    } else if (e.key === 'ArrowRight') {
       nextSlide();
    }
  });
  
  // 入场动画
  const videoLeftContainers = document.querySelectorAll('.character-showcase__video-left');
  
  // 左侧视频容器入场动画（只对第一个进行入场动画）
  if (videoLeftContainers.length > 0) {
    gsap.from(videoLeftContainers[0], {
      x: -100,
      opacity: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.character-showcase',
        start: 'top 70%'
      }
    });
  }
  
  // 初始化抽屉折叠功能
  initDrawerToggle();
  
  // 视频播放控制
  initVideoControls();
  
  // 左侧视频鼠标交互控制
  initLeftVideoMouseControl();
}

/**
 * 初始化抽屉折叠功能
 */
function initDrawerToggle() {
  const drawers = document.querySelectorAll('[data-drawer]');
  
  drawers.forEach(drawer => {
    const toggle = drawer.querySelector('[data-drawer-toggle]');
    const content = drawer.querySelector('[data-drawer-content]');
    
    if (!toggle || !content) return;
    
    // 获取左侧视频容器
    const sliderItem = drawer.closest('.character-showcase__slider-item');
    const leftVideo = sliderItem ? sliderItem.querySelector('.character-showcase__video-left') : null;
    
    // 默认展开状态
    let isOpen = true;
    drawer.classList.add('character-showcase__drawer--open');
    
    /**
     * 切换抽屉状态
     */
    function toggleDrawer() {
      isOpen = !isOpen;
      
      if (isOpen) {
        // 展开抽屉 - 向左展开，恢复到原始位置
        drawer.classList.add('character-showcase__drawer--open');
        gsap.to(drawer, {
          x: 0,
          duration: 0.5,
          ease: 'power3.out'
        });
        gsap.to(content, {
          opacity: 1,
          duration: 0.3,
          delay: 0.2,
          ease: 'power2.out'
        });
        gsap.to(toggle.querySelector('img'), {
          rotation: 0,
          duration: 0.3,
          ease: 'power2.out'
        });
        
        // 左侧视频恢复到左侧
        if (leftVideo) {
          gsap.to(leftVideo, {
            x: 0,
            duration: 3,
            delay: 0.4,
            ease: 'power3.out'
          });
        }
      } else {
        // 收起抽屉 - 向右收进去，只留下按钮
        drawer.classList.remove('character-showcase__drawer--open');
        gsap.to(content, {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out'
        });
        gsap.to(drawer, {
          x: '90%',
          duration: 0.5,
          delay: 0.1,
          ease: 'power3.in'
        });
        gsap.to(toggle.querySelector('img'), {
          rotation: 180,
          duration: 0.3,
          ease: 'power2.out'
        });
        
        // 左侧视频移动到中间
        if (leftVideo) {
          gsap.to(leftVideo, {
            x: '20%',
            duration: 3,
            delay: 0.4,
            ease: 'power3.out'
          });
        }
      }
    }
    
    // 点击按钮切换
    toggle.addEventListener('click', toggleDrawer);
  });
}

/**
 * 初始化 HLS 视频播放
 * @param {HTMLVideoElement} video - 视频元素
 * @param {string} videoSrc - 视频源地址
 */
function initHLSVideo(video, videoSrc) {
  // 检查是否为 M3U8 格式
  if (videoSrc && videoSrc.endsWith('.m3u8')) {
    // 检查浏览器是否原生支持 HLS
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari 等浏览器原生支持
      video.src = videoSrc;
    } else if (typeof Hls !== 'undefined' && Hls.isSupported()) {
      // 使用 HLS.js 库
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(videoSrc);
      hls.attachMedia(video);
      
      // 错误处理
      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.error('HLS 网络错误，尝试恢复...');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.error('HLS 媒体错误，尝试恢复...');
              hls.recoverMediaError();
              break;
            default:
              console.error('HLS 致命错误，无法恢复');
              hls.destroy();
              break;
          }
        }
      });
    } else {
      console.error('浏览器不支持 HLS 播放');
    }
  } else {
    // 普通 MP4 视频
    video.src = videoSrc;
  }
}

/**
 * 初始化视频播放控制
 */
function initVideoControls() {
  const videoContainers = document.querySelectorAll('.character-showcase__drawer-video');
  
  videoContainers.forEach(container => {
    const video = container.querySelector('.character-showcase__video');
    const playBtn = container.querySelector('.character-showcase__play-btn');
    const playIcon = playBtn.querySelector('.play-icon');
    const pauseIcon = playBtn.querySelector('.pause-icon');
    
    if (!video || !playBtn) return;
    
    // 初始化 HLS 视频（如果是 M3U8 格式）
    const videoSrc = video.getAttribute('src');
    if (videoSrc) {
      // 如果是 M3U8 格式，先清除 src 属性，由 HLS.js 接管
      if (videoSrc.endsWith('.m3u8')) {
        video.removeAttribute('src');
      }
      initHLSVideo(video, videoSrc);
    }
    
    /**
     * 更新按钮图标
     */
    function updateButtonIcon() {
      if (video.paused) {
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
      } else {
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'block';
      }
    }
    
    /**
     * 切换播放状态
     */
    function togglePlay() {
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
      updateButtonIcon();
    }
    
    // 点击按钮切换播放
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlay();
    });
    
    // 点击视频切换播放
    video.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlay();
    });
    
    // 视频播放状态改变时更新按钮
    video.addEventListener('play', () => {
      updateButtonIcon();
      // 播放时，按钮透明度慢慢变为0
      gsap.to(playBtn, {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out'
      });
    });
    
    video.addEventListener('pause', () => {
      updateButtonIcon();
      // 暂停时，按钮透明度恢复，然后清除内联样式让 CSS hover 生效
      gsap.to(playBtn, {
        opacity: 0.5,
        duration: 0.3,
        ease: 'power2.out',
        onComplete: () => {
          // 动画完成后清除内联样式，让 CSS hover 能够正常工作
          gsap.set(playBtn, { clearProps: 'opacity' });
        }
      });
    });
    
    // 初始化按钮状态
    updateButtonIcon();
  });
}

/**
 * 初始化左侧视频鼠标交互控制
 */
function initLeftVideoMouseControl() {
  const leftVideos = document.querySelectorAll('.character-showcase__video-left-element');
  
  leftVideos.forEach(video => {
    // 获取视频模式
    const mode = video.getAttribute('data-video-mode') || 'manual';
    
    // 如果是自动播放模式，设置自动播放和循环
    if (mode === 'auto') {
      video.loop = true;
      video.play().catch(err => {
        console.log('视频自动播放失败:', err);
      });
      return; // 自动模式不需要鼠标控制
    }
    
    // 手动控制模式：添加鼠标交互控制
    let SENSITIVITY = 0.001; // 鼠标移动灵敏度系数，可配置
    let lastClientX = null; // 记录上一次鼠标位置
    
    // 优化：使用 requestAnimationFrame 变量
    let isTicking = false;
    let latestClientX = 0;

    if(video.src.includes('video_WebTitle1.mp4')){
      SENSITIVITY = 0.002;
    }
    if(video.src.includes('video_showcase2')){
      SENSITIVITY = 0.003; // 提高灵敏度，让长视频响应更快
    }

    function updateVideoProgress() {
      const duration = video.duration;
      // 确保视频已加载元数据
      if (video.readyState >= 2 && duration) {
        // 首次触发时或鼠标跳跃过大时重置基准
        if (lastClientX === null || Math.abs(latestClientX - lastClientX) > 500) {
          lastClientX = latestClientX;
          isTicking = false;
          return;
        }

        // 计算鼠标移动差值
        const deltaX = latestClientX - lastClientX;
        
        // 只有当有显著移动时才更新
        if (deltaX !== 0) {
          const deltaTime = deltaX * SENSITIVITY;
          let newTime = video.currentTime + deltaTime;
          
          // 边界检查
          newTime = Math.max(0, Math.min(duration, newTime));

          if (Math.abs(newTime - video.currentTime) > 0.001) {
             // 优先使用 fastSeek (如果浏览器支持)，因为它在某些浏览器中对快速拖动更流畅
             if (video.fastSeek) {
               video.fastSeek(newTime);
             } else {
               video.currentTime = newTime;
             }
          }
          
          // 更新上一次处理的位置
          lastClientX = latestClientX;
        }
      }
      isTicking = false;
    }

    /**
     * 鼠标移动事件处理
     * @param {MouseEvent} e - 鼠标事件对象
     */
    function handleMouseMove(e) {
      latestClientX = e.clientX;
      
      if (!isTicking) {
        requestAnimationFrame(updateVideoProgress);
        isTicking = true;
      }
    }
    
    // 找到容器元素
    const container = video.closest('.character-showcase__container');
    
    // 添加鼠标移动事件监听器到容器上
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
    } else {
      // 如果找不到容器，则回退到视频元素
      video.addEventListener('mousemove', handleMouseMove);
    }
  });
}

/**
 * 商业内容区域动画
 */
function initBusinessSection() {
  const title = document.querySelector('[data-animate-title]');
  const description = document.querySelector('[data-animate-description]');
  const map = document.querySelector('.business-section__map-iframe');
  const markers = document.querySelectorAll('[data-marker]');
  
  // 创建时间线管理动画序列
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.business-section',
      start: 'top 90%',
      end: 'top 20%',
      toggleActions: 'play reverse play reverse',
      // scrub: true 可以让动画跟随滚动进度，更流畅
      // 如果不需要跟随滚动，可以注释掉这行
      scrub: 1
    }
  });
  
  // 标题入场动画 - 从下方淡入并略微放大
  if (title) {
    tl.from(title, {
      opacity: 0,
      y: 60,
      scale: 0.95,
      duration: 1,
      ease: 'power3.out'
    });
  }
  
  // 描述入场动画 - 从下方淡入
  if (description) {
    tl.from(description, {
      opacity: 0,
      y: 40,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.6'); // 与标题动画重叠 0.6 秒，创造流畅的连续效果
  }
  
  // 地图动画
  if (map) {
    gsap.from(map, {
      opacity: 0,
      scale: 0.95,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: map,
        start: 'top 80%',
        end: 'top 30%',
        toggleActions: 'play reverse play reverse',
        scrub: 1
      }
    });
  }
  
  // 标记点动画
  markers.forEach((marker, index) => {
    gsap.from(marker, {
      opacity: 0,
      scale: 0,
      duration: 0.6,
      delay: 0.8 + index * 0.2,
      ease: 'back.out(1.7)',
      scrollTrigger: {
        trigger: map,
        start: 'top 80%',
        end: 'top 30%',
        toggleActions: 'play reverse play reverse',
        scrub: 1
      }
    });
  });
}

/**
 * 底部卡片动画
 */
function initBottomCards() {
  const cards = document.querySelectorAll('.bottom-cards__card');
  
  cards.forEach((card, index) => {
    gsap.from(card, {
      opacity: 0,
      y: 60,
      duration: 0.8,
      delay: index * 0.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.bottom-cards',
        start: 'top 80%'
      }
    });
  });
  
  // 产学研轨道动画
  initOrbitAnimation();
}

/**
 * 产学研轨道动画控制
 */
function initOrbitAnimation() {
  const triggers = document.querySelectorAll('[data-orbit-trigger]');
  const orbitItems = {
    yan: document.querySelector('[data-orbit-item="yan"]'),
    xue: document.querySelector('[data-orbit-item="xue"]'),
    chan: document.querySelector('[data-orbit-item="chan"]'),
    hai: document.querySelector('[data-orbit-item="hai"]')
  };
  
  if (!orbitItems.yan || !orbitItems.xue || !orbitItems.chan || !orbitItems.hai) return;
  
  // 定义四个位置的坐标和大小
  // 环形顺序（顺时针）：Center -> Left -> Back -> Right -> Center
  const positions = {
    center: { x: 220, y: 210, scale: 1.5, zIndex: 4, angle: 90 },    // 中心 (Bottom)
    right: { x: 360, y: 118, scale: 0.7, zIndex: 2, angle: 330 },      // 右侧
    back: { x: 220, y: 90, scale: 0.6, zIndex: 1, angle: 270 },      // 顶部 (Back)
    left: { x: 40, y: 150, scale: 1.0, zIndex: 3, angle: 180 }       // 左侧
  };
  
  // 初始状态
  let currentState = {
    yan: 'center',
    xue: 'right',
    hai: 'back',
    chan: 'left'
  };

  // 环形位置顺序 (顺时针: Center -> Left -> Back -> Right)
  const posOrder = ['center', 'left', 'back', 'right']; 
  
  // 动画控制变量
  let isAnimating = false;
  let pendingTarget = null;
  let currentTimelines = [];
  
  // 椭圆轨道路径函数
  function getEllipsePath(fromPos, toPos) {
    const centerX = 220;
    const centerY = 150;
    const rx = 180;
    const ry = 60;
    
    // 计算角度
    const fromAngle = fromPos.angle * (Math.PI / 180);
    const toAngle = toPos.angle * (Math.PI / 180);
    
    // 计算起点和终点相对于标准椭圆的缩放比例 (用于平滑过渡非标准点)
    // 标准椭圆上的点: x = cx + rx*cos(a), y = cy + ry*sin(a)
    // 实际半径比例 = 实际距离 / 标准距离
    const getRadiusRatio = (pos, angle) => {
      const dx = pos.x - centerX;
      const dy = pos.y - centerY;
      const actualDist = Math.sqrt(dx * dx + dy * dy);
      
      const stdX = rx * Math.cos(angle);
      const stdY = ry * Math.sin(angle);
      const stdDist = Math.sqrt(stdX * stdX + stdY * stdY);
      
      return stdDist > 0 ? actualDist / stdDist : 1;
    };

    const fromRatio = getRadiusRatio(fromPos, fromAngle);
    const toRatio = getRadiusRatio(toPos, toAngle);
    
    // 计算最短路径的角度差
    let angleDiff = toAngle - fromAngle;
    
    // 规范化到 -PI ~ PI
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    
    // 生成路径点
    const points = [];
    const steps = 25;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = fromAngle + angleDiff * t;
      
      // 插值当前的半径比例
      const currentRatio = fromRatio + (toRatio - fromRatio) * t;
      
      // 计算标准椭圆位置并应用比例修正
      const x = centerX + rx * Math.cos(angle) * currentRatio;
      const y = centerY + ry * Math.sin(angle) * currentRatio; 
      
      const scale = fromPos.scale + (toPos.scale - fromPos.scale) * t;
      points.push({ x, y, scale });
    }
    
    return points;
  }
  
  // 更新位置的函数
  function updatePositions(targetItem) {
    if (currentState[targetItem] === 'center') {
      pendingTarget = null;
      return;
    }
    
    if (isAnimating) {
      pendingTarget = targetItem;
      return;
    }
    
    isAnimating = true;
    pendingTarget = null;
    
    currentTimelines.forEach(tl => tl.kill());
    currentTimelines = [];
    
    const newState = {};
    
    // 计算目标需要移动多少步到达 center
    const currentPosName = currentState[targetItem];
    const currentPosIndex = posOrder.indexOf(currentPosName);
    
    // 计算每个元素的对映新位置
    for (const item of Object.keys(currentState)) {
      const oldPosName = currentState[item];
      const oldPosIndex = posOrder.indexOf(oldPosName);
      
      // 计算新索引 (环形移位)
      const newPosIndex = (oldPosIndex - currentPosIndex + 4) % 4;
      const newPosName = posOrder[newPosIndex];
      
      newState[item] = newPosName;
    }
    
    // 执行动画
    let completedCount = 0;
    const totalAnimations = Object.keys(newState).length;
    
    Object.keys(newState).forEach(item => {
      const fromPos = positions[currentState[item]];
      const toPos = positions[newState[item]];
      const element = orbitItems[item];
      
      const pathPoints = getEllipsePath(fromPos, toPos);
      
      const tl = gsap.timeline({
        onComplete: () => {
          completedCount++;
          if (completedCount === totalAnimations) {
            isAnimating = false;
            if (pendingTarget !== null) {
              const nextTarget = pendingTarget;
              pendingTarget = null;
              updatePositions(nextTarget);
            }
          }
        }
      });
      
      currentTimelines.push(tl);
      
      pathPoints.forEach((point, index) => {
        tl.to(element, {
          attr: { transform: `translate(${point.x}, ${point.y}) scale(${point.scale})` },
          duration: 0.6 / pathPoints.length, 
          ease: 'none'
        }, index * (0.6 / pathPoints.length));
      });
      
      // 更新 z-index
      if (newState[item] === 'center') {
        tl.call(() => {
          element.parentElement.appendChild(element);
        });
      }
    });
    
    currentState = newState;
  }
  
  triggers.forEach(trigger => {
    const targetItem = trigger.getAttribute('data-orbit-trigger');
    trigger.addEventListener('mouseenter', () => {
      if (targetItem) updatePositions(targetItem);
    });
  });
}


/**
 * 平滑滚动到锚点
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    // 使用原生平滑滚动，避免依赖未引入的 ScrollToPlugin
    const headerOffset = 0;
    const targetY = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    window.scrollTo({
      top: targetY,
      behavior: 'smooth'
    });
  });
});


