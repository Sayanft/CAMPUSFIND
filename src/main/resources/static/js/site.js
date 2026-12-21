
(() => {
  'use strict';

  const root = document.documentElement;
  const masthead = document.getElementById('masthead');
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('mainnav');
  const rail = document.querySelector('.thread-rail');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. Thread rail: how far down the page you are (one cheap update per frame) */
  if (rail) {
    let waiting = false;
    const update = () => {
      waiting = false;
      const max = root.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      rail.style.setProperty('--progress', p.toFixed(4));
    };
    const onScroll = () => {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* 2. Mobile menu */
  if (masthead && menuBtn && nav) {
    const label = menuBtn.querySelector('.menu-btn__label');

    const setOpen = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      masthead.classList.toggle('is-open', open);
      root.classList.toggle('nav-open', open);
      if (label) label.textContent = open ? 'Close' : 'Menu';
    };

    menuBtn.addEventListener('click', () => {
      setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && masthead.classList.contains('is-open')) {
        setOpen(false);
        menuBtn.focus();
      }
    });

    window.matchMedia('(min-width: 56rem)').addEventListener('change', (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* 3. Draw things when they scroll into view (route line, score bars) */
  const marks = document.querySelectorAll('[data-inview]');
  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    marks.forEach((el) => el.classList.add('is-in'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    marks.forEach((el) => observer.observe(el));
  }
})();