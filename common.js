/* Shared behaviour for every page: smooth scroll, clock, cursor, pixel-dust hover, giant-name fit, menu, page curtain, reveals. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v,a,b) => Math.min(b, Math.max(a, v)), lerp = (a,b,t) => a + (b-a)*t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const site = window.site = { reduce, $, $$, clamp, lerp, ease, lenis: null, raf: [] };
  /* i18n: pages can set window.I18N = { 'View': '…' } before this script */
  const t = k => (window.I18N && window.I18N[k]) || k;
  site.t = t;

  /* Smooth scroll + one shared animation loop */
  if (window.Lenis && !reduce) site.lenis = new Lenis({ lerp: .085 });
  site.scrollTo = el => site.lenis ? site.lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  (function loop(t) { if (site.lenis) site.lenis.raf(t); site.raf.forEach(f => f(t)); requestAnimationFrame(loop); })(performance.now());

  /* Pakistan clock, Pakistan time (and the visitor's own time for tooltips) */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' });
  site.riyadhTime = () => fmt.format(new Date());
  site.riyadhHour = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
  const tick = () => { $$('.clock').forEach(c => c.textContent = site.riyadhTime()); };
  tick(); setInterval(tick, 15000);

  /* Giant name: fit each one to its container width */
  const fitGiants = () => $$('.giant').forEach(g => {
    const cs = getComputedStyle(g.parentElement), w = g.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    g.style.fontSize = '100px'; g.style.width = 'max-content';
    const sw = g.getBoundingClientRect().width;
    const cap = parseFloat(getComputedStyle(g).getPropertyValue('--gmax')) || Infinity; /* optional cap in vw */
    g.style.width = ''; g.style.fontSize = Math.min(100 * w / sw, cap * innerWidth / 100) + 'px';
  });
  site.fitGiants = fitGiants;
  fitGiants(); addEventListener('resize', fitGiants);
  document.fonts && document.fonts.ready.then(fitGiants);

  /* Menu (mobile) */
  const menuBtn = $('#menuBtn');
  const setMenu = open => { document.body.classList.toggle('menu-open', open); menuBtn && menuBtn.setAttribute('aria-expanded', open); if (site.lenis) open ? site.lenis.stop() : site.lenis.start(); };
  menuBtn && menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  site.setMenu = setMenu;

  /* Arriving with #section: scroll there, then drop the # from the address */
  if (location.hash.length > 1) {
    const t = document.querySelector(location.hash);
    if (t) setTimeout(() => { site.scrollTo(t); history.replaceState(null, '', location.pathname + location.search); }, 600);
  }

  /* In-page anchors */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = document.querySelector(a.getAttribute('href')); if (!el) return;
    e.preventDefault(); const wasOpen = document.body.classList.contains('menu-open'); setMenu(false);
    setTimeout(() => site.scrollTo(el), wasOpen ? 450 : 0);
  }));

  /* Page curtain: lift on enter, drop on leave */
  const curtain = $('#curtain');
  site.leave = (href, title) => {
    if (!curtain || reduce) { location.href = href; return; }
    curtain.querySelector('.t').textContent = title || 'Ozeer Ahmad';
    curtain.classList.remove('out'); curtain.classList.add('in');
    requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.remove('in')));
    setTimeout(() => location.href = href, 900);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-go]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); site.leave(a.getAttribute('href'), a.dataset.go);
  });
  if (curtain) requestAnimationFrame(() => setTimeout(() => curtain.classList.add('out'), reduce ? 0 : 250));
  addEventListener('pageshow', e => { if (e.persisted && curtain) curtain.classList.add('out'); });

  /* Copy email */
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy);
    const t = b.textContent; b.textContent = t('Copied!'); setTimeout(() => b.textContent = t, 1400);
  }));

  /* Cursor: dot, "View"/custom label on [data-cursor], hidden on links */
  const cur = $('#cursor'), curLbl = cur && cur.querySelector('span');
  /* Liquid-glass refraction filter (Chromium uses it; other browsers fall back to frosted blur) */
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lglass" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .016" numOctaves="2" seed="7" result="n"/><feGaussianBlur in="n" stdDeviation="2" result="nb"/><feDisplacementMap in="SourceGraphic" in2="nb" scale="38" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
  let cx = -100, cy = -100, tx = -100, ty = -100;
  site.mouse = { x: -100, y: -100 };
  addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; site.mouse.x = tx; site.mouse.y = ty; });
  if (cur) {
    document.addEventListener('mouseover', e => {
      const v = e.target.closest('[data-cursor]'), l = e.target.closest('a, button');
      cur.classList.toggle('view', !!v); if (v) curLbl.textContent = v.dataset.cursor;
      cur.classList.toggle('glass', !!v && v.hasAttribute('data-glass'));
      if (v) { const pc = (v.className.match(/\bp-(sky|peach|lilac|mint|butter|rose)\b/) || [])[1];
        cur.style.setProperty('--cc', { sky:'#d6e6fb', peach:'#fde0cc', lilac:'#e4dbfa', mint:'#d5f0de', butter:'#fbefbe', rose:'#fad6e0' }[pc] || '#e4dbfa'); }
      cur.classList.toggle('hide', !v && !!l);
      cur.classList.toggle('light', !!e.target.closest('.dark'));
    });
    site.raf.push(() => { cx = lerp(cx, tx, .2); cy = lerp(cy, ty, .2); cur.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`; });
  }

  /* Pixel dust: tiny grid squares trail behind the cursor, a soft glow drifts underneath,
     and a click sends a red ring of dots out like a ball pitching. */
  (() => {
    const front = $('.dust-front'), back = $('.dust-back');
    if (!front || !back || reduce || matchMedia('(hover:none)').matches) return;
    const fx = front.getContext('2d'), bx = back.getContext('2d');
    const CELL = 6, DOT = 2, LIFE = 520, SPREAD = 150, FOLLOW = .08, BS = .5;
    const cells = new Map(), blobs = [], rings = [];
    let dpr = 1, emit = null, aim = null, last = 0, moved = 0, dark = false, running = false, zone = null, zoneEl = null;
    /* only cards get the dust: the effect lives inside the card under the cursor */
    const CARDS = '.card, .story, .ab-card, .ab-ways > div, .svc li, .tg, .hz-track .b, .over .b, .figures > div, .tool';
    const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); front.width = innerWidth * dpr; front.height = innerHeight * dpr; back.width = innerWidth * BS; back.height = innerHeight * BS; };
    fit(); addEventListener('resize', fit);
    const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const seed = (x, y, n, sp) => { for (let i = 0; i < n; i++) {
      const s = sp * (Math.random() < .55 ? .4 : 1), gx = Math.round((x + bell() * s) / CELL), gy = Math.round((y + bell() * s) / CELL), k = gx * 8192 + gy;
      const c = cells.get(k); if (c) c.l = Math.min(1, c.l + .25); else cells.set(k, { x: gx, y: gy, l: .4 + Math.random() * .6 });
    } };
    const frame = t => {
      const dt = Math.min(64, t - (last || t)); last = t;
      if (aim && emit) {
        const nx = lerp(emit.x, aim.x, FOLLOW), ny = lerp(emit.y, aim.y, FOLLOW), d = Math.hypot(nx - emit.x, ny - emit.y);
        if (d > 2 && t - moved < 90) blobs.push({ x: nx, y: ny, vx: (nx - emit.x) * .8, vy: (ny - emit.y) * .8, r: 80 + Math.min(70, d * 3), l: 1 });
        emit = { x: nx, y: ny };
        seed(nx, ny, Math.min(110, Math.round(d * 4.5)), SPREAD);
      }
      fx.clearRect(0, 0, front.width, front.height);
      if (zoneEl) { const r = zoneEl.getBoundingClientRect(), rad = parseFloat(getComputedStyle(zoneEl).borderTopLeftRadius) || 0; zone = r; }
      bx.clearRect(0, 0, back.width, back.height);
      fx.save(); bx.save();
      if (zone) { fx.beginPath(); fx.roundRect(zone.left * dpr, zone.top * dpr, zone.width * dpr, zone.height * dpr, 14 * dpr); fx.clip(); bx.beginPath(); bx.roundRect(zone.left * BS, zone.top * BS, zone.width * BS, zone.height * BS, 14 * BS); bx.clip(); }
      fx.fillStyle = dark ? '#ffffff' : '#0a0a0a';
      for (const [k, c] of cells) {
        c.l -= dt / LIFE; if (c.l <= 0) { cells.delete(k); continue; }
        fx.globalAlpha = c.l * (dark ? .4 : .3) * (.7 + .3 * Math.sin(t * .011 + c.x * .9 + c.y * 1.3));
        fx.fillRect(c.x * CELL * dpr, c.y * CELL * dpr, DOT * dpr, DOT * dpr);
      }
      fx.fillStyle = '#c4161c';
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i], q = (t - r.t0) / 750; if (q >= 1) { rings.splice(i, 1); continue; }
        const rad = 6 + ease(q) * 95, steps = Math.max(12, Math.round(2 * Math.PI * rad / CELL));
        fx.globalAlpha = (1 - q) * .6;
        for (let k = 0; k < steps; k++) {
          const v = Math.sin(k * 12.9898 + r.s) * 43758.5453; if (v - Math.floor(v) < .3) continue;
          const a = k / steps * Math.PI * 2;
          fx.fillRect(Math.round((r.x + Math.cos(a) * rad) / CELL) * CELL * dpr, Math.round((r.y + Math.sin(a) * rad) / CELL) * CELL * dpr, DOT * dpr, DOT * dpr);
        }
      }
      fx.globalAlpha = 1;
      bx.clearRect(0, 0, back.width, back.height);
      for (let i = blobs.length - 1; i >= 0; i--) {
        const o = blobs[i], k = dt / 16.7;
        o.x += o.vx * k; o.y += o.vy * k; o.vx *= Math.pow(.93, k); o.vy *= Math.pow(.93, k); o.r += 1.8 * k; o.l -= dt / 1100;
        if (o.l <= 0) { blobs.splice(i, 1); continue; }
        const g = bx.createRadialGradient(o.x * BS, o.y * BS, 0, o.x * BS, o.y * BS, o.r * BS);
        g.addColorStop(0, `rgba(232,226,212,${(o.l * o.l * .55).toFixed(3)})`); g.addColorStop(1, 'rgba(232,226,212,0)');
        bx.fillStyle = g; bx.beginPath(); bx.arc(o.x * BS, o.y * BS, o.r * BS, 0, 7); bx.fill();
      }
      fx.restore(); bx.restore();
      const moving = aim && emit && Math.hypot(aim.x - emit.x, aim.y - emit.y) > .5;
      if (cells.size || blobs.length || rings.length || moving) requestAnimationFrame(frame); else { running = false; last = 0; }
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const card = e.target.closest && e.target.closest(CARDS);
      if (!card) { aim = emit = null; return; }
      if (card !== zoneEl) { zoneEl = card; emit = null; }
      aim = { x: e.clientX, y: e.clientY }; if (!emit) emit = { ...aim }; moved = performance.now();
      dark = !!card.closest('.dark');
      kick();
    }, { passive: true });
    addEventListener('scroll', () => { if (emit) { emit = { ...emit }; } }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { aim = emit = null; });
    addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button || !(e.target.closest && e.target.closest(CARDS))) return;
      rings.push({ x: e.clientX, y: e.clientY, t0: performance.now(), s: Math.random() * 99 });
      seed(e.clientX, e.clientY, 36, 34); kick();
    });
  })();

  /* Reveals */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  site.observe = el => io.observe(el);
  $$('.rv').forEach(site.observe);

  /* Magnetic elements */
  $$('[data-magnet]').forEach(m => {
    m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width/2)*.3}px, ${(e.clientY - r.top - r.height/2)*.3}px)`; });
    m.addEventListener('mouseleave', () => m.style.transform = '');
  });

  /* Work cards: each one plays a short story — scenes with slow camera moves + a line timeline */
  const CROPS = [['50% 0%','50% 30%',1.05,1.18],['15% 25%','35% 45%',1.7,1.85],['85% 70%','65% 55%',1.9,1.7],['50% 100%','50% 70%',1.2,1.05]];
  const MOVES = [['0%','-3%',1.04,1],['-2%','2%',1.12,1.04],['2%','-2%',1.04,1.12],['0%','3%',1.08,1]];
  site.card = (w, i) => {
    const href = w.href || (w.slug ? `case.html?p=${w.slug}` : null);
    const tag = href ? 'a' : 'div';
    const attrs = href ? `href="${href}" data-go="${w.name}" data-cursor="${t('View')}"` : `data-cursor="${t('Soon')}" data-glass`;
    const pal = ['p-sky','p-peach','p-lilac','p-mint','p-butter','p-rose'][i % 6];
    const imgs = w.shots || [w.img, w.img, w.img];
    const scenes = imgs.map((src, k) => {
      const c = w.shots ? MOVES[k % 4] : CROPS[k % 4];
      const style = w.shots ? `--tx0:${c[0]};--tx1:${c[1]};--z0:${c[2]};--z1:${c[3]}` : `--p0:${c[0]};--p1:${c[1]};--z0:${c[2]};--z1:${c[3]}`;
      return `<div class="scene${k ? '' : ' on'}${w.shots ? '' : ' crop'}" style="${style}"><img src="${src}" alt="${k ? '' : w.name}" loading="lazy" decoding="async"></div>`;
    }).join('');
    const bars = imgs.map((_, k) => `<button class="bar-t" aria-label="Scene ${k + 1}"><i></i></button>`).join('');
    const brand = w.logo ? `<img src="${w.logo}" alt="">` : '<span class="rball"></span>';
    return `<${tag} class="card story rv ${pal}" data-cat="${w.cat}" data-i="${i}" ${attrs}>
      <div class="stage">
        ${scenes}
        <div class="cap"><span class="mono"><i></i>${t(w.label)}</span><b>${w.name}</b></div>
        <span class="count mono"><span class="cur">01</span> / ${String(imgs.length).padStart(2, '0')}</span>
        <div class="bars">${bars}</div>
      </div>
      <div class="meta2">
        <div class="r1"><span class="brand">${brand}<b>${w.name}</b></span><span class="mono">${w.year || t('Concept')}</span></div>
        <h4 class="ttl">${t(w.title || w.name)}</h4>
        <p class="dsc">${t(w.desc || w.label || '')}</p>
        ${href
          ? `<div class="r2 cta"><span class="read">${w.lock ? '<svg class="lk" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>' + t('Open case study') : t('Read the case study')}<i aria-hidden="true">→</i></span>${w.lock ? `<span class="mono">${t('Password protected')}</span>` : ''}</div>`
          : `<div class="r2"><span class="mono">${t('Case study soon')}</span><span class="go">${t('↗')}</span></div>`}
      </div>
    </${tag}>`;
  };

  /* Buttons: label flips on hover, like the top bar links */
  site.flip = root => (root || document).querySelectorAll('.btn, .pill').forEach(el => {
    if (el.querySelector('.roll')) return;
    const nodes = [...el.childNodes].filter(n => !(n.classList && (n.classList.contains('ar') || n.classList.contains('live'))));
    const label = nodes.map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
    if (!label) return;
    const r = document.createElement('span'); r.className = 'roll';
    r.innerHTML = `<span data-t="${label}">${label}</span>`;
    el.insertBefore(r, nodes[0] || null); nodes.forEach(n => n.remove());
  });
  site.flip();

  /* Story controller: autoplay in view, hover scrubs by x position, bars jump */
  const DUR = 3400;
  site.stories = root => (root || document).querySelectorAll('.story').forEach(card => {
    if (card._story) return;
    const stage = card.querySelector('.stage'), scenes = [...card.querySelectorAll('.scene')], bars = [...card.querySelectorAll('.bar-t i')], cur = card.querySelector('.count .cur');
    const st = card._story = { i: 0, t: 0, inView: false, hover: false };
    const show = n => {
      st.i = (n + scenes.length) % scenes.length; st.t = 0;
      scenes.forEach((sc, k) => { const on = k === st.i; if (on && !sc.classList.contains('on')) { sc.classList.remove('on'); void sc.offsetWidth; } sc.classList.toggle('on', on); });
      card.classList.toggle('first', st.i === 0);
      cur.textContent = String(st.i + 1).padStart(2, '0');
      bars.forEach((b, k) => b.style.width = k < st.i ? '100%' : '0%');
    };
    show(0);
    new IntersectionObserver(es => { st.inView = es[0].isIntersecting; }, { threshold: .35 }).observe(card);
    const pre = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; pre.disconnect();
      card.querySelectorAll('.scene img').forEach(im => { im.loading = 'eager'; im.decode && im.decode().catch(() => {}); }); }, { rootMargin: '600px 0px' });
    pre.observe(card);
    stage.addEventListener('mousemove', e => {
      st.hover = true; card.classList.add('scrub');
      const r = stage.getBoundingClientRect(), n = Math.min(scenes.length - 1, Math.floor((e.clientX - r.left) / r.width * scenes.length));
      if (n !== st.i) show(n);
      bars[st.i].style.width = '100%';
    });
    stage.addEventListener('mouseleave', () => { st.hover = false; card.classList.remove('scrub'); st.t = 0; bars[st.i].style.width = '0%'; });
    card.querySelectorAll('.bar-t').forEach((b, k) => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); show(k); }));
    let last = performance.now();
    site.raf.push(t => {
      const dt = Math.min(64, t - last); last = t;
      if (reduce || st.hover || !st.inView || document.hidden) return;
      st.t += dt;
      bars[st.i].style.width = Math.min(100, st.t / DUR * 100) + '%';
      if (st.t >= DUR) show(st.i + 1);
    });
  });

  /* Floating CTA dock: shows after the hero, hides over the footer */
  const dock = $('#dock');
  if (dock) site.raf.push(() => {
    const f = $('.dark'), past = scrollY > innerHeight * .7, atFoot = f && f.getBoundingClientRect().top < innerHeight * .8;
    dock.classList.toggle('on', past && !atFoot);
  });

  /* Footer reveal: the white page slides up off a footer that stays still underneath.
     The footer's contents are held in place while its top edge rises; once it is fully uncovered it scrolls normally. */
  const foot = $('footer.dark');
  if (foot && !reduce) site.raf.push(() => {
    const r = foot.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) { foot.style.setProperty('--fy', '0px'); return; }
    const span = Math.min(r.height, innerHeight);           // how far the white sheet travels to uncover it
    const hold = clamp(r.top - (innerHeight - span), 0, span); // > 0 while the sheet still covers part of it
    foot.style.setProperty('--fy', (-hold).toFixed(1) + 'px');
  });

  /* Parallax on [data-par] images */
  site.raf.push(() => {
    if (reduce) return;
    $$('[data-par]').forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      img.style.transform = `translateY(${((r.top + r.height/2 - innerHeight/2) / innerHeight) * -5}%)`;
    });
  });
})();

/* Services interactive list: highlight a row, glide the preview to it */
(() => {
  const list = document.querySelector('.sx-list'); if (!list) return;
  const pv = document.querySelector('.sx-pv'), fr = pv.querySelector('.sx-fr'), imgs = [...fr.children], cap = pv.querySelector('.sx-cap b');
  const rows = [...list.querySelectorAll('.sx-row')];
  const fine = matchMedia('(hover:hover) and (min-width:901px)');
  const pick = row => {
    rows.forEach(r => r.classList.toggle('on', r === row));
    const i = +row.dataset.i; imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    cap.textContent = row.dataset.cap;
    const fh = fr.offsetHeight, max = Math.max(0, list.offsetHeight - fh - 32);
    const y = Math.min(max, Math.max(0, row.offsetTop + row.offsetHeight / 2 - fh / 2));
    pv.style.setProperty('--y', y + 'px'); pv.style.setProperty('--fh', fh + 'px');
  };
  rows.forEach(r => { r.addEventListener('mouseenter', () => fine.matches && pick(r)); r.addEventListener('focus', () => pick(r)); });
  list.addEventListener('mouseleave', () => rows.forEach(r => r.classList.remove('on')));
  const first = () => fine.matches && (pv.style.setProperty('--fh', fr.offsetHeight + 'px'));
  addEventListener('resize', first); first();
})();

/* Easter egg: "Howzat!" — type howzat anywhere, or click the hero ball three times */
(() => {
  const rtl = document.documentElement.dir === 'rtl';
  const txt = rtl ? { k: 'آوت', s: 'أمسكت بها. وجدت مفاجأة مخفية', c: 'هل نتحدث؟' }
                  : { k: 'Out', s: 'Caught by curiosity. You found a hidden easter egg', c: "Let's talk" };
  let busy = false;
  const appeal = () => {
    if (busy) return; busy = true;
    const o = document.createElement('div');
    o.className = 'howz'; o.setAttribute('role', 'status');
    o.innerHTML = `<div class="howz-in"><span class="mono howz-k"><i></i>${txt.k}</span><b class="howz-t">Howzat<span>!</span></b><span class="howz-s">${txt.s}</span><a class="mono howz-c" href="${document.getElementById('contact') ? '#contact' : './#contact'}">${txt.c} ${rtl ? '←' : '→'}</a></div>`;
    document.body.appendChild(o);
    requestAnimationFrame(() => o.classList.add('on'));
    const close = () => { o.classList.remove('on'); setTimeout(() => { o.remove(); busy = false; }, 500); };
    const t = setTimeout(close, 3600);
    o.addEventListener('click', e => {
      clearTimeout(t); close();
      const a = e.target.closest('.howz-c'); if (!a) return;
      const el = a.getAttribute('href').startsWith('#') && document.querySelector(a.getAttribute('href'));
      if (el) { e.preventDefault(); (window.site && site.scrollTo) ? site.scrollTo(el) : el.scrollIntoView(); }
    });
  };
  window.howzat = appeal;

  // Typed: h-o-w-z-a-t, outside form fields
  let buf = '';
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    buf = (buf + e.key.toLowerCase()).slice(-6);
    if (buf === 'howzat') { buf = ''; appeal(); }
  });

  // Three quick clicks on the hero ball (it ignores the pointer, so hit-test its circle)
  const ball = document.getElementById('ballCanvas'), wrap = document.getElementById('ball');
  if (ball && wrap) {
    let hits = [];
    addEventListener('pointerdown', e => {
      if (e.target.closest('a, button, input, textarea, select')) return;
      const r = ball.getBoundingClientRect(); if (!r.width || +getComputedStyle(wrap).opacity < .2) return;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = Math.min(r.width, r.height) * .42;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) > rad) return;
      const now = performance.now(); hits = hits.filter(t => now - t < 1400); hits.push(now);
      if (hits.length >= 3) { hits = []; appeal(); }
    });
  }

  // A hint for the curious who open the console
  console.log('%cHowzat?', 'font:600 28px sans-serif;color:#c4161c', '\nType "howzat" anywhere on the site, or click the ball three times.');
})();
