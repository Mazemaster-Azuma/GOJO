(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;

  /* -----------------------------
     LOADER
  ----------------------------- */
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  function runLoader() {
    if (!loader || !loaderFill) return;
    if (prefersReduced) {
      loaderFill.style.width = '100%';
      loader.classList.add('hidden');
      return;
    }
    let progress = 0;
    const tick = () => {
      progress += Math.random() * 18;
      if (progress > 100) progress = 100;
      loaderFill.style.width = progress + '%';
      if (progress < 100) {
        setTimeout(tick, 120 + Math.random() * 160);
      } else {
        setTimeout(() => loader.classList.add('hidden'), 350);
      }
    };
    setTimeout(tick, 120);
  }

  /* -----------------------------
     SMOOTH SCROLL
  ----------------------------- */
  function smoothScrollTo(targetY, duration) {
    const startY = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();
    const dur = prefersReduced ? 0 : (duration || 700);

    if (dur === 0) {
      window.scrollTo(0, targetY);
      return;
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / dur, 1);
      const eased = easeInOutCubic(t);
      window.scrollTo(0, startY + distance * eased);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const navOffset = 90;
    const top = el.getBoundingClientRect().top + window.scrollY - navOffset;
    smoothScrollTo(Math.max(top, 0), 800);
  }

  /* -----------------------------
     NAV
  ----------------------------- */
  const nav = document.getElementById('siteNav');
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-nav]'));
  const scrollLinks = Array.from(document.querySelectorAll('[data-scroll], [data-scroll-to]'));

  function updateNavOnScroll() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }

  function closeMobileNav() {
    if (!mobileNav || !navToggle) return;
    mobileNav.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }

  function openMobileNav() {
    if (!mobileNav || !navToggle) return;
    mobileNav.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileNav && mobileNav.classList.contains('open');
      if (isOpen) closeMobileNav();
      else openMobileNav();
    });
  }

  // close mobile nav on resize to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 901) closeMobileNav();
  });

  // Scroll links
  scrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('data-scroll-to') || (link.getAttribute('href') || '').replace('#', '');
      if (!targetId) return;
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      const wasMobile = mobileNav && mobileNav.classList.contains('open');
      closeMobileNav();
      setTimeout(() => scrollToId(targetId), wasMobile ? 120 : 0);
    });
  });

  // Active section highlight
  const sectionIds = ['home', 'about', 'abilities', 'gallery', 'story'];
  function updateActiveNav() {
    let current = 'home';
    const offset = 140;
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > offset) current = id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-nav') === current);
    });
  }

  window.addEventListener('scroll', () => {
    updateNavOnScroll();
    updateActiveNav();
    updateBackToTop();
    updateHeroParallax();
  }, { passive: true });

  /* -----------------------------
     HERO PARALLAX
  ----------------------------- */
  const heroVisual = document.getElementById('heroVisual');
  const heroContent = document.getElementById('heroContent');
  const heroSection = document.getElementById('home');
  function updateHeroParallax() {
    if (prefersReduced || !heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
    if (heroVisual) {
      heroVisual.style.transform = `translateY(${progress * 60}px) scale(${1 + progress * 0.03})`;
    }
    // subtle fade on content
    if (heroContent) {
      heroContent.style.opacity = String(1 - progress * 0.35);
    }
  }

  /* -----------------------------
     REVEAL ON SCROLL
  ----------------------------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  function setupReveal() {
    revealEls.forEach((el, index) => {
      // stagger within the same parent a bit
      if (!el.style.getPropertyValue('--reveal-delay')) {
        // no-op; we use CSS transition
      }
    });

    if (prefersReduced) {
      revealEls.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(el => observer.observe(el));
  }

  /* -----------------------------
     ABILITY / STAT BARS
  ----------------------------- */
  const statFills = Array.from(document.querySelectorAll('.stat-fill'));
  function setupStats() {
    if (prefersReduced) {
      statFills.forEach(fill => { fill.style.width = (fill.dataset.value || 0) + '%'; });
      return;
    }
    // start at 0
    statFills.forEach(fill => { fill.style.width = '0%'; });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const fill = entry.target;
          fill.style.width = (fill.dataset.value || 0) + '%';
          observer.unobserve(fill);
        }
      });
    }, { threshold: 0.4 });
    statFills.forEach(fill => observer.observe(fill));
  }

  /* -----------------------------
     PARTICLES
  ----------------------------- */
  function createParticles() {
    const container = document.getElementById('particleField');
    if (!container) return;
    const count = prefersReduced ? 0 : 26;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 2 + Math.random() * 4;
      const left = Math.random() * 100;
      const top = 20 + Math.random() * 80;
      const duration = 10 + Math.random() * 18;
      const delay = Math.random() * 12;
      const driftX = (Math.random() - 0.5) * 80;
      const driftY = 120 + Math.random() * 220;
      p.style.left = left + '%';
      p.style.top = top + '%';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.animationDuration = duration + 's';
      p.style.animationDelay = delay + 's';
      p.style.setProperty('--drift-x', driftX + 'px');
      p.style.setProperty('--drift-y', driftY + 'px');
      container.appendChild(p);
    }
  }

  /* -----------------------------
     CUSTOM CURSOR
  ----------------------------- */
  function setupCursor() {
    const ring = document.getElementById('cursorRing');
    const dot = document.getElementById('cursorDot');
    if (!ring || !dot) return;
    if (!isFinePointer) {
      ring.style.display = 'none';
      dot.style.display = 'none';
      document.body.style.cursor = 'auto';
      return;
    }
    document.body.classList.add('has-custom-cursor');

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let visible = false;
    let rafId = null;

    function render() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      rafId = requestAnimationFrame(render);
    }

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ring.classList.add('visible');
        dot.classList.add('visible');
      }
    });

    window.addEventListener('mouseover', (e) => {
      const target = e.target.closest('a, button, [role="button"], .gallery-item, input, textarea');
      if (target) {
        ring.classList.add('hovering');
        dot.classList.add('hovering');
      } else {
        ring.classList.remove('hovering');
        dot.classList.remove('hovering');
      }
    });

    document.addEventListener('mouseleave', () => {
      ring.classList.remove('visible');
      dot.classList.remove('visible');
      visible = false;
    });
    document.addEventListener('mouseenter', () => {
      ring.classList.add('visible');
      dot.classList.add('visible');
      visible = true;
    });

    rafId = requestAnimationFrame(render);
    window.addEventListener('beforeunload', () => { if (rafId) cancelAnimationFrame(rafId); });
  }

  /* -----------------------------
     MAGNETIC BUTTONS
  ----------------------------- */
  function setupMagnetic() {
    if (prefersReduced || !isFinePointer) return;
    const magnets = Array.from(document.querySelectorAll('.magnetic'));
    magnets.forEach(btn => {
      btn.style.transition = 'transform 0.25s ease, background-color 0.35s ease, color 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease';
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) * 0.25;
        const y = (e.clientY - (rect.top + rect.height / 2)) * 0.25;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
      btn.addEventListener('blur', () => {
        btn.style.transform = 'translate(0px, 0px)';
      });
    });
  }
  /* -----------------------------
     GALLERY LIGHTBOX
  ----------------------------- */
  const galleryItems = [
    {
      src: 'https://images2.alphacoders.com/133/1330490.jpeg',
      alt: 'Satoru Gojo with glowing blue eyes in a cinematic dark composition',
      title: 'The Honored One',
      sub: 'Limitless presence'
    },
    {
      src: 'https://images.alphacoders.com/133/1330503.jpeg',
      alt: 'Satoru Gojo portrait with intense gaze and icy blue energy',
      title: 'Six Eyes Unveiled',
      sub: 'Perception beyond reality'
    },
    {
      src: 'https://images6.alphacoders.com/133/1330522.jpeg',
      alt: 'Satoru Gojo in a dynamic pose with cursed energy atmosphere',
      title: 'Limitless',
      sub: 'The space between'
    },
    {
      src: 'https://images8.alphacoders.com/134/1348853.jpeg',
      alt: 'Satoru Gojo close-up with a calm but dominant expression',
      title: 'The Strongest',
      sub: 'Calm before the storm'
    },
    {
      src: 'https://images3.alphacoders.com/133/1330537.jpeg',
      alt: 'Satoru Gojo surrounded by violet and blue energy effects',
      title: 'Hollow Purple',
      sub: 'Imaginary mass, real destruction'
    }
  ];

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSub = document.getElementById('lightboxSub');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const galleryButtons = Array.from(document.querySelectorAll('.gallery-item[data-index]'));
  let lightboxIndex = -1;

  function renderLightbox() {
    if (lightboxIndex < 0 || !galleryItems[lightboxIndex]) return;
    const item = galleryItems[lightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxTitle.textContent = item.title;
    lightboxSub.textContent = item.sub + ' â€” ' + (lightboxIndex + 1) + ' / ' + galleryItems.length;
  }

  function openLightbox(index) {
    lightboxIndex = index;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightboxIndex = -1;
    lightboxImg.src = '';
  }

  function prevLightbox() {
    if (lightboxIndex < 0) return;
    lightboxIndex = (lightboxIndex - 1 + galleryItems.length) % galleryItems.length;
    renderLightbox();
  }

  function nextLightbox() {
    if (lightboxIndex < 0) return;
    lightboxIndex = (lightboxIndex + 1) % galleryItems.length;
    renderLightbox();
  }

  galleryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-index'));
      if (!Number.isNaN(idx)) openLightbox(idx);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', nextLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* -----------------------------
     TRAILER MODAL
  ----------------------------- */
  const trailerModal = document.getElementById('trailerModal');
  const trailerPanel = document.getElementById('trailerPanel');
  const trailerMount = document.getElementById('trailerMount');
  const trailerClose = document.getElementById('trailerClose');
  const btnTrailer = document.getElementById('btnTrailer');

  function openTrailer() {
    if (!trailerModal || !trailerMount) return;
    trailerMount.innerHTML = '<iframe class="modal-video" src="https://www.youtube.com/embed/ynr6gnyu9NE?autoplay=1&rel=0&modestbranding=1&color=white" title="Jujutsu Kaisen Official Trailer" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
    trailerModal.classList.add('open');
    trailerModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeTrailer() {
    if (!trailerModal || !trailerMount) return;
    trailerModal.classList.remove('open');
    trailerModal.setAttribute('aria-hidden', 'true');
    trailerMount.innerHTML = '';
    // only release scroll if lightbox isn't open
    if (!lightbox.classList.contains('open')) document.body.style.overflow = '';
  }

  if (btnTrailer) btnTrailer.addEventListener('click', openTrailer);
  if (trailerClose) trailerClose.addEventListener('click', closeTrailer);
  if (trailerModal) {
    trailerModal.addEventListener('click', (e) => {
      if (e.target === trailerModal) closeTrailer();
    });
  }

  // ESC / arrows
  window.addEventListener('keydown', (e) => {
    const lightboxOpen = lightbox && lightbox.classList.contains('open');
    const trailerOpen = trailerModal && trailerModal.classList.contains('open');

    if (e.key === 'Escape') {
      if (lightboxOpen) closeLightbox();
      if (trailerOpen) closeTrailer();
      closeMobileNav();
    }
    if (lightboxOpen) {
      if (e.key === 'ArrowLeft') prevLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
    }
  });

  /* -----------------------------
     BACK TO TOP
  ----------------------------- */
  const backToTop = document.getElementById('backToTop');
  function updateBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 700) backToTop.classList.add('visible');
    else backToTop.classList.remove('visible');
  }
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      smoothScrollTo(0, 800);
    });
  }

  /* -----------------------------
     INIT
  ----------------------------- */
  function init() {
    window.__appInitialized = true;
    createParticles();
    setupReveal();
    setupStats();
    setupCursor();
    setupMagnetic();
    updateNavOnScroll();
    updateActiveNav();
    updateBackToTop();
    updateHeroParallax();
    runLoader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


