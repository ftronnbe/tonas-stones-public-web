/* Tona's Stones: the start page's script. Progressive enhancement only: without it, everything still reads (stills instead of films).
   - parallax fallback: every .par moves by data-depth as it passes the screen (only where CSS scroll timelines are missing)
   - the hero film plays only while on screen; a button pauses it; under reduced motion it stays a still until asked
   - the preview plays muted while on screen, with a Sound on button; under reduced motion it gets the ordinary controls instead
   - .rv rises in when reached; a screenshot opens large in a <dialog> */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s) => document.querySelector(s);
  const IO = 'IntersectionObserver' in window;

  /* ---------- parallax ---------- */
  // screenshot columns follow their grid as a whole (they wrap into two rows on a phone), with the depth the CSS gives them
  const items = [...document.querySelectorAll('.par')].map((el) => ({ el, ref: el.classList.contains('col') ? el.parentElement : el, d: 0, top: el.closest('.hero') !== null, base: 0, h: 0, y: 0 }));
  let vh = innerHeight, scale = 1, queued = false;
  const measure = () => {
    vh = innerHeight;
    scale = innerWidth < 700 ? 0.65 : 1;                 // gentler on a phone
    for (const it of items) {
      it.d = parseFloat(getComputedStyle(it.el).getPropertyValue('--d')) || parseFloat(it.el.dataset.depth) || 0;
      const r = it.ref.getBoundingClientRect();
      it.base = r.top + scrollY - (it.ref === it.el ? it.y : 0);   // where it would be with no shift
      it.h = r.height;
    }
    frame();
  };
  const frame = () => {
    queued = false;
    const sy = scrollY, still = calm.matches;
    for (const it of items) {
      let y = 0;
      if (!still) {
        if (it.top) y = sy < vh * 1.5 ? sy * it.d * scale : it.y;          // the hero: pinned to the top of the page
        else {
          const top = it.base - sy;
          if (top > vh + 200 || top + it.h < -200) continue;              // off screen: leave it
          y = -((top + it.h / 2) - vh / 2) * it.d * scale;
        }
      }
      y = Math.round(y * 10) / 10;
      if (y !== it.y) { it.y = y; it.el.style.transform = y ? `translate3d(0,${y}px,0)` : ''; }
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  // browsers with scroll-driven animations do it in CSS, off the main thread (index.html: @supports animation-timeline)
  if (!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'))) {
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', () => requestAnimationFrame(measure));
    addEventListener('load', measure);
    calm.addEventListener?.('change', measure);
    measure();
  }

  /* ---------- the hero film ---------- */
  const film = $('#film'), ctl = $('#filmctl');
  if (film) {
    let userPaused = calm.matches, seen = true;
    const sync = () => {
      const run = !userPaused && seen && !document.hidden;
      if (run) { const p = film.play(); if (p) p.catch(() => {}); } else film.pause();
      ctl.setAttribute('aria-pressed', String(userPaused));
      ctl.setAttribute('aria-label', userPaused ? 'Play the film' : 'Pause the film');
    };
    // the first run starts 0.75 s in, so Tona's gondola is on its way in as the page opens; the loop after that is whole
    let first = true;
    const skip = () => { if (first && film.currentTime < 0.75) film.currentTime = 0.75; };
    if (film.readyState >= 1) skip();
    film.addEventListener('loadedmetadata', skip);
    film.addEventListener('timeupdate', () => { if (!first) return; if (film.currentTime >= 0.75) first = false; else skip(); });
    film.addEventListener('playing', () => film.classList.add('on'));
    ctl.hidden = false;
    ctl.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    document.addEventListener('visibilitychange', sync);
    if (IO) new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(film.parentElement.parentElement);
    sync();
  }

  /* ---------- the preview ---------- */
  const pv = $('#preview'), snd = $('#sound');
  if (pv) {
    if (calm.matches || !IO) { pv.controls = true; pv.muted = false; }
    else {
      snd.hidden = false;
      const label = snd.querySelector('span');
      snd.addEventListener('click', () => {
        pv.muted = !pv.muted;
        snd.setAttribute('aria-pressed', String(!pv.muted));
        label.textContent = pv.muted ? 'Sound on' : 'Sound off';
        if (!pv.muted && pv.paused) pv.play().catch(() => {});
      });
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { if (pv.preload !== 'auto') pv.preload = 'auto'; pv.play().catch(() => {}); }
        else pv.pause();
      }, { threshold: 0.35 }).observe(pv);
    }
  }

  /* ---------- rise in ---------- */
  if (IO && !calm.matches) {
    root.classList.add('rise');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach((el) => io.observe(el));
  }

  /* ---------- the big picture ---------- */
  const dlg = $('#big');
  if (dlg && dlg.showModal) {
    const img = dlg.querySelector('img');
    document.querySelectorAll('.shot').forEach((b) => b.addEventListener('click', () => {
      img.src = b.dataset.full; img.alt = b.querySelector('img').alt; dlg.showModal();
    }));
    dlg.addEventListener('click', (e) => { if (e.target !== img) dlg.close(); });
  }
})();
