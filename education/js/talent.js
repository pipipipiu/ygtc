import { talentWorks } from './data.js';

// Configuration
const CONFIG = {
  centerWidth: '50vw', // Width of the center item
  centerAspectRatio: 16 / 9,
  floatingWidth: '15vw', // Width of floating items
  floatingAspectRatio: 16 / 9,
  floatingZones: {
    left: { xMin: 5, xMax: 15, yMin: 20, yMax: 80 }, // percentages. Reduced xMax to avoid overlap.
    right: { xMin: 85, xMax: 95, yMin: 20, yMax: 80 } // Increased xMin to avoid overlap.
  }
};

class TalentModule {
  constructor() {
    this.container = document.getElementById('talent-container');
    this.works = talentWorks;
    this.items = []; // Store DOM elements and state
    this.centerIndex = 0; // Default first item is center
    
    this.init();
  }

  init() {
    this.renderItems();
    this.initLayout();
    this.initEvents();
  }

  renderItems() {
    this.works.forEach((work, index) => {
      const item = document.createElement('div');
      item.classList.add('talent-work');
      item.dataset.index = index;
      
      // Determine media content
      let mediaHtml = '';
      if (work.type === 'video' && work.videoSrc) {
        mediaHtml = `<video src="${work.videoSrc}" poster="${work.src}" loop muted playsinline></video>`;
      } else {
        mediaHtml = `<img src="${work.src}" alt="${work.title}" class="talent-work__media">`;
      }

      item.innerHTML = `
        ${mediaHtml}
        <div class="talent-work__overlay">
          <div class="talent-work__play-icon"></div>
        </div>
      `;
      
      this.container.appendChild(item);
      this.items.push({
        element: item,
        data: work,
        isCenter: false,
        floatingAnim: null
      });
    });
  }

  initLayout() {
    // Distribute items: 0 is center, rest are floating
    const floatingIndices = this.items.map((_, i) => i).filter(i => i !== this.centerIndex);
    
    // Split floating into left and right
    const leftIndices = floatingIndices.slice(0, Math.ceil(floatingIndices.length / 2));
    const rightIndices = floatingIndices.slice(Math.ceil(floatingIndices.length / 2));

    this.items.forEach((itemObj, index) => {
      if (index === this.centerIndex) {
        this.setCenterState(itemObj);
      } else {
        const isLeft = leftIndices.includes(index);
        this.setFloatingState(itemObj, isLeft);
      }
    });
  }

  setCenterState(itemObj) {
    itemObj.isCenter = true;
    itemObj.element.classList.add('is-center');
    itemObj.element.classList.remove('is-floating');
    
    // Stop floating animation if exists
    if (itemObj.floatingAnim) {
      itemObj.floatingAnim.kill();
      itemObj.floatingAnim = null;
    }
    gsap.killTweensOf(itemObj.element); // Ensure all tweens are killed

    // Calculate height in vw to avoid CSS calc() interpolation issues
    const widthVal = parseFloat(CONFIG.centerWidth);
    const heightVal = widthVal / CONFIG.centerAspectRatio;

    // Set z-index immediately to ensure it's on top during animation
    gsap.set(itemObj.element, { zIndex: 100 });

    gsap.to(itemObj.element, {
      width: CONFIG.centerWidth,
      height: `${heightVal}vw`,
      top: '50%',
      left: '50%',
      xPercent: -50,
      yPercent: -50,
      // zIndex is handled by set() above
      duration: 1,
      ease: 'power3.inOut',
      onComplete: () => {
        // Auto play video if it is a video
        const video = itemObj.element.querySelector('video');
        if (video) {
           video.play().catch(e => console.log('Autoplay prevented:', e));
           video.muted = true; // Start muted
        }
      }
    });
  }

  setFloatingState(itemObj, isLeft, targetPos = null) {
    itemObj.isCenter = false;
    itemObj.element.classList.remove('is-center');
    itemObj.element.classList.add('is-floating');
    
    // Pause video if exists
    const video = itemObj.element.querySelector('video');
    if (video) {
      video.pause();
      video.currentTime = 0;
    }

    // Determine initial position in zone
    const zone = isLeft ? CONFIG.floatingZones.left : CONFIG.floatingZones.right;
    
    // Determine target position: use provided targetPos (swap) or random (init)
    let targetX, targetY;
    if (targetPos) {
      targetX = targetPos.left;
      targetY = targetPos.top;
    } else {
      targetX = `${gsap.utils.random(zone.xMin, zone.xMax)}%`;
      targetY = `${gsap.utils.random(zone.yMin, zone.yMax)}%`;
    }

    // Calculate height in vw
    const widthVal = parseFloat(CONFIG.floatingWidth);
    const heightVal = widthVal / CONFIG.floatingAspectRatio;

    // Use a timeline for smoother transition state change
    gsap.killTweensOf(itemObj.element); // Kill any active tweens first
    
    // Set z-index to intermediate level (50) so it's below the new center (100) 
    // but above other floating items (1) during transition
    gsap.set(itemObj.element, { zIndex: 50 });

    gsap.to(itemObj.element, {
      width: CONFIG.floatingWidth,
      height: `${heightVal}vw`,
      top: targetY,
      left: targetX,
      xPercent: -50,
      yPercent: -50,
      // zIndex: 1, // Don't animate zIndex
      duration: 1.2,
      ease: 'power2.inOut', // Slightly softer ease than power3
      onComplete: () => {
        gsap.set(itemObj.element, { zIndex: 1 }); // Reset to 1 after animation
        this.startFloatingAnimation(itemObj, zone);
      }
    });
  }

  startFloatingAnimation(itemObj, zone) {
    // Create a continuous wandering animation
    // Move to a new random point within the zone every few seconds
    
    const move = () => {
      if (itemObj.isCenter) return; // Stop if it became center

      const newX = gsap.utils.random(zone.xMin, zone.xMax);
      const newY = gsap.utils.random(zone.yMin, zone.yMax);
      // Increase duration for slower, smoother float
      const duration = gsap.utils.random(4, 8); 

      itemObj.floatingAnim = gsap.to(itemObj.element, {
        top: `${newY}%`,
        left: `${newX}%`,
        duration: duration,
        ease: 'sine.inOut',
        onComplete: move
      });
    };

    move();
  }

  initEvents() {
    this.items.forEach((itemObj, index) => {
      itemObj.element.addEventListener('click', () => {
        if (itemObj.isCenter) {
          this.handleCenterClick(itemObj);
        } else {
          this.handleFloatingClick(index);
        }
      });
    });
  }

  handleCenterClick(itemObj) {
    // Toggle play/pause or expand fullscreen?
    // User said: "center is available for user to click and play"
    const video = itemObj.element.querySelector('video');
    if (video) {
      if (video.paused) {
        video.play();
        video.muted = false; // Unmute on explicit interaction
        // Keep overlay hidden or show pause icon? 
        // For now, if playing, maybe hide overlay unless hovered
      } else {
        video.pause();
      }
    } else {
      console.log('Clicked center image:', itemObj.data.title);
      // Maybe simple scale effect
      gsap.fromTo(itemObj.element, { scale: 0.98 }, { scale: 1, duration: 0.3, ease: 'back.out(1.7)' });
    }
  }

  handleFloatingClick(clickedIndex) {
    // Swap clicked item with current center item
    const currentCenterIndex = this.centerIndex;
    const clickedItemObj = this.items[clickedIndex];
    const centerItemObj = this.items[currentCenterIndex];

    // Determine which zone the clicked item was in, to send the center item there
    // We can infer zone from current left position
    const clickedLeft = clickedItemObj.element.style.left;
    const clickedTop = clickedItemObj.element.style.top;
    
    const currentLeftPercent = parseFloat(clickedLeft);
    const isLeft = currentLeftPercent < 50;

    // Update index
    this.centerIndex = clickedIndex;

    // Animate Swap
    this.setCenterState(clickedItemObj);
    // Send center item to the position where the clicked item WAS (swap)
    this.setFloatingState(centerItemObj, isLeft, { left: clickedLeft, top: clickedTop });
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new TalentModule();
});

