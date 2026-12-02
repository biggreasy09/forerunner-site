/* Forerunner — shared behaviour for every page.
   Page content (films, photos) is rendered by each page's own inline script, which runs before this file. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Kenneth's email: set it here once. Every "Say hi" / Contact link opens a new email to it.
     Until it's set, those links keep pointing at his LinkedIn. */
  const EMAIL = 'kennethvargash@gmail.com';
  if (EMAIL) $$('[data-email]').forEach(a => { a.href = 'mailto:' + EMAIL + (a.dataset.subject ? '?subject=' + encodeURIComponent(a.dataset.subject) : ''); });

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* Running timecode in the slate (24fps) */
  const tc = $('#tc');
  if (tc) {
    const t0 = performance.now();
    const tick = () => { const f = Math.floor((performance.now() - t0) / 1000 * 24); tc.textContent = `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`; requestAnimationFrame(tick); };
    tick();
  }

  /* Home hero: fit the stacked name, and run the rule behind Kenny */
  const hero = $('.hero');
  if (hero) {
    const nm = $('h1', hero);
    const fit = () => { nm.style.fontSize = '100px'; const W = nm.parentElement.clientWidth - parseFloat(getComputedStyle(nm.parentElement).paddingLeft) * 2; const t = W * (innerWidth < 700 ? .82 : .46); nm.style.fontSize = Math.min(100 * t / nm.scrollWidth, innerHeight * .26) + 'px'; };
    fit();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fit(); window.ScrollTrigger && ScrollTrigger.refresh(); });
    addEventListener('resize', fit);

    const hl = $('.hline'), row = $('.hero-row'), cut = $('.cut', hero);
    let alpha = null, aw = 0, ah = 0;
    const readAlpha = () => {
      try {
        aw = 320; ah = Math.round(aw * cut.naturalHeight / cut.naturalWidth);
        const c = document.createElement('canvas'); c.width = aw; c.height = ah;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cut, 0, 0, aw, ah);
        const d = x.getImageData(0, 0, aw, ah).data; alpha = new Uint8Array(aw * ah);
        for (let i = 0; i < aw * ah; i++) alpha[i] = d[i * 4 + 3];
      } catch (e) { alpha = null; }
    };
    const placeLine = () => {
      const hr = hero.getBoundingClientRect(), y = row.getBoundingClientRect().top;
      hl.style.top = (y - hr.top) + 'px';
      const lr = hl.getBoundingClientRect(), W = lr.width;
      if (!cut.naturalWidth) return;
      const r = cut.getBoundingClientRect(), sc = Math.min(r.width / cut.naturalWidth, r.height / cut.naturalHeight);
      const cw = cut.naturalWidth * sc, ch = cut.naturalHeight * sc, cl = r.right - cw, ct = r.bottom - ch;
      let edge = cl;
      if (alpha) {
        const phone = innerWidth <= 700, p = phone ? 4 : 24, y0 = Math.floor((y - p - ct) / ch * ah), y1 = Math.ceil((y + p - ct) / ch * ah);
        const maskAt = f => phone ? Math.min(1, f / .28) : (f < .14 ? f / .14 * .35 : Math.min(1, .35 + (f - .14) / .26 * .65)); // matches the CSS mask on .cut
        let minX = aw;
        for (let yy = Math.max(0, y0); yy <= Math.min(ah - 1, y1); yy++) {
          const k = maskAt(1 - yy / ah);
          for (let xx = 0; xx < minX; xx++) if (alpha[yy * aw + xx] * k > 60) { minX = xx; break; }
        }
        edge = (y1 < 0 || y0 > ah - 1 || minX === aw) ? Infinity : cl + minX / aw * cw;
      }
      const fe = edge - lr.left - 16, fade = Math.max(80, Math.min(220, W * .14));
      if (!isFinite(fe) || fe >= W) { hl.style.setProperty('--fs', '100%'); hl.style.setProperty('--fe', '100%'); return; }
      hl.style.setProperty('--fe', Math.max(0, fe) + 'px'); hl.style.setProperty('--fs', Math.max(0, fe - fade) + 'px');
    };
    let lq = 0; const queueLine = () => { if (!lq) lq = requestAnimationFrame(() => { lq = 0; placeLine(); }); };
    const initLine = () => { readAlpha(); placeLine(); };
    cut.complete ? initLine() : cut.addEventListener('load', initLine);
    addEventListener('resize', queueLine); addEventListener('scroll', queueLine, { passive: true });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(queueLine);
    setTimeout(queueLine, 2200);
  }

  /* Lightbox: photos and Vimeo videos */
  const modal = $('#modal'), box = $('#modal-box');
  let lenis = null;
  const show = () => { modal.classList.add('open'); lenis && lenis.stop(); window.gsap && gsap.from(box, { scale: .94, opacity: 0, duration: .5, ease: 'expo.out' }); };
  const close = () => { if (!modal.classList.contains('open')) return; modal.classList.remove('open'); box.innerHTML = ''; lenis && lenis.start(); };
  const openImage = src => { box.className = 'modal-box'; box.innerHTML = ''; const im = new Image(); im.src = src; im.alt = ''; box.appendChild(im); show(); };
  const playVideo = (id, title) => {
    if (!/^\d+$/.test(id)) return;
    box.className = 'modal-box video';
    box.innerHTML = `<div class="vid"><iframe src="https://player.vimeo.com/video/${id}?autoplay=1&autopause=0&title=0&byline=0&portrait=0&color=ffd60a" allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" title="${esc(title)}"></iframe></div><div class="vid-cap m"><span>${esc(title)}</span><span class="mute">Esc to close</span></div>`;
    show();
  };
  if (modal) {
    $$('[data-vimeo]').forEach(el => {
      const go = e => { e.preventDefault(); playVideo(el.dataset.vimeo, el.dataset.title || ''); };
      el.addEventListener('click', go);
      if (el.tagName !== 'BUTTON') el.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && go(e));
    });
    $$('.frame').forEach(f => { f.addEventListener('click', () => openImage(f.dataset.full)); f.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openImage(f.dataset.full))); });
    modal.addEventListener('click', e => (e.target === modal || e.target.closest('.modal-close')) && close());
    addEventListener('keydown', e => e.key === 'Escape' && close());
  }

  if (!(window.gsap && window.ScrollTrigger)) return;
  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText, hasScramble = !!window.ScrambleTextPlugin;
  if (hasSplit) gsap.registerPlugin(SplitText);
  if (hasScramble) gsap.registerPlugin(ScrambleTextPlugin);

  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    if (location.hash.length > 1) { const el = document.getElementById(location.hash.slice(1)); if (el) setTimeout(() => lenis.scrollTo(el, { offset: -50, immediate: true }), 50); }
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return e.preventDefault();
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault(); lenis ? lenis.scrollTo(el, { offset: -50, duration: 1.2 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* Custom cursor */
  const cur = $('.cursor');
  if (cur && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const xTo = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), yTo = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    const grow = label => { cur.textContent = label; gsap.to(cur, { width: label ? 84 : 36, height: label ? 84 : 36, duration: .35, ease: 'expo.out' }); };
    const shrink = () => { cur.textContent = ''; gsap.to(cur, { width: 12, height: 12, duration: .35, ease: 'expo.out' }); };
    $$('a, summary, button').forEach(el => { el.addEventListener('mouseenter', () => grow(el.dataset.cursor || '')); el.addEventListener('mouseleave', shrink); });
    $$('.frame').forEach(el => { el.addEventListener('mouseenter', () => grow('View')); el.addEventListener('mouseleave', shrink); });
    $$('.reel').forEach(el => { el.addEventListener('mouseenter', () => grow('Play')); el.addEventListener('mouseleave', shrink); });
  }
  if (reduce) return;

  /* Home hero intro + rotating role */
  if (hero) {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero h1 .w', { yPercent: 105, duration: 1.3, stagger: .12 }, .15)
      .from('.hero-row > *', { opacity: 0, y: 20, stagger: .08, duration: .9 }, .7)
      .from('.hero .cut', { xPercent: 8, opacity: 0, duration: 1.8 }, .2);
    gsap.to('.hero .cut', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    const roles = ['Director', 'Cinematographer', 'Editor', 'Producer', 'Photographer', 'Storyteller'];
    let ri = 0;
    if (hasScramble && $('#typecast')) setInterval(() => { ri = (ri + 1) % roles.length; gsap.to('#typecast', { duration: 1, scrambleText: { text: roles[ri], chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', speed: .6 } }); }, 2600);
  }

  /* Inner page title */
  if ($('.page-hero')) {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.page-hero h1', { yPercent: 30, opacity: 0, duration: 1.2 }, .1)
      .from('.page-hero .lede > *', { opacity: 0, y: 16, stagger: .08, duration: .8 }, .5);
  }

  /* Ticker reverses with scroll direction */
  const tk = $('.ticker-inner');
  if (tk) {
    tk.innerHTML += tk.innerHTML;
    const loop = gsap.to(tk, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
    if (lenis) lenis.on('scroll', ({ direction, velocity }) => gsap.to(loop, { timeScale: (direction || 1) * (1 + Math.min(Math.abs(velocity) / 6, 5)), duration: .2, overwrite: true }));
  }

  /* Section titles */
  if (hasSplit) $$('.sh h2').forEach(h => {
    const s = new SplitText(h, { type: 'chars', mask: 'chars' });
    gsap.from(s.chars, { yPercent: 100, stagger: .025, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* Contact sheet frames slide in */
  if ($('.strip')) gsap.from('.frame', { clipPath: 'inset(0 0 100% 0)', stagger: .08, duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: '.strip', start: 'top 75%' } });

  /* Spec counters */
  $$('.count').forEach(c => { const o = { v: 0 }; gsap.to(o, { v: +c.dataset.to, duration: 1.6, ease: 'power2.out', onUpdate: () => { c.textContent = Math.round(o.v); }, scrollTrigger: { trigger: c, start: 'top 90%' } }); });
  if ($('.specs')) gsap.from('.spec', { opacity: 0, y: 30, stagger: .07, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.specs', start: 'top 85%' } });

  /* Reel: scroll scrubs the playhead */
  const reel = $('.reel');
  if (reel) {
    const rtc = $('#reel-tc'), bar = $('.progress i', reel);
    ScrollTrigger.create({ trigger: reel, start: 'top 80%', end: 'bottom 20%', scrub: true, onUpdate: s => { bar.style.width = (s.progress * 100) + '%'; const sec = Math.round(s.progress * 134); if (rtc) rtc.textContent = `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`; } });
    gsap.from($('img', reel), { scale: 1.25, ease: 'none', scrollTrigger: { trigger: reel, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* Accordions */
  $$('.acc details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) gsap.from(d.querySelectorAll('.row, .film-body > *'), { opacity: 0, x: -20, stagger: .05, duration: .5, ease: 'power3.out' });
    ScrollTrigger.refresh();
  }));

  /* Closing CTA */
  if ($('.book h2 a')) gsap.from('.book h2 a', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 70%' } });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
