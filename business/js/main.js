import { caseData, categories } from './data.js';

// 注册 GSAP 插件
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// DOM Elements
const track = document.getElementById('gallery-track');
const filterList = document.getElementById('filter-list');
const overlay = document.getElementById('case-overlay');
const modal = document.getElementById('modal-wrapper');
const modalIframe = document.getElementById('modal-iframe');

// State
let currentCategory = 'all';
let scrollTween = null;
let dragInstance = null;

// --- Initialization ---

function init() {
  renderFilters();
  buildGallery('all');
  
  window.addEventListener('resize', () => {
    setTimeout(() => {
      buildGallery(currentCategory);
    }, 300);
  });
}

// --- Rendering ---

function renderFilters() {
  filterList.innerHTML = categories.map((cat, index) => `
    <li class="filter-item ${index === 0 ? 'active' : ''}" data-id="${cat.id}">
      ${cat.label}
    </li>
  `).join('');

  filterList.querySelectorAll('.filter-item').forEach(item => {
    item.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
      e.target.classList.add('active');
      const catId = e.target.dataset.id;
      if (currentCategory !== catId) {
        currentCategory = catId;
        transitionGallery(catId);
      }
    });
  });
}

function getFilteredData(catId) {
  if (catId === 'all') return caseData;
  return caseData.filter(item => item.category === catId);
}

// --- Gallery Logic & Infinite Loop ---

function buildGallery(catId, animateIn = false) {
  if (!animateIn) {
    if (scrollTween) scrollTween.kill();
    if (dragInstance && dragInstance[0]) dragInstance[0].kill();
  }
  
  track.innerHTML = '';
  const items = getFilteredData(catId);
  
  if (items.length === 0) {
    track.innerHTML = '<div style="padding: 40px; opacity: 0.5;">暂无该分类案例</div>';
    return;
  }

  // 计算需要的 Group 数量，确保铺满屏幕且足够 Wrap
  const screenWidth = window.innerWidth;
  const estGroupWidth = screenWidth * 0.3;
  // 关键：我们需要至少 3 倍屏幕宽度的内容来确保 wrap 是无缝的
  // (current view + prev buffer + next buffer)
  const groupsNeeded = Math.ceil((screenWidth * 3) / estGroupWidth);
  
  let renderList = [...items];
  // 1. 确保有足够的原始数据供分组（至少6个，避免分组后只有1-2组）
  while (renderList.length < 8) { 
    renderList = [...renderList, ...items];
  }

  // 2. 分组逻辑
  let groups = [];
  let i = 0;
  
  // 定义需要成对出现的类型
  const pairedTypes = ['stack', 'stack-uneven'];
  // 定义需要三个一组的类型
  const tripleTypes = ['stack-three'];
  
  while (i < renderList.length) {
    const current = renderList[i];
    const size = current.size || 'stack'; // 默认 stack
    
    // 单独占一组的类型
    if (size === 'wide' || size === 'tall' || size === 'large') {
      // 映射 large -> wide 以兼容旧数据，或者保留 tall
      // 这里我们直接用 size 作为 type
      groups.push({ type: size, items: [current] });
      i++;
    } 
    // 需要三个一组的类型
    else if (tripleTypes.includes(size)) {
      const next = renderList[i + 1];
      const third = renderList[i + 2];
      // 如果接下来两个都存在且类型匹配
      if (next && third && tripleTypes.includes(next.size || 'stack-three') && tripleTypes.includes(third.size || 'stack-three')) {
        groups.push({ type: size, items: [current, next, third] });
        i += 3;
      } else {
        // 如果不够三个，fallback 成 tall (单图占满)
        groups.push({ type: 'tall', items: [current] });
        i++;
      }
    }
    // 需要成对堆叠的类型
    else if (pairedTypes.includes(size)) {
      const next = renderList[i + 1];
      // 如果下一个存在且类型匹配（或者是兼容的 stack 类型）
      // 这里简化逻辑：只要下一个不是 huge/tall，就凑一对
      // 或者严格匹配：下一个也必须是 stack/stack-uneven
      if (next && pairedTypes.includes(next.size || 'stack')) {
        groups.push({ type: size, items: [current, next] });
        i += 2;
      } else {
        // 如果落单了，或者下一个是 tall/wide，那么当前这个只能被迫单独占一组
        // 或者我们可以 fallback 成 tall? 
        // 简单起见，fallback 成 tall (单图占满)
        groups.push({ type: 'tall', items: [current] });
        i++;
      }
    }
    // 默认 fallback
    else {
       groups.push({ type: 'tall', items: [current] });
       i++;
    }
  }
  
  // 3. 克隆 Groups 直到足够铺满 3 倍屏幕
  // 原始 groups 作为一组单位
  let finalGroups = [...groups];
  while (finalGroups.length < groupsNeeded) {
      finalGroups = [...finalGroups, ...groups];
  }

  // 4. 渲染
  finalGroups.forEach(group => {
    const groupEl = document.createElement('div');
    groupEl.className = `gallery-group group-${group.type}`;
    if (animateIn) {
      gsap.set(groupEl, { y: 100, opacity: 0 });
    }
    group.items.forEach((item, index) => {
        const card = createCardElement(item);
        // 如果item有heightRatio属性，设置自定义高度
        if (item.heightRatio !== undefined) {
          card.style.height = `${item.heightRatio}%`;
        }
        groupEl.appendChild(card);
    });
    track.appendChild(groupEl);
  });

  // 5. 初始化动画
  // 确保在下一帧，DOM渲染完成后再计算
  requestAnimationFrame(() => {
    initInfiniteScroll();
    if (animateIn) {
      gsap.to(track.children, {
        duration: 0.8,
        y: 0,
        opacity: 1,
        stagger: 0.05,
        ease: "power3.out",
        delay: 0.1
      });
    }
  });
}

function createCardElement(item) {
  const div = document.createElement('div');
  div.className = `case-item size-${item.size}`;
  div.dataset.id = item.id;
  
  div.innerHTML = `
    <div class="media-wrapper">
      <img src="${item.poster}" alt="${item.title}" loading="lazy">
      <video src="${item.video}" muted loop playsinline preload="none"></video>
    </div>
    <div class="card-info">
      <div class="info-main">
        <h3>${item.title}</h3>
        <span class="category-tag">${item.categoryLabel}</span>
      </div>
      <div class="info-meta">
        <p>${item.client}</p>
        <p>${item.year}</p>
      </div>
    </div>
  `;
  
  div.addEventListener('click', (e) => {
      if (dragInstance && dragInstance[0] && dragInstance[0].isDragging) return;
      e.stopPropagation();
      openOverlay(item);
  });
  
  const video = div.querySelector('video');
  div.addEventListener('mouseenter', () => {
    video.play().catch(() => {}); 
  });
  div.addEventListener('mouseleave', () => {
    video.pause();
    video.currentTime = 0;
  });
  
  return div;
}

function transitionGallery(catId) {
  if (scrollTween) scrollTween.kill();
  if (dragInstance && dragInstance[0]) dragInstance[0].kill();

  const oldItems = track.children;
  
  gsap.to(oldItems, {
    duration: 0.5,
    y: 100,
    opacity: 0,
    stagger: 0.03,
    ease: "power2.in",
    onComplete: () => {
       buildGallery(catId, true);
    }
  });
}

// --- The Core Animation: Robust Modifier Loop ---

function initInfiniteScroll() {
    const groups = gsap.utils.toArray('.gallery-group');
    // 必须与 CSS 中的 --card-gap (2vw) 一致，需要精确计算
    // 获取第一个 group 的 style 或者 computed style
    // 注意：flex gap 不会显示在 element style 上
    const gap = window.innerWidth * 0.02; 
    
    // 1. 计算每个元素的精确宽度和位置
    // 使用 offsetWidth (border-box)
    let totalWidth = 0;
    const items = groups.map(el => {
        const width = el.offsetWidth;
        const item = {
            el,
            width,
            x: totalWidth
        };
        totalWidth += width + gap;
        return item;
    });
    
    // 2. 设置初始绝对定位 (为了 Modifier 完全控制)
    // 我们需要把 flex 布局改为 absolute 布局来实现无缝 wrap，
    // 或者保持 flex 但利用 x 覆盖。为了最稳健的效果，通常建议 absolute。
    // 但为了响应式方便，我们继续尝试用 x 覆盖 flex 的位置。
    // 问题是 flex 的位置会自动排布。GSAP x 是 transform。
    // 如果我们 set x=0, 它们会在原来的 flex 位置上。
    // 为了实现“无限”，我们需要把移出左边的元素，变换到右边。
    // x = mod(progress * totalWidth + initialOffset, totalWidth) - initialOffset? 
    // 不，最简单的是：position: absolute。
    
    // 切换到 Absolute 模式以防止 flex 自动挤压和 wrap 冲突
    track.style.position = 'relative';
    track.style.height = '100%';
    
    items.forEach(item => {
        item.el.style.position = 'absolute';
        item.el.style.left = '0';
        item.el.style.top = '0'; // 或者 '50%' top transform
        item.el.style.height = '100%'; // group height
        // 设置初始位置
        gsap.set(item.el, { x: item.x });
    });
    
    // 3. 创建动画 (Modifier 核心)
    // 所有的元素向左移动。
    // 实际上是整个 totalWidth 在循环。
    // 每个元素的位置 x(t) = (initialX - t) % totalWidth
    // 如果结果 < -width，则 + totalWidth
    // 更好的公式： x = (initialX + progress) % totalWidth
    // 然后 wrap 到视口范围 [-width, screenWidth]
    // 但标准的 wrap 是 [min, max]。
    
    // 视口范围：-400 (buffer) 到 screenWidth + 400
    // 但 wrap 是用来将任意大的数映射到 [0, totalWidth] 区间。
    // 我们的逻辑是：计算出 wrap 后的位置，然后根据这个位置摆放。
    // 为了居中和可视，我们需要 wrap 后的位置如果 > totalWidth - visibleWidth，可能需要显示在左边？
    // 不，标准的 Infinite Marquee 是：
    // modX = gsap.utils.wrap(0, totalWidth, currentX);
    // 如果 modX + width < 0 ...
    
    const wrap = gsap.utils.wrap(0, totalWidth);
    const proxy = { x: 0 };
    let animationSpeed = -0.8; // 调慢速度，更优雅
    
    // 动画驱动
    const update = () => {
        // 自动滚动
        if (!dragInstance || !dragInstance.isDragging) {
            proxy.x += animationSpeed;
        }
        
        // 更新所有元素
        items.forEach(item => {
            // 核心算法：
            // 1. 基础位置：初始位置 + 滚动偏移
            let newX = item.x + proxy.x;
            // 2. Wrap 到 [0, totalWidth] 区间
            // 但我们需要的是可视区。
            // 使用 wrap 将其映射到 [-width, totalWidth - width] 这样的区间？
            // 简单做法：wrap 到 [0, totalWidth]
            let wrappedX = wrap(newX);
            
            // 3. 修正 wrap 边界导致的“跳变”
            // 当元素正好跨越边界时，例如总宽 5000。
            // 我们希望它在 -500 的时候显示，而不是突然跳到 4500。
            // 所以我们需要 centered wrap。
            // 但最通用的做法是：只要 newX 在可见范围外，就移动 totalWidth。
            // 这里的 wrap(newX) 永远返回正数 [0, totalWidth]。
            // 我们需要如果 wrappedX > totalWidth - item.width (比如在最右边)，且屏幕还需要它在最左边显示？
            // 不，我们只需要保证 totalWidth 足够大 (3倍屏幕)，
            // 那么 wrap(0, totalWidth) 后的值，减去 offset 就能正确显示。
            
            // 修正：如果 wrappedX 加上宽度还小于 0（不可见），或者 wrappedX 大于 screenWidth（不可见）。
            // 其实我们只需要 `x = wrappedX`。
            // 但是当 wrappedX 接近 totalWidth 时，它应该出现在屏幕左侧（如果 totalWidth < screenWidth）。
            // 但我们保证了 totalWidth > screenWidth * 3。
            // 所以，如果 wrappedX > totalWidth - item.width (在此时它应该是在最右边不可见区域)，
            // 我们需要让它看起来连贯吗？
            // 对于 totalWidth 足够大的情况，直接用 wrappedX 就可以。
            // 唯一的问题是 0 点的跳变。
            // 当 newX 从 -1 变到 -2 -> wrap 变成 4998。
            // 这时元素从左边消失，瞬间出现在右边 4998 的位置。这正是我们想要的（无限循环）。
            
            // 为了让初始位置稍微往右一点（不贴边），可以加一个 constant offset
            // 但这不影响逻辑。
            
            // 此外，为了防止刚开始左边空白，我们可以让 wrap 区间为 [-totalWidth/2, totalWidth/2]
            // 或者简单点，把所有的 item.x 加上 totalWidth/3
            
            gsap.set(item.el, { x: wrappedX - items[0].width }); // 稍微偏移修正，或者不做
        });
    };
    
    // 我们需要一个 GSAP tween 来驱动 proxy，这样方便集成 Draggable 的 inertia
    // 但为了简单起见，我们手动 tick，结合 Draggable 的 onDrag
    
    // 更高级的方案：使用 GSAP 的 modifiers 插件 (性能最好)
    // tl.to(..., { x: "+=...", modifiers: { x: x => wrap(parseFloat(x)) } })
    
    // 让我们回到最稳健的方案：Proxy 更新 + Ticker
    // 这样解决了 "动画播放完" 的问题，因为 ticker 永远在跑。
    
    gsap.ticker.add(update);
    
    // 保存引用以便清理
    scrollTween = { 
        kill: () => gsap.ticker.remove(update) 
    };
    
    // 拖拽逻辑
    const dragProxy = document.createElement("div"); // 虚拟元素用于计算 inertia
    dragInstance = Draggable.create(dragProxy, {
        trigger: ".showcase-container",
        type: "x",
        inertia: true,
        onPress: () => {
            // 停止自动滚动累加? 不，我们只是在 update 里判断 isDragging
            // 或者在这里记录 velocity
        },
        onDrag: function() {
            proxy.x += this.deltaX; // 手动累加 delta
        },
        onThrowUpdate: function() {
             proxy.x += this.deltaX; // 惯性更新
        }
    });
}


// --- Overlay Logic ---

function openOverlay(item) {
  document.getElementById('overlay-title').textContent = item.title;
  document.getElementById('overlay-tags').textContent = item.tags.join(' ');
  document.getElementById('overlay-desc').textContent = item.description;
  
  const visualsContainer = document.getElementById('overlay-visuals');
  visualsContainer.innerHTML = item.images.map(src => `<img src="${src}" class="visual-thumb">`).join('');
  
  const btnDetail = document.getElementById('btn-view-details');
  btnDetail.onclick = () => {
    window.open(item.link, '_blank');
  };
  
  overlay.classList.add('active');
}

document.getElementById('btn-close-overlay').addEventListener('click', () => {
  overlay.classList.remove('active');
});

// --- Modal Logic ---

function openModal(item) {
  modalIframe.src = item.link;
  document.getElementById('modal-title').textContent = item.title + " - 宣发详情";
  modal.classList.add('active');
}

document.getElementById('btn-close-modal').addEventListener('click', () => {
  modal.classList.remove('active');
  modalIframe.src = ''; 
});


// --- Additional Animations (Webflow-like effects) ---

/**
 * Hero 区域动画 - 叠加块动画
 */
function initHeroAnimation() {
  const leftBlock = document.querySelector('.left-overlay-block');
  const rightBlock = document.querySelector('.right-overlay-block');
  const heroTitle = document.querySelector('.large-title');
  
  if (leftBlock && rightBlock && heroTitle) {
    const tl = gsap.timeline();
    
    // 初始状态
    gsap.set([leftBlock, rightBlock], { scaleX: 1 });
    gsap.set(heroTitle, { opacity: 0, y: 30 });
    
    // 动画序列
    tl.to(leftBlock, {
      duration: 1.2,
      scaleX: 0,
      transformOrigin: 'right center',
      ease: 'power3.inOut'
    })
    .to(rightBlock, {
      duration: 1.2,
      scaleX: 0,
      transformOrigin: 'left center',
      ease: 'power3.inOut'
    }, '-=0.8')
    .to(heroTitle, {
      duration: 0.8,
      opacity: 1,
      y: 0,
      ease: 'power2.out'
    }, '-=0.6');
  }
}



/**
 * 手风琴动画
 */
function initAccordions() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  
  triggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      
      const accordionItem = trigger.closest('.accordion-item-wrapper');
      const content = accordionItem.querySelector('.accordion-content');
      const icon = trigger.querySelector('.expand-icon');
      const isOpen = content.classList.contains('open');
      
      // 关闭所有其他手风琴
      document.querySelectorAll('.accordion-content').forEach(c => {
        if (c !== content && c.classList.contains('open')) {
          c.classList.remove('open');
          gsap.to(c, {
            height: 0,
            duration: 0.4,
            ease: 'power2.inOut'
          });
          
          const otherIcon = c.closest('.accordion-item-wrapper').querySelector('.expand-icon');
          gsap.to(otherIcon, {
            rotation: 0,
            duration: 0.3,
            ease: 'power2.out'
          });
        }
      });
      
      // 切换当前手风琴
      if (isOpen) {
        content.classList.remove('open');
        gsap.to(content, {
          height: 0,
          duration: 0.4,
          ease: 'power2.inOut'
        });
        gsap.to(icon, {
          rotation: 0,
          duration: 0.3,
          ease: 'power2.out'
        });
      } else {
        content.classList.add('open');
        
        // 获取内容的自然高度
        const contentHeight = content.scrollHeight;
        
        gsap.fromTo(content, 
          { height: 0 },
          {
            height: contentHeight,
            duration: 0.5,
            ease: 'power2.out'
          }
        );
        
        gsap.to(icon, {
          rotation: 45,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    });
  });
  
  // 默认打开第一个
  const firstTrigger = triggers[0];
  if (firstTrigger) {
    const firstContent = firstTrigger.closest('.accordion-item-wrapper').querySelector('.accordion-content');
    const firstIcon = firstTrigger.querySelector('.expand-icon');
    
    if (firstContent) {
      firstContent.classList.add('open');
      gsap.set(firstContent, { height: 'auto' });
      gsap.set(firstIcon, { rotation: 45 });
    }
  }
}

/**
 * 滚动触发动画
 */
function initScrollAnimations() {
  // Topics Headers
  gsap.utils.toArray('.topic-header, .section-header').forEach(header => {
    gsap.from(header.children, {
      scrollTrigger: {
        trigger: header,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: 0.2,
      ease: 'power3.out'
    });
  });

  // Year Text Animation (Background)
  const yearText = document.querySelector('.year-text');
  if (yearText) {
    gsap.to(yearText, {
      scrollTrigger: {
        trigger: '.awards-wrapper',
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      },
      opacity: 1,
      scale: 1,
      duration: 1.5,
      ease: 'power3.out'
    });
  }

  // Parallax Awards - Chaotic Convergence
  const awardsGrid = document.querySelector('.awards-parallax-grid');
  if (awardsGrid) {
    const items = awardsGrid.querySelectorAll('.parallax-item');
    
    // 根据每个元素的最终位置，设置合理的进入方向
    // 元素1: 左上角 -> 从左上进入
    // 元素2: 右上角 -> 从右上进入
    // 元素3: 左下角 -> 从左下进入
    // 元素4: 右下角 -> 从右下进入
    const offsets = [
      { x: -600, y: -150 }, // 左上
      { x: 600, y: -150 },  // 右上
      { x: -600, y: 150 },  // 左下
      { x: 600, y: 150 }    // 右下
    ];

    gsap.from(items, {
      scrollTrigger: {
        trigger: awardsGrid,
        start: "top 75%", // 当元素顶部距离视口底部80%时开始
        toggleActions: "play none none reverse"
      },
      x: (i) => (offsets[i] ? offsets[i].x : 0),
      y: (i) => (offsets[i] ? offsets[i].y : 0),
      opacity: 0,
      scale: 1.2, // 减小scale变化，更自然
      duration: 1, // 稍微缩短时长
      stagger: 0.15, // 增加间隔，让元素依次出现更明显
      ease: "power3.out", // 使用更平滑的缓动
      clearProps: "all"
    });
  }
  
  // Quality Cards
  gsap.from('.quality-card', {
    scrollTrigger: {
       trigger: '.quality-grid',
       start: 'top 75%',
       toggleActions: 'play none none reverse'
    },
    y: 100,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power3.out'
  });
  
  // Sharing List
  gsap.from('.sharing-item', {
    scrollTrigger: {
       trigger: '.sharing-list',
       start: 'top 85%',
       toggleActions: 'play none none reverse'
    },
    x: -30,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power2.out'
  });

  // Team
  gsap.from('.team-card', {
     scrollTrigger: {
       trigger: '.team-grid',
       start: 'top 80%',
       toggleActions: 'play none none reverse'
     },
     y: 50,
     opacity: 0,
     duration: 0.8,
     stagger: 0.15,
     ease: 'back.out(1.2)'
  });
}

function initClientsMarquee() {
  const track = document.querySelector('.clients-grid');
  if (!track) return;
  
  // Clone for infinite loop
  const content = track.innerHTML;
  track.innerHTML = content + content + content + content; // Clone 4 times to be safe
  
  const totalWidth = track.scrollWidth / 4;
  
  gsap.fromTo(track, 
    { x: 0 },
    {
      x: -totalWidth, // Move one set length
      ease: "none",
      duration: 20,
      repeat: -1
    }
  );
}

/**
 * 移动端菜单
 */
function initMobileMenu() {
  const menuButton = document.querySelector('.header__menu-btn');
  const mobileNav = document.querySelector('.header__mobile-nav');
  
  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', () => {
      const isActive = mobileNav.classList.contains('active');
      
      if (isActive) {
        mobileNav.classList.remove('active');
      } else {
        mobileNav.classList.add('active');
      }
    });
    
    // 点击链接后关闭菜单
    const mobileLinks = mobileNav.querySelectorAll('.header__mobile-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('active');
      });
    });
  }
}

/**
 * 平滑滚动到指定区域
 */
function initSmoothScroll() {
  const navLinks = document.querySelectorAll('.header__nav-link[href^="#"], .header__mobile-link[href^="#"]');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      const targetId = link.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      
      if (targetElement) {
        const header = document.querySelector('.header');
        const headerHeight = header ? header.offsetHeight : 70;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        
        // 使用原生平滑滚动
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
        
        // 关闭移动端菜单
        const mobileNav = document.querySelector('.header__mobile-nav');
        if (mobileNav && mobileNav.classList.contains('active')) {
          mobileNav.classList.remove('active');
        }
      }
    });
  });
}

// Init
init();

// 初始化所有动画效果
window.addEventListener('DOMContentLoaded', () => {
  initHeroAnimation();
  // initNavbarScroll(); // Removed as undefined
  // initAccordions(); // Removed as section is gone
  initScrollAnimations();
  initClientsMarquee();
  initMobileMenu();
  initSmoothScroll();
});



