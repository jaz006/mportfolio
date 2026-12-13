(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 12. Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* 2-3. Theme toggle + persistence */
  const themeBtn = $('.theme-toggle');
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    const light = theme === 'light';
    themeBtn.setAttribute('aria-pressed', String(light));
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    $('meta[name="theme-color"]').content = light ? '#E6F2DD' : '#092328';
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  applyTheme(saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });

  /* 1 + 9. Mobile menu */
  const toggle = $('.nav__toggle');
  const menu = $('#nav-menu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });

  /* 8. Active nav link */
  const links = $$('.nav__menu a');
  const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navObserver.observe(s));

  /* 5 + 6. Scroll reveal and skill bars */
  const showObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add(entry.target.classList.contains('bar') ? 'is-filled' : 'is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  $$('.reveal, .bar').forEach((el) => showObserver.observe(el));

  /* 10. Typing effect */
  const typing = $('.typing');
  if (typing && !reduceMotion) {
    const text = typing.dataset.text;
    let i = 0;
    typing.textContent = '';
    const tick = () => {
      typing.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, 80);
      else setTimeout(() => typing.classList.add('is-done'), 1500);
    };
    setTimeout(tick, 500);
  } else if (typing) {
    typing.classList.add('is-done');
  }

  /* 11. Image fallbacks */
  const placeholderSvg = '<svg class="ph__icon" viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="6"/><path d="M8 40l14-12 12 10 10-8 12 10M20 20h.01"/></svg>';
  const useFallback = (img) => {
    if (img.dataset.failed) return;
    img.dataset.failed = '1';
    const box = document.createElement('div');
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', img.alt);
    if (img.dataset.fallback === 'initials') {
      box.className = 'frame__fallback';
      box.textContent = 'MS';
    } else {
      box.className = 'ph';
      box.innerHTML = placeholderSvg;
    }
    img.replaceWith(box);
  };
  $$('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => useFallback(img));
    if (img.complete && img.naturalWidth === 0) useFallback(img);
  });

  /* Disabled placeholder links (href="#") */
  $$('a[aria-disabled="true"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  /* 7. Mouse parallax (fine pointers, motion allowed) */
  const canParallax = !reduceMotion && window.matchMedia('(pointer: fine)').matches;
  if (canParallax) {
    const targets = $$('[data-depth]');
    let mx = 0, my = 0, ticking = false;
    const update = () => {
      targets.forEach((el) => {
        const d = Number(el.dataset.depth);
        const x = (mx * d).toFixed(1), y = (my * d).toFixed(1);
        if (el.classList.contains('bg__orb')) el.style.translate = `${x}px ${y}px`;
        else el.style.transform = `translate3d(${x / 2}px, ${y / 2}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }
})();