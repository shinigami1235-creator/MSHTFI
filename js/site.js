(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = window.MSH || { batches: [], symposium: [], reel: [] };

  /* ---------- nav: hide on scroll down, show on scroll up ---------- */
  const nav = $('#nav'), hero = $('.hero'), burger = $('#burger'), sheet = $('#sheet');
  let lastY = scrollY, acc = 0;
  function heroEnd() { return hero.offsetTop + hero.offsetHeight - innerHeight; }
  function navTick() {
    const y = scrollY, dy = y - lastY; lastY = y;
    const inHero = y < heroEnd();
    nav.classList.toggle('on-hero', y < hero.offsetTop + hero.offsetHeight - 80);
    const open = burger.getAttribute('aria-expanded') === 'true' || nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    if (inHero || open || y < 60) { acc = 0; setHidden(false); return; }
    acc = (Math.sign(dy) === Math.sign(acc)) ? acc + dy : dy;
    if (acc > 24) setHidden(true);
    else if (acc < -8) setHidden(false);
  }
  function setHidden(h) { nav.classList.toggle('is-hidden', h); document.documentElement.classList.toggle('nav-up', h); }
  burger.addEventListener('click', () => {
    const o = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', o); sheet.hidden = !o;
  });
  $$('a', sheet).forEach(a => a.addEventListener('click', () => { burger.setAttribute('aria-expanded', 'false'); sheet.hidden = true; }));

  /* current section in the menu */
  const links = $$('.nav-links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-cur', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.hash); if (s) secObs.observe(s); });

  /* ---------- hero: seal flies to the header, words split, photos in the gap ---------- */
  const sealHero = $('#sealHero'), navSeal = $('#navSeal'), gap = $('#heroGap');
  const top = $('#splitTop'), bot = $('#splitBot'), intro = $('#heroIntro'), cue = $('#scrollCue');
  const panels = $$('.panel');
  const reel = $('#reel');
  D.reel.forEach((src, i) => { const im = new Image(); im.alt = ''; im.decoding = 'async'; if (i < 2) im.src = src; else im.dataset.src = src; reel.appendChild(im); });
  const reelImgs = $$('img', reel); let ri = 0, reelTimer = null;
  function reelStep() {
    reelImgs.forEach(im => im.classList.remove('on'));
    const im = reelImgs[ri % reelImgs.length]; if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
    const nx = reelImgs[(ri + 1) % reelImgs.length]; if (nx.dataset.src) { nx.src = nx.dataset.src; delete nx.dataset.src; }
    im.classList.add('on'); ri++;
  }
  function reelRun(on) {
    if (on && !reelTimer) { reelStep(); reelTimer = setInterval(reelStep, 3200); }
    if (!on && reelTimer) { clearInterval(reelTimer); reelTimer = null; }
  }

  function heroTick() {
    const vh = innerHeight, range = hero.offsetHeight - vh;
    const p = clamp(-hero.getBoundingClientRect().top / range);
    const navH = nav.classList.contains('is-hidden') ? 0 : nav.offsetHeight;
    const shift = navH / 2;

    // gap opens 0.06 to 0.40 while the words shrink toward the top and bottom edges
    const g = ease(clamp((p - 0.06) / 0.34));
    const fs = parseFloat(getComputedStyle(top).fontSize), lh = fs * 0.8;
    const room = vh / 2 - shift;                         // centre to the edge of the visible area
    const ir = intro.getBoundingClientRect();
    const sc0 = Math.min(1, (vh - navH) * 0.5 / (2 * lh));
    const lift = Math.max(0, (vh / 2 + shift + lh * sc0) - (ir.top - 24));
    const gapMax = Math.min(vh * 0.58, vh - navH - 2 * lh * 0.42 - 24);
    const gh = g * gapMax;
    const sc1 = Math.min(sc0, (room - gapMax / 2 - 8) / lh);
    const sc = sc0 + (sc1 - sc0) * g;
    const y0 = shift - lift * (1 - g);
    gap.style.height = Math.max(0, gh) + 'px';
    gap.style.transform = `translateY(calc(-50% + ${shift}px))`;
    top.style.transform = `translateY(${-gh / 2 + y0}px) scale(${sc})`;
    bot.style.transform = `translateY(${gh / 2 + y0}px) scale(${sc})`;
    // seal: 0 to 0.14 moves from centre to the header logo
    const s = ease(clamp(p / 0.14));
    const sr = sealHero.offsetWidth;
    const nr = navSeal.getBoundingClientRect();
    const fromX = innerWidth / 2, fromY = vh / 2 + shift - lift;
    const toX = nr.left + nr.width / 2, toY = nr.top + nr.height / 2;
    const ss = 1 + (nr.width / sr - 1) * s;
    sealHero.style.transform = `translate(${-50 + 0}%, -50%) translate(${(toX - fromX) * s}px, ${(toY - fromY) * s + shift - lift}px) scale(${ss})`;
    const landed = s >= .999;
    sealHero.style.opacity = landed ? 0 : 1;
    navSeal.style.opacity = landed ? 1 : 0;

    reelRun(gh > 20);

    // intro text fades as soon as scrolling starts
    const io = 1 - clamp(p / 0.07);
    intro.style.opacity = io; intro.style.pointerEvents = io < .2 ? 'none' : '';
    cue.style.opacity = io;

    panels.forEach(el => el.classList.toggle('on', p >= parseFloat(el.dataset.at)));
  }
  if (reduce) { navSeal.style.opacity = 1; sealHero.style.display = 'none'; }

  /* ---------- reveal and counters ---------- */
  const riseObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, sib = el.parentElement ? $$(':scope > .rise', el.parentElement) : [];
    const i = Math.max(0, sib.indexOf(el));
    el.style.transitionDelay = (i * 0.08) + 's';
    el.classList.add('in'); riseObs.unobserve(el);
    $$('[data-count]', el).forEach(countUp);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rise').forEach(el => riseObs.observe(el));
  const panelCount = new MutationObserver(ms => ms.forEach(m => { if (m.target.classList.contains('on')) $$('[data-count]', m.target).forEach(countUp); }));
  panels.forEach(p => panelCount.observe(p, { attributes: true, attributeFilter: ['class'] }));
  function countUp(b) {
    if (b.dataset.done) return; b.dataset.done = 1;
    const n = +b.dataset.count, plus = 'plus' in b.dataset ? '+' : '';
    if (reduce) { b.textContent = n + plus; return; }
    const t0 = performance.now(), dur = 1400;
    (function f(t) { const k = ease(clamp((t - t0) / dur)); b.textContent = Math.round(n * k) + plus; if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* ---------- mosaic parallax ---------- */
  const mosaic = $('#mosaic'), tiles = $$('.m', mosaic);
  function mosaicTick() {
    const r = mosaic.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const k = (r.top + r.height / 2 - innerHeight / 2);
    tiles.forEach(t => t.style.transform = `translateY(${k * +t.dataset.speed}px)`);
  }
  tiles.forEach(t => t.addEventListener('click', () => openLB(D.symposium, D.symposium.findIndex(x => t.querySelector('img').src.endsWith(x.src)))));

  /* ---------- timeline: drag, wheel and a filling line ---------- */
  const tl = $('#timeline'), fill = $('#tlFill');
  dragScroll(tl);
  function tlTick() {
    const max = tl.scrollWidth - tl.clientWidth;
    const r = tl.getBoundingClientRect();
    const seen = clamp((innerHeight - r.top) / (innerHeight * 0.9));
    const f = max > 0 ? Math.max(tl.scrollLeft / max, 0) : 1;
    fill.style.setProperty('--fill', clamp(0.18 + f * 0.82) * seen);
    fill.style.transform = `scaleX(${clamp(0.18 + f * 0.82) * seen})`;
  }
  tl.addEventListener('scroll', tlTick, { passive: true });

  /* ---------- training center panes ---------- */
  const panes = $$('.pane');
  panes.forEach((p, i) => {
    p.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) openPane(p); });
    p.addEventListener('click', () => { if (p.classList.contains('is-open')) openLB(panes.map(x => ({ src: x.dataset.full, cap: x.textContent.trim() })), i); else openPane(p); });
  });
  function openPane(p) { panes.forEach(x => x.classList.toggle('is-open', x === p)); }

  /* ---------- batches strip ---------- */
  const strip = $('#strip');
  D.batches.forEach((b, i) => {
    const el = document.createElement('button'); el.className = 'bcard';
    el.innerHTML = `<img src="${b.src}" width="${b.w}" height="${b.h}" alt="MSHTFI ${b.label}" loading="lazy">${b.n ? "" : `<span class="bn">${b.label}</span>`}`;
    el.addEventListener('click', e => { if (strip.dataset.moved) return; openLB(D.batches.map(x => ({ src: x.src, cap: x.label })), i); });
    strip.appendChild(el);
  });
  dragScroll(strip);

  function dragScroll(el) {
    let down = false, x0 = 0, s0 = 0, moved = 0;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add('drag'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); el.scrollLeft = s0 - dx; if (moved > 6) el.dataset.moved = 1; });
    addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('drag'); setTimeout(() => delete el.dataset.moved, 0); });
    el.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; }, { passive: true });
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let set = [], idx = 0, lastFocus = null;
  function openLB(list, i) { set = list; idx = Math.max(0, i); lastFocus = document.activeElement; lb.hidden = false; show(); $('.lb-close', lb).focus(); document.body.style.overflow = 'hidden'; }
  function show() { const it = set[(idx + set.length) % set.length]; lbImg.src = it.src; lbImg.alt = it.cap || ''; lbCap.textContent = it.cap || ''; }
  function closeLB() { lb.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }
  $('.lb-close', lb).onclick = closeLB;
  $('.lb-prev', lb).onclick = () => { idx--; show(); };
  $('.lb-next', lb).onclick = () => { idx++; show(); };
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') { idx--; show(); } if (e.key === 'ArrowRight') { idx++; show(); } });
  let tx = 0; lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) { idx += dx < 0 ? 1 : -1; show(); } });
  $$('[data-gallery]').forEach(b => b.addEventListener('click', () => openLB(D[b.dataset.gallery], 0)));

  /* ---------- contact form opens the email app ---------- */
  $('#form').addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target);
    const body = `${f.get('message')}\n\n${f.get('name')}\n${f.get('email')}`;
    location.href = `mailto:info@medicalskinhealth.com?subject=${encodeURIComponent(f.get('subject') + ' (website)')}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- loop ---------- */
  let ticking = false;
  function frame() { ticking = false; navTick(); heroTick(); mosaicTick(); tlTick(); }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
