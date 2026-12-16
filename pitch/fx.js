/* Page transitions and optional sound, shared by every page.
   Transition: a dark pitch wipes up, a red ball rolls across it, the next page's name shows, then it all lifts away.
   Sound: synthesised in the browser (no audio files), off until the visitor turns it on. Load this in <head>. */
(() => {
  const D = document, H = D.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const embed = /[?&]embed/.test(location.search);
  const ar = () => H.lang === 'ar';
  const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };

  /* ---------- arriving through a wipe? cover the page before first paint ---------- */
  let arriving = null;
  try { arriving = sessionStorage.getItem('ozWipe'); sessionStorage.removeItem('ozWipe'); } catch (_) {}
  if (arriving !== null && !reduce && !embed) H.classList.add('via-wipe');

  const css = `
  html.via-wipe:not(.wipe-ready)::before { content:""; position:fixed; inset:0; background:#0b0b0b; z-index:2147483646; }
  html.via-wipe .loader, html.via-wipe .curtain { display:none !important; }
  .wipe { position:fixed; inset:0; z-index:2147483647; background:#0b0b0b; color:#f4f4f1; pointer-events:none; transform:translateY(101%); display:grid; grid-template-rows:auto 1fr auto; padding:1.25rem clamp(1.25rem,3vw,2.5rem); font-family:"Bricolage Grotesque","Inter Tight",system-ui,sans-serif; }
  .wipe.cover { transform:none; }
  .wipe.in { transition:transform .62s cubic-bezier(.76,0,.24,1); transform:none; }
  .wipe.out { transition:transform .78s cubic-bezier(.76,0,.24,1); transform:translateY(-101%); }
  .wipe-top { display:flex; justify-content:space-between; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:.68rem; letter-spacing:.06em; text-transform:uppercase; color:#8a8a86; }
  .wipe-pitch { position:relative; align-self:center; height:clamp(120px,24vh,220px); margin:0 calc(-1 * clamp(1.25rem,3vw,2.5rem));
    background:repeating-linear-gradient(90deg,#151514 0 8vw,#181817 8vw 16vw); border-block:1px solid #222220; }
  .wipe-pitch i { position:absolute; top:0; bottom:0; width:2px; background:#e9e9e4; opacity:.85; }
  .wipe-pitch i:nth-child(1) { left:14%; } .wipe-pitch i:nth-child(2) { right:14%; }
  .wipe-pitch b { position:absolute; left:14%; right:14%; top:50%; height:1px; background:#2a2a28; }
  .wipe-ball { position:absolute; left:0; top:50%; width:46px; height:46px; margin:-23px 0 0 -23px; border-radius:50%;
    background:radial-gradient(circle at 35% 30%,#e8585c,#c4161c 45%,#5e060a); box-shadow:inset -5px -6px 12px rgba(0,0,0,.35); transform:translateX(-8vw); }
  .wipe-ball::after { content:""; position:absolute; inset:3px 18px; border-left:2px dashed rgba(255,240,235,.75); border-right:2px dashed rgba(255,240,235,.75); border-radius:50%; }
  .wipe.in .wipe-ball { transition:transform .72s cubic-bezier(.3,.7,.3,1); transform:translateX(50vw) rotate(540deg); }
  .wipe.cover .wipe-ball { transform:translateX(50vw) rotate(540deg); }
  .wipe.out .wipe-ball { transition:transform .8s cubic-bezier(.6,0,.4,1); transform:translateX(112vw) rotate(1260deg); }
  .wipe-t { font-weight:500; font-size:clamp(2.4rem,8vw,7rem); letter-spacing:-.05em; line-height:.92; overflow:hidden; }
  .wipe-t span { display:inline-block; transform:translateY(105%); }
  .wipe.in .wipe-t span { transition:transform .6s .18s cubic-bezier(.22,1,.36,1); transform:none; }
  .wipe.cover .wipe-t span, .wipe.out .wipe-t span { transform:none; }
  [dir="rtl"] .wipe-ball { left:auto; right:0; margin:-23px -23px 0 0; transform:translateX(8vw); }
  [dir="rtl"] .wipe.in .wipe-ball, [dir="rtl"] .wipe.cover .wipe-ball { transform:translateX(-50vw) rotate(-540deg); }
  [dir="rtl"] .wipe.out .wipe-ball { transform:translateX(-112vw) rotate(-1260deg); }

  .snd { display:inline-flex; align-items:center; gap:.45rem; font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; text-transform:inherit; letter-spacing:inherit; }
  .snd .eq { display:inline-flex; align-items:flex-end; gap:2px; height:10px; }
  .snd .eq i { width:2px; height:3px; background:currentColor; border-radius:1px; }
  .snd.on .eq i { animation:ozEq .9s ease-in-out infinite; }
  .snd.on .eq i:nth-child(2) { animation-delay:-.3s; } .snd.on .eq i:nth-child(3) { animation-delay:-.6s; } .snd.on .eq i:nth-child(4) { animation-delay:-.15s; }
  @keyframes ozEq { 0%,100% { height:3px; } 50% { height:10px; } }
  .snd.dock-snd { width:40px; height:40px; justify-content:center; border-radius:99px; display:none; }
  .snd.dock-snd .l { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
  .snd.float-snd { position:fixed; right:1rem; bottom:1rem; z-index:90; font-family:"JetBrains Mono",ui-monospace,monospace; font-size:.66rem; letter-spacing:.06em; text-transform:uppercase; background:rgba(255,255,255,.88); -webkit-backdrop-filter:blur(12px); backdrop-filter:blur(12px); border:1px solid rgba(10,10,10,.08); border-radius:99px; padding:.6rem .85rem; }
  @media (max-width:900px) { .snd.dock-snd { display:inline-flex; } }
  @media (prefers-reduced-motion:reduce) { .snd.on .eq i { animation:none; height:8px; } }`;
  const st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);

  /* ---------- sound ---------- */
  const KEY = 'ozeerSound';
  let on = store.get(KEY) === '1', ac = null, master = null;
  const ctx = () => {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const noise = dur => { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; };
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); };
  const tone = (type, f0, f1, t, a, peak, dec) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + a + dec); env(g, t, a, peak, dec); o.connect(g).connect(master); o.start(t); o.stop(t + a + dec + .02); };
  const hiss = (dur, type, f, q, t, a, peak, dec, sweep) => { const n = noise(dur), fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (q) fl.Q.value = q; if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, t + dur * .8); env(g, t, a, peak, dec); n.connect(fl).connect(g).connect(master); n.start(t); return fl; };
  const S = {
    tock(v = 1) { const t = ac.currentTime; tone('triangle', 1150, 420, t, .002, .42 * v, .08); hiss(.05, 'bandpass', 2400, 1.2, t, .001, .3 * v, .035); },
    tick() { const t = ac.currentTime; tone('sine', 2600, 0, t, .001, .035, .022); },
    bounce() { const t = ac.currentTime; tone('sine', 190, 70, t, .003, .4, .13); hiss(.04, 'lowpass', 900, 0, t, .001, .1, .035); },
    whoosh() { const t = ac.currentTime; hiss(.6, 'bandpass', 300, .8, t, .18, .18, .34, 2200); },
    swish() { const t = ac.currentTime; hiss(.2, 'highpass', 800, 0, t, .05, .1, .1, 3000); },
    stumps() { const t = ac.currentTime; [[0, 520], [.05, 380], [.11, 610]].forEach(([d, f]) => tone('square', f, 0, t + d, .001, .08, .07)); hiss(.3, 'bandpass', 1500, 0, t, .002, .16, .25); },
    cheer() { const t = ac.currentTime, fl = hiss(1.8, 'bandpass', 1100, .6, t, .25, .13, 1.4); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 7; lg.gain.value = 300; l.connect(lg).connect(fl.frequency); l.start(t); l.stop(t + 1.8); }
  };
  const play = (name, ...a) => { if (!on || !S[name] || !ctx()) return; try { S[name](...a); } catch (_) {} };
  window.ozSound = { play, get on() { return on; } };

  const btns = [];
  const label = () => ar() ? (on ? 'الصوت يعمل' : 'الصوت متوقف') : (on ? 'Sound on' : 'Sound off');
  const paint = () => btns.forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('.l').textContent = label(); b.title = label(); });
  const setOn = v => { on = v; store.set(KEY, v ? '1' : '0'); paint(); if (v) { ctx(); play('tock'); } };
  addEventListener('storage', e => { if (e.key === KEY) { on = e.newValue === '1'; paint(); } });
  const makeBtn = cls => { const b = D.createElement('button'); b.type = 'button'; b.className = 'snd ' + cls; b.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="l"></span>'; b.dataset.snd = ''; b.addEventListener('click', () => setOn(!on)); btns.push(b); return b; };

  /* ---------- wipe ---------- */
  let wipe = null;
  const buildWipe = () => {
    wipe = D.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = `<div class="wipe-top"><span>${ar() ? 'عزير أحمد' : 'Ozeer Ahmad'}</span><span>${ar() ? 'الأوفر التالي' : 'Next over'}</span></div><div class="wipe-pitch"><i></i><i></i><b></b><span class="wipe-ball"></span></div><div class="wipe-t"><span></span></div>`;
    D.body.appendChild(wipe);
  };
  const leave = (href, title) => {
    if (reduce || embed || !wipe) { location.href = href; return; }
    try { sessionStorage.setItem('ozWipe', title || ''); } catch (_) {}
    wipe.querySelector('.wipe-t span').textContent = title || (ar() ? 'عزير أحمد' : 'Ozeer Ahmad');
    wipe.className = 'wipe'; void wipe.offsetWidth; wipe.classList.add('in');
    play('whoosh'); setTimeout(() => play('bounce'), 380);
    setTimeout(() => { location.href = href; }, 760);
  };
  window.ozLeave = leave;

  const internal = a => {
    if (!a || !a.getAttribute('href') || a.target === '_blank' || a.hasAttribute('download')) return false;
    const raw = a.getAttribute('href'); if (/^(mailto:|tel:|javascript:|#)/i.test(raw)) return false;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || /\.(pdf|png|jpe?g|webp|gif|zip)$/i.test(u.pathname)) return false;
    if (u.pathname === location.pathname && u.search === location.search) return false; // same page, maybe a hash
    return true;
  };
  const titleOf = a => {
    const head = a.querySelector('h1, h2, h3, h4, strong, .nm');
    const t = (a.dataset.go || a.getAttribute('aria-label') || (head && head.textContent) || a.textContent || '').replace(/[←→↓↑]/g, '').replace(/\s+/g, ' ').trim();
    return t.length > 42 ? t.slice(0, 40) + '…' : t;
  };

  const ready = () => {
    if (!embed) {
      buildWipe();
      /* sound toggle: top bar on desktop, the dock on phones, a small pill on pages with neither */
      const lr = D.querySelector('.bar .c4 .lr') || D.querySelector('.bar .c4'), dock = D.querySelector('.dock');
      if (lr) lr.classList.contains('lr') ? lr.prepend(makeBtn('bar-snd')) : lr.append(makeBtn('bar-snd'));
      if (dock) dock.appendChild(makeBtn('dock-snd'));
      if (!lr && !dock) D.body.appendChild(makeBtn('float-snd'));
      paint();
    }
    if (H.classList.contains('via-wipe') && wipe) {
      wipe.querySelector('.wipe-t span').textContent = arriving || (ar() ? 'عزير أحمد' : 'Ozeer Ahmad');
      wipe.className = 'wipe cover'; H.classList.add('wipe-ready');
      setTimeout(() => { wipe.className = 'wipe out'; play('tock', .8); }, 140);
      setTimeout(() => { wipe.className = 'wipe'; H.classList.remove('via-wipe'); }, 1100);
    }

    /* every internal link goes through the wipe */
    addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest('a'); if (!internal(a)) return;
      const href = a.getAttribute('href'); if (href === '#' || href === '') return; // filled in by the page's own script
      e.preventDefault(); e.stopPropagation();
      leave(a.href, titleOf(a));
    }, true);

    /* sound on clicks and a soft tick on hover */
    D.addEventListener('pointerdown', e => {
      if (e.button) return;
      const el = e.target.closest && e.target.closest('a, button, [data-magnet]');
      if (el && !el.hasAttribute('data-snd')) play('tock', .7);
    }, true);
    if (matchMedia('(hover:hover)').matches) {
      let last = 0;
      D.addEventListener('mouseover', e => {
        const el = e.target.closest && e.target.closest('.bar a, .yard, .dock a, .btn, .pill, .menu a');
        if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
        const n = performance.now(); if (n - last < 70) return; last = n; play('tick');
      });
    }

    /* the Process ball thuds as it lands on each step */
    const oc = D.getElementById('overc'); let lastThud = 0;
    if (oc) { let prev = oc.textContent; new MutationObserver(() => { const v = oc.textContent; if (v !== prev && !/^0\b/.test(v)) { const sec = oc.closest('section'), r = sec && sec.getBoundingClientRect(), n = performance.now();
        if (r && r.top <= 2 && r.bottom >= innerHeight - 2 && n - lastThud > 180) play('bounce'); lastThud = n; } prev = v; }).observe(oc, { childList: true, characterData: true, subtree: true }); }
  };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ready); else ready();

  /* back/forward cache: never come back to a covered screen */
  addEventListener('pageshow', e => { if (e.persisted && wipe) { wipe.className = 'wipe'; H.classList.remove('via-wipe'); } });
})();
