/* ==========================================================================
   HAYCERAMICS — Homepage Interactions, Video Controls & Scroll Reveals
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- 1. Luxury 7-Slide Hero Image Carousel --- */
  const heroCarousel = document.getElementById('heroCarousel');
  if (heroCarousel) {
    const slides = Array.from(heroCarousel.querySelectorAll('.hero-carousel__slide'));
    const dots = Array.from(heroCarousel.querySelectorAll('.hero-carousel__dot'));
    const prevBtn = document.getElementById('heroPrevBtn');
    const nextBtn = document.getElementById('heroNextBtn');
    const pauseBtn = document.getElementById('heroPauseBtn');
    const counterEl = document.getElementById('heroSlideCounter');
    const captionEl = document.getElementById('heroSlideCaption');
    const heroCopyEl = document.getElementById('heroCopy');
    const heroTitleEl = document.getElementById('heroSlideTitle');
    const heroSubtitleEl = document.getElementById('heroSlideSubtitle');

    const INTERVAL_MS = 6000;
    let currentIndex = 0;
    let timerId = null;
    let captionTimerId = null;
    let userPaused = false;
    let pointerHover = false;

    /* Pre-warm an image into browser cache/decoder ahead of its transition */
    function preloadSlide(index) {
      const slide = slides[(index + slides.length) % slides.length];
      if (!slide) return Promise.resolve();
      const img = slide.querySelector('img');
      if (!img) return Promise.resolve();
      if (img.loading === 'lazy') img.loading = 'eager';
      if (img.complete && img.naturalWidth > 0) {
        return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
      }
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 1500);
      });
    }

    function updatePauseButton() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Resume automatic slideshow' : 'Pause automatic slideshow');
      pauseBtn.innerHTML = userPaused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="7,5 19,12 7,19" fill="currentColor"></polygon></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="3.5" height="14" fill="currentColor"></rect><rect x="14.5" y="5" width="3.5" height="14" fill="currentColor"></rect></svg>';
      heroCarousel.classList.toggle('is-paused', userPaused || pointerHover);
    }

    function stopAutoplay() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (userPaused || pointerHover) return;
      timerId = setInterval(() => {
        goToSlide((currentIndex + 1) % slides.length, false);
      }, INTERVAL_MS);
    }

    function applySlide(nextIndex, resetTimer) {
      slides.forEach((slide, idx) => {
        const active = idx === nextIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });

      dots.forEach((dot, idx) => {
        const active = idx === nextIndex;
        dot.classList.remove('is-active');
        dot.setAttribute('aria-selected', String(active));
        if (active) {
          void dot.offsetWidth;
          dot.classList.add('is-active');
        }
      });

      currentIndex = nextIndex;
      const totalStr = String(slides.length).padStart(2, '0');
      const curStr = String(currentIndex + 1).padStart(2, '0');
      const activeSlide = slides[currentIndex];
      if (counterEl) counterEl.textContent = curStr + ' / ' + totalStr;
      if (captionEl) captionEl.textContent = activeSlide.dataset.slideLabel || '';

      /* Synchronise hero headline & supporting text with active slide */
      const nextTitle = activeSlide.dataset.slideTitle || '';
      const nextSubtitle = activeSlide.dataset.slideSubtitle || '';
      if (heroTitleEl && heroSubtitleEl && nextTitle) {
        if (captionTimerId) {
          clearTimeout(captionTimerId);
          captionTimerId = null;
        }
        if (prefersReducedMotion || !heroCopyEl) {
          heroTitleEl.textContent = nextTitle;
          heroSubtitleEl.textContent = nextSubtitle;
        } else {
          heroCopyEl.classList.add('is-transitioning');
          captionTimerId = setTimeout(() => {
            heroTitleEl.textContent = nextTitle;
            heroSubtitleEl.textContent = nextSubtitle;
            heroCopyEl.classList.remove('is-transitioning');
          }, 220);
        }
      }

      // Quietly pre-warm the upcoming slide so the next crossfade is instant
      preloadSlide(currentIndex + 1);

      if (resetTimer) startAutoplay();
    }

    function goToSlide(targetIndex, resetTimer) {
      const nextIndex = (targetIndex + slides.length) % slides.length;
      preloadSlide(nextIndex).then(() => {
        applySlide(nextIndex, resetTimer);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1, true));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1, true));
    }
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        updatePauseButton();
        if (userPaused) stopAutoplay();
        else startAutoplay();
      });
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', function () {
        const idx = parseInt(this.dataset.slideTo, 10);
        if (!Number.isNaN(idx)) goToSlide(idx, true);
      });
    });

    const dock = heroCarousel.querySelector('.hero-carousel__dock');
    if (dock) {
      dock.addEventListener('mouseenter', () => {
        pointerHover = true;
        updatePauseButton();
        stopAutoplay();
      });
      dock.addEventListener('mouseleave', () => {
        pointerHover = false;
        updatePauseButton();
        startAutoplay();
      });
    }

    heroCarousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(currentIndex - 1, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(currentIndex + 1, true);
      }
    });

    let touchStartX = 0;
    heroCarousel.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    heroCarousel.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1, true);
      }
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    // Pre-warm Slide 2 right away and launch autoplay immediately
    preloadSlide(1);
    updatePauseButton();
    startAutoplay();
  }

  /* --- 2. Dedicated Brand Film Controls --- */
  const brandFilmWrapper = document.getElementById('brandFilmWrapper');
  const brandFilmVideo = document.getElementById('brandFilmVideo');
  const brandFilmToggle = document.getElementById('brandFilmToggle');

  if (brandFilmWrapper && brandFilmVideo && brandFilmToggle) {
    const syncBrandFilmUI = () => {
      const playing = !brandFilmVideo.paused && !brandFilmVideo.ended;
      brandFilmWrapper.classList.toggle('is-playing', playing);
      brandFilmToggle.setAttribute('aria-label', playing ? 'Pause brand film' : 'Play brand film');
      brandFilmToggle.innerHTML = playing
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="7,4 20,12 7,20"></polygon></svg>';
    };

    brandFilmToggle.addEventListener('click', function () {
      if (brandFilmVideo.paused) {
        brandFilmVideo.play().then(syncBrandFilmUI).catch(() => {});
      } else {
        brandFilmVideo.pause();
        syncBrandFilmUI();
      }
    });

    brandFilmVideo.addEventListener('ended', syncBrandFilmUI);
    brandFilmVideo.addEventListener('error', function () {
      brandFilmVideo.style.display = 'none';
      brandFilmToggle.style.display = 'none';
    });
  }

  /* --- 3. Virtual Showroom Homepage Interactive Surface Preview --- */
  const previewImg = document.getElementById('showroomPreviewImg');
  const previewBadge = document.getElementById('showroomPreviewBadge');
  const swatchBtns = document.querySelectorAll('.swatch-btn');

  if (previewImg && swatchBtns.length) {
    swatchBtns.forEach((btn) => {
      btn.addEventListener('click', function () {
        const nextSrc = this.dataset.previewSrc;
        const nextLabel = this.dataset.previewLabel;
        if (!nextSrc) return;

        swatchBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('is-active');
        this.setAttribute('aria-pressed', 'true');

        previewImg.style.opacity = '0.35';
        setTimeout(() => {
          previewImg.src = nextSrc;
          previewImg.alt = nextLabel + ' architectural room visualisation preview';
          if (previewBadge) previewBadge.textContent = nextLabel;
          previewImg.style.opacity = '1';
        }, 160);
      });
    });
  }

  /* --- 4. Render Featured Products Grid from Central Data --- */
  const featuredContainer = document.getElementById('featuredProductsGrid');
  if (featuredContainer && window.HAY_DATA) {
    const featured = window.HAY_DATA.products.filter((p) => p.featured);
    featuredContainer.innerHTML = featured
      .map(
        (p, idx) => `
        <a href="pages/product.html?sku=${encodeURIComponent(p.sku)}" class="product-card reveal reveal-delay-${(idx % 4) + 1}">
          <div class="product-card__media">
            <img src="${p.image}" alt="${p.name} — ${p.collectionLabel}" loading="lazy">
            <span class="product-card__finish">${p.finish}</span>
          </div>
          <span class="product-card__sku">${p.sku}</span>
          <h3 class="product-card__name">${p.name}</h3>
          <div class="product-card__specs">
            <span>${p.collectionLabel}</span>
            <span class="product-card__dot" aria-hidden="true"></span>
            <span>${p.dimensions}</span>
          </div>
        </a>`
      )
      .join('');
  }

  /* --- 5. Subtle Architectural Scroll Reveal --- */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }
})();
