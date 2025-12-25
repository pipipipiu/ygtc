import { heroData, originalData, classicsData, merchData, partnersData } from './data.js';

document.addEventListener('DOMContentLoaded', () => {
  // --- Hero Section Variables ---
  const videoEl = document.getElementById('hero-video');
  const infoContainer = document.getElementById('animation-info');
  const listContainer = document.getElementById('animation-list');
  let currentId = null;
  let hls = null;
  let currentIndex = 0;
  const ITEMS_PER_PAGE = 3;
  let isAnimating = false;
  let viewportEl = null;

  // --- Original Section Variables ---
  const originalTrack = document.getElementById('original-track');
  const originalCarousel = document.getElementById('original-carousel');
  
  // Initialize
  init();

  function init() {
    // 1. Setup Hero Section
    setupListStructure();
    renderList(false);
    if (heroData.length > 0) {
      loadItem(heroData[0].id);
    }

    // 2. Setup Original Section (3D Carousel)
    initOriginalSection();

    // 3. Setup Classics Section (Dual Marquee)
    initClassicsSection();

    // 4. Setup Merch Section (Horizontal Scroll/Drag)
    initMerchSection();

    // 5. Setup Partners Section (Auto Marquee)
    initPartnersSection();
  }

  // ==========================================
  // Hero Section Logic
  // ==========================================
  function setupListStructure() {
    if (!listContainer) return;
    listContainer.innerHTML = '';
    
    viewportEl = document.createElement('div');
    viewportEl.className = 'animation-list__viewport';
    listContainer.appendChild(viewportEl);
    
    const nextBtn = document.createElement('button');
    nextBtn.className = 'animation-list__next';
    nextBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    `;
    nextBtn.addEventListener('click', handleNextClick);
    listContainer.appendChild(nextBtn);
  }

  function handleNextClick() {
    if (isAnimating) return;
    currentIndex = (currentIndex + ITEMS_PER_PAGE) % heroData.length;
    renderList(true);
  }

  function renderList(animate = false) {
    if (!listContainer) return;
    const totalItems = heroData.length;
    const newGroup = document.createElement('div');
    newGroup.className = 'animation-list__group';
    
    for (let i = 0; i < ITEMS_PER_PAGE; i++) {
      const dataIndex = (currentIndex + i) % totalItems;
      const item = heroData[dataIndex];
      
      const wrapper = document.createElement('div');
      wrapper.className = 'animation-item-wrapper';
      
      const el = document.createElement('div');
      el.className = 'animation-item';
      el.dataset.id = item.id;
      
      if (currentId === item.id) {
        el.classList.add('active');
        wrapper.classList.add('active');
      }

      el.innerHTML = `<img src="${item.poster}" alt="${item.title}" class="animation-item__img">`;
      el.addEventListener('click', () => {
        if (currentId !== item.id) {
          loadItem(item.id);
        }
      });
      
      const title = document.createElement('div');
      title.className = 'animation-item__title';
      title.textContent = item.title;
      
      wrapper.appendChild(el);
      wrapper.appendChild(title);
      newGroup.appendChild(wrapper);
    }
    
    if (animate && window.gsap) {
      isAnimating = true;
      const oldGroup = viewportEl.querySelector('.animation-list__group');
      gsap.set(newGroup, { x: 100, opacity: 0 });
      viewportEl.appendChild(newGroup);
      
      const tl = gsap.timeline({
        onComplete: () => {
          if (oldGroup) oldGroup.remove();
          isAnimating = false;
        }
      });
      
      if (oldGroup) {
        tl.to(oldGroup, { x: -100, opacity: 0, duration: 0.5, ease: "power2.inOut" }, 0);
      }
      tl.to(newGroup, { x: 0, opacity: 1, duration: 0.5, ease: "power2.inOut" }, 0.1);
      
    } else {
      viewportEl.innerHTML = '';
      viewportEl.appendChild(newGroup);
    }
  }

  function loadItem(id) {
    const item = heroData.find(d => d.id === id);
    if (!item) return;

    currentId = id;

    const items = listContainer ? listContainer.querySelectorAll('.animation-item') : [];
    items.forEach(el => {
      const wrapper = el.parentElement;
      if (parseInt(el.dataset.id) === id) {
        el.classList.add('active');
        if (wrapper) wrapper.classList.add('active');
      } else {
        el.classList.remove('active');
        if (wrapper) wrapper.classList.remove('active');
      }
    });

    if (infoContainer) {
      if (window.gsap) {
        gsap.to(infoContainer, {
          opacity: 0,
          y: 20,
          duration: 0.3,
          onComplete: () => {
            updateInfo(item);
            gsap.to(infoContainer, { opacity: 1, y: 0, duration: 0.5 });
          }
        });
      } else {
        updateInfo(item);
      }
    }

    playVideo(item.video);
  }

  function updateInfo(item) {
    const tagsHtml = item.tags ? item.tags.map(tag => `<span class="tag" style="margin-right:8px;">${tag}</span>`).join('') : '';
    
    infoContainer.innerHTML = `
      <div class="animation-info__logo-text">${item.title}</div>
      <div class="animation-info__title">EPISODE ${item.episode || '01'} | ${item.year}</div>
      <div class="animation-info__meta">${tagsHtml}</div>
      <div class="animation-info__desc">${item.description}</div>
      <button class="animation-info__btn">
        <span>了解更多</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </button>
    `;
  }

  // ==========================================
  // Original Section Logic (3D Carousel)
  // ==========================================
  function initOriginalSection() {
    if (!originalTrack) return;
    originalTrack.innerHTML = ''; 

    let items = [...originalData];
    while (items.length < 10) {
      items = [...items, ...originalData];
    }
    
    const count = items.length;
    const isMobile = window.innerWidth < 768;
    const cardWidthVW = isMobile ? 50 : 28;
    const gapVW = 2;
    const totalCardWidthVW = cardWidthVW + gapVW;
    const circumferenceVW = count * totalCardWidthVW;
    const radiusVW = circumferenceVW / (2 * Math.PI);
    const radius = (radiusVW / 100) * window.innerWidth;
    const angleStep = 360 / count;

    items.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'original-card';
      card.innerHTML = `
        <img src="${item.poster}" class="original-card__img" alt="${item.title}">
      `;
      const theta = index * angleStep;
      card.style.transform = `rotateY(${theta}deg) translateZ(${radius}px)`;
      originalTrack.appendChild(card);
    });

    originalTrack.style.transform = `translateZ(-${radius}px)`;

    let isDown = false;
    let startX = 0;
    let currentRotation = 0;
    let targetRotation = 0;
    let velocity = 0;
    let lastX = 0;
    let autoSpinSpeed = 0.05;

    const circumference = 2 * Math.PI * radius;
    const sensitivity = 360 / circumference; 

    originalCarousel.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX;
      lastX = e.pageX;
      velocity = 0;
      originalCarousel.style.cursor = 'grabbing';
    });

    window.addEventListener('mouseup', (e) => {
      if (!isDown) return;
      isDown = false;
      originalCarousel.style.cursor = 'grab';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX;
      const dx =  lastX - x;
      lastX = x;
      velocity = -dx * sensitivity;
      targetRotation += velocity;
    });

    originalCarousel.addEventListener('touchstart', (e) => {
      isDown = true;
      startX = e.touches[0].pageX;
      lastX = e.touches[0].pageX;
      velocity = 0;
    });

    window.addEventListener('touchend', (e) => {
      isDown = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDown) return;
      const x = e.touches[0].pageX;
      const dx = x - lastX;
      lastX = x;
      velocity = -dx * sensitivity;
      targetRotation += velocity;
    });

    function update() {
      if (!isDown) {
        velocity *= 0.95; 
        if (Math.abs(velocity) < 0.01) {
           velocity = 0;
           targetRotation += autoSpinSpeed; 
        } else {
           targetRotation += velocity;
        }
      } 
      currentRotation = lerp(currentRotation, targetRotation, 0.1);
      originalTrack.style.transform = `translateZ(-${radius}px) rotateY(${currentRotation}deg)`;
      requestAnimationFrame(update);
    }
    update();
  }

  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  function playVideo(src) {
    if (!videoEl) return;
    if (Hls.isSupported() && src.endsWith('.m3u8')) {
      if (hls) hls.destroy();
      hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(videoEl);
      hls.on(Hls.Events.MANIFEST_PARSED, function() {
        videoEl.play().catch(e => console.log('Autoplay blocked', e));
      });
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl') && src.endsWith('.m3u8')) {
      videoEl.src = src;
      videoEl.addEventListener('loadedmetadata', function() {
        videoEl.play().catch(e => console.log('Autoplay blocked', e));
      });
    } else {
      videoEl.src = src;
      videoEl.load();
      videoEl.play().catch(e => console.log('Autoplay blocked', e));
    }
  }

  // ==========================================
  // Merch Section Logic (Horizontal Infinite Drag)
  // ==========================================
  function initMerchSection() {
    const row = document.getElementById('merch-row');
    if (!row) return;

    // Create content with duplication for loop
    const items = [...merchData, ...merchData, ...merchData, ...merchData];
    row.innerHTML = items.map(item => `
       <div class="merch-item">
          <div class="merch-item__img-wrapper">
            <img src="${item.img}" class="merch-item__img" alt="${item.title}">
          </div>
          <div class="merch-item__info">
            <div class="merch-item__title">${item.title}</div>
            <div class="merch-item__price">${item.price}</div>
          </div>
       </div>
    `).join('');

    // Reuse drag logic
    enableHorizontalDrag(row, -1);
  }

  // ==========================================
  // Partners Section Logic (Auto Marquee)
  // ==========================================
  function initPartnersSection() {
    const track = document.getElementById('clients-grid');
    if (!track) return;

    // Create content with duplication for loop
    // Ensure we have enough items
    let items = [...partnersData];
    while(items.length < 20) {
        items = [...items, ...partnersData];
    }
    
    // Initial Render
    track.innerHTML = items.map(item => `
        <div class="client-logo">
            <img src="${item.logo}" alt="${item.name}">
        </div>
    `).join('');

    // Now clone the entire rendered content to ensure seamless loop
    const content = track.innerHTML;
    // Clone enough times. 
    track.innerHTML = content + content + content;

    // We need to wait for images/layout or just assume widths.
    // For GSAP infinite loop:
    // We animate 'x' from 0 to -width_of_one_set
    
    // Use a small delay to ensure layout is calculated
    setTimeout(() => {
        const totalScrollWidth = track.scrollWidth;
        const oneSetWidth = totalScrollWidth / 3; // We triplicated it

        if (window.gsap) {
            gsap.fromTo(track, 
              { x: -oneSetWidth },
              {
                x: 0,
                ease: "none",
                duration: 60, // Slow speed (increased from 25)
                repeat: -1
              }
            );
        }
    }, 500);
  }

  // ==========================================
  // Classics Section Logic (Dual Marquee)
  // ==========================================
  function initClassicsSection() {
    const row1 = document.getElementById('classics-row-1');
    const row2 = document.getElementById('classics-row-2');
    const container = document.getElementById('classics-container');

    if (!row1 || !row2 || !container) return;

    // Add row titles
    const wrapper1 = document.createElement('div');
    wrapper1.className = 'classics-row-wrapper';
    const title1 = document.createElement('div');
    title1.className = 'classics-row-title';
    title1.textContent = '短片导演推广计划';
    wrapper1.appendChild(title1);
    wrapper1.appendChild(row1);

    const wrapper2 = document.createElement('div');
    wrapper2.className = 'classics-row-wrapper';
    const title2 = document.createElement('div');
    title2.className = 'classics-row-title';
    title2.textContent = '金马电影学院';
    wrapper2.appendChild(title2);
    wrapper2.appendChild(row2);

    container.innerHTML = '';
    container.appendChild(wrapper1);
    container.appendChild(wrapper2);

    // Prepare content
    const items = [...classicsData, ...classicsData, ...classicsData, ...classicsData];
    
    function createItems(row) {
      row.innerHTML = '';
      items.forEach(item => {
        const el = document.createElement('div');
        el.className = 'classics-item';
        el.innerHTML = `
          <img src="${item.poster}" class="classics-item__img" alt="${item.title}">
          <div class="classics-item__overlay">
            <div class="classics-item__title">${item.title}</div>
            <div class="classics-item__desc">${item.year} | ${item.episode || 'Movie'}</div>
          </div>
        `;
        row.appendChild(el);
      });
    }

    createItems(row1);
    createItems(row2);

    // Use shared drag logic
    enableHorizontalDrag(row1, -1);
    enableHorizontalDrag(row2, 1);
  }

  // ==========================================
  // Shared Horizontal Drag Logic
  // ==========================================
  function enableHorizontalDrag(rowElement, direction = 1) {
    if (!rowElement) return;

    const state = {
      x: 0,
      dragVelocity: 0,
      isDragging: false,
      lastX: 0,
      singleSetWidth: 0,
      direction: direction
    };

    state.updateWidth = () => {
      if (rowElement.children.length > 0) {
        const totalWidth = rowElement.scrollWidth;
        // Assumption: Data is quadrupled (4x)
        state.singleSetWidth = totalWidth / 4;
        
        // Initial offset to middle set to allow scroll both ways
        if (state.direction === 1 && state.x === 0) {
           state.x = -state.singleSetWidth; 
        } else if (state.direction === -1 && state.x === 0) {
           // For RTL feel, maybe start at 0 or -width
           // Let's standardise
           state.x = -state.singleSetWidth;
        }
      }
    };

    setTimeout(state.updateWidth, 100);
    window.addEventListener('resize', state.updateWidth);

    // Mouse Events
    rowElement.addEventListener('mousedown', (e) => {
      state.isDragging = true;
      state.lastX = e.pageX;
      state.dragVelocity = 0;
      rowElement.style.cursor = 'grabbing';
      // Stop any GSAP tweens if mixed (not used here yet)
    });

    window.addEventListener('mouseup', () => {
      state.isDragging = false;
      rowElement.style.cursor = 'grab';
    });

    window.addEventListener('mousemove', (e) => {
      if (!state.isDragging) return;
      e.preventDefault();
      const dx = e.pageX - state.lastX;
      state.lastX = e.pageX;
      state.dragVelocity = dx;
      state.x += dx;
    });

    // Touch Events
    rowElement.addEventListener('touchstart', (e) => {
      state.isDragging = true;
      state.lastX = e.touches[0].pageX;
      state.dragVelocity = 0;
    });

    window.addEventListener('touchend', () => {
      state.isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (!state.isDragging) return;
      const dx = e.touches[0].pageX - state.lastX;
      state.lastX = e.touches[0].pageX;
      state.dragVelocity = dx;
      state.x += dx;
    });

    function loop() {
      // Lazy init check
      if (state.singleSetWidth === 0) {
        state.updateWidth();
      }

      if (!state.isDragging) {
        // Inertia / Auto-scroll
        if (Math.abs(state.dragVelocity) > 0.1) {
          state.dragVelocity *= 0.95;
          state.x += state.dragVelocity;
        } else {
          state.dragVelocity = 0;
          // Constant slow movement
          const base = 0.5 * state.direction;
          state.x += base;
        }
      }

      // Infinite Loop Logic
      if (state.singleSetWidth > 0) {
        // If we moved too far left
        if (state.x <= -state.singleSetWidth * 2) {
             state.x += state.singleSetWidth;
        }
        // If we moved too far right
        if (state.x >= 0) {
             state.x -= state.singleSetWidth;
        }
      }

      rowElement.style.transform = `translate3d(${state.x}px, 0, 0)`;
      requestAnimationFrame(loop);
    }
    
    requestAnimationFrame(loop);
  }
});
