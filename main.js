(() => {
  'use strict';

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 42rem)');
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('navLinks');
  if (toggle && nav) {
    document.documentElement.classList.add('has-js');
    const setMenu = (open, returnFocus = false) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      if (returnFocus) toggle.focus();
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
    compact.addEventListener?.('change', () => setMenu(false));
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    links.forEach((link) => link.addEventListener('click', () => {
      if (!compact.matches || toggle.getAttribute('aria-expanded') !== 'true') return;
      setMenu(false);
      const target = document.getElementById(link.hash.slice(1));
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    }));
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        links.forEach((link) => {
          if (link.hash === '#' + visible.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }, { rootMargin: '-24% 0px -63% 0px' });
      document.querySelectorAll('main section[id], footer[id]').forEach((section) => observer.observe(section));
    }
  }

  const track = document.getElementById('workTrack');
  const controls = document.getElementById('workControls');
  if (!track || !controls) return;
  const cards = [...track.querySelectorAll('.work-card')];
  const dots = [...controls.querySelectorAll('.works__dots button')];
  const count = document.querySelector('#workCounter strong');
  if (cards.length === 0 || dots.length !== cards.length || !count) return;
  controls.hidden = false;
  let active = 0, driving = false, timer;
  const render = (i) => {
    active = i;
    cards.forEach((card, idx) => card.classList.toggle('is-current', idx === i));
    dots.forEach((dot, idx) => dot.setAttribute('aria-pressed', String(idx === i)));
    count.textContent = String(i + 1).padStart(2, '0');
  };
  const maxLeft = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const offsets = () => cards.map((card) => Math.min(maxLeft(), card.offsetLeft - cards[0].offsetLeft));
  const select = (i, instant = false) => {
    const next = (i + cards.length) % cards.length;
    driving = true;
    window.clearTimeout(timer);
    render(next);
    track.scrollTo({ left: offsets()[next], behavior: instant || motion.matches ? 'instant' : 'smooth' });
    timer = window.setTimeout(() => { driving = false; }, 350);
  };
  const clearDrive = () => { window.clearTimeout(timer); driving = false; };
  dots.forEach((dot, i) => dot.addEventListener('click', () => select(i)));
  document.getElementById('workPrev')?.addEventListener('click', () => select(active - 1));
  document.getElementById('workNext')?.addEventListener('click', () => select(active + 1));
  track.addEventListener('keydown', (event) => {
    if (event.target !== track) return;
    const destinations = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1 };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    select(destinations[event.key]);
  });
  track.addEventListener('pointerdown', clearDrive, { passive: true });
  track.addEventListener('wheel', clearDrive, { passive: true });
  track.addEventListener('scroll', () => {
    if (driving) {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { driving = false; }, 130);
      return;
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const left = track.scrollLeft;
      const stops = offsets();
      if (left >= maxLeft() - 2) render(cards.length - 1);
      else render(stops.reduce((best, stop, i) => Math.abs(stop - left) < Math.abs(stops[best] - left) ? i : best, 0));
    }, 100);
  }, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => select(active, true)).observe(track);
  }
  render(0);
})();
