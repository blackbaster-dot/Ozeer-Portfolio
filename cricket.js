/* Original pixel cricket mini game. Runs full page on 404.html and inline in the home page's Drinks break.
   Markup: an element with data-cricket (add data-inline inside a longer page) holding a 320x96 canvas and [data-k=runs|over|best|msg]. */
window.ozCricket = (root, inline) => {
  /* ---------- setup ---------- */
  const cv = root.querySelector('canvas'), cx = cv.getContext('2d');
  const W = 320, H = 96, GROUND = 80;
  const $ = k => root.querySelector('[data-k="' + k + '"]');
  const ui = { runs:$('runs'), over:$('over'), best:$('best'), msg:$('msg'), game:root };
  const C = { ink:'#2a2a2a', soft:'#b9b9b3', faint:'#d9d9d3', kit:'#d8322f', kitD:'#a8201e', skin:'#f1c9a0', skinD:'#d9a77c',
              white:'#ffffff', grille:'#3a3a3a', bat:'#e8cf96', batD:'#b8955a', grip:'#2a2a2a', ball:'#ffffff' };
  const px = (x, y, w = 1, h = 1, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  const line = (x0, y0, x1, y1, c, t = 1) => { // pixel line (Bresenham), t = thickness
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { px(x0, y0, t, t, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  let best = +(localStorage.getItem('ozeer404best') || 0);
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  ui.best.textContent = pad(best);

  /* ---------- batsman (original pixel figure, drawn from shapes) ---------- */
  const BX = 50;                      // batsman's front-foot x
  const SW = 300;                     // swing duration, ms
  const DEG = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t;
  function swingPose(t) {             // t: 0..1 of the swing, or -1 when idle (y is measured up from the ground)
    const G = GROUND;
    if (t < 0) return { a: 100, hx: BX + 1, hy: G - 21 };
    if (t < .22) { const k = t / .22;            return { a: lerp(100, 215, k), hx: lerp(BX + 1, BX - 6, k), hy: lerp(G - 21, G - 36, k) }; }
    if (t < .6)  { const k = (t - .22) / .38;    return { a: lerp(215, 5, k),   hx: lerp(BX - 6, BX + 4, k), hy: lerp(G - 36, G - 18, Math.sin(k * Math.PI / 2)) }; }
    const k = (t - .6) / .4;                     return { a: lerp(5, -95, k),   hx: lerp(BX + 4, BX - 2, k), hy: lerp(G - 18, G - 37, k) };
  }
  const BAT = 19;
  function batSeg(p) { const r = p.a * DEG; return [p.hx, p.hy, p.hx + Math.cos(r) * BAT, p.hy + Math.sin(r) * BAT]; }

  function drawBatsman(pose, hit) {
    const g = GROUND, x = BX;
    // legs: back leg (left), front leg (right) with pad
    px(x - 13, g - 20, 4, 18, C.kit); px(x - 13, g - 20, 1, 18, C.kitD);
    px(x - 3, g - 20, 4, 18, C.kit);  px(x - 3, g - 13, 4, 11, C.white); px(x - 3, g - 13, 4, 1, C.faint); px(x - 3, g - 9, 4, 1, C.faint); px(x - 3, g - 5, 4, 1, C.faint);
    // shoes
    px(x - 15, g - 2, 7, 2, C.white); px(x - 15, g - 1, 7, 1, C.soft);
    px(x - 4, g - 2, 8, 2, C.white);  px(x - 4, g - 1, 8, 1, C.soft);
    // torso (leaning forward a touch)
    px(x - 13, g - 40, 13, 21, C.kit); px(x - 13, g - 40, 3, 21, C.kitD); px(x - 1, g - 37, 2, 16, C.kit);
    px(x - 9, g - 40, 6, 2, C.kitD);    // collar shade
    // head + helmet + grille
    px(x - 9, g - 47, 8, 8, C.skin); px(x - 9, g - 42, 2, 2, C.skinD);
    px(x - 12, g - 54, 12, 7, C.kit); px(x - 12, g - 54, 12, 1, C.kitD); px(x - 1, g - 49, 5, 2, C.kit); // peak
    px(x - 13, g - 49, 3, 5, C.kitD);  // back of helmet
    for (let i = 0; i < 4; i++) px(x - 1, g - 47 + i * 2, 4, 1, C.grille);
    px(x + 2, g - 47, 1, 7, C.grille); px(x - 3, g - 45, 1, 1, C.ink); // grille upright, eye
    // arms: shoulder -> hands
    const sx = x - 6, sy = g - 37;
    line(sx, sy, pose.hx, pose.hy, C.kitD, 2);
    line(sx + 1, sy + 3, (sx + pose.hx) / 2 + 1, (sy + pose.hy) / 2 + 2, C.kit, 2);
    line((sx + pose.hx) / 2, (sy + pose.hy) / 2, pose.hx, pose.hy, C.skin, 2);
    // bat: grip then blade
    const [x0, y0, x1, y1] = batSeg(pose), r = pose.a * DEG;
    const gx = x0 + Math.cos(r) * 5, gy = y0 + Math.sin(r) * 5;
    line(x0, y0, gx, gy, C.grip, 2);
    line(gx, gy, x1, y1, hit ? '#fff3c7' : C.bat, 3);
    line(gx + Math.cos(r + Math.PI / 2), gy + Math.sin(r + Math.PI / 2), x1 + Math.cos(r + Math.PI / 2), y1 + Math.sin(r + Math.PI / 2), C.batD, 1);
    // gloves on top of grip
    px(pose.hx - 1, pose.hy - 1, 3, 3, C.white);
  }

  /* ---------- stumps ---------- */
  const SX = 26;
  let stumps = null; // when bowled: flying bails + leaning stumps
  function drawStumps() {
    const g = GROUND;
    if (!stumps) {
      for (let i = 0; i < 3; i++) px(SX + i * 3, g - 22, 2, 22, i === 1 ? '#e9e2cf' : '#efe8d6'), px(SX + i * 3, g - 22, 1, 22, '#cfc6ad');
      px(SX - 1, g - 23, 4, 1, C.ink); px(SX + 4, g - 23, 4, 1, C.ink);
      return;
    }
    stumps.lean = Math.min(stumps.lean + .9, 26);
    for (let i = 0; i < 3; i++) { const a = (-90 - stumps.lean * (i - .5) * .6) * DEG; line(SX + i * 3, g - 1, SX + i * 3 + Math.cos(a) * 21, g - 1 + Math.sin(a) * 21, '#e2dac4', 2); }
    stumps.bails.forEach(b => { b.vy += .12; b.x += b.vx; b.y += b.vy; b.r += b.vr; if (b.y > g - 1) { b.y = g - 1; b.vy *= -.35; b.vx *= .6; }
      line(b.x - Math.cos(b.r) * 2, b.y - Math.sin(b.r) * 2, b.x + Math.cos(b.r) * 2, b.y + Math.sin(b.r) * 2, C.ink); });
  }

  /* ---------- scenery ---------- */
  const specks = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: GROUND + 3 + Math.random() * 16, w: 1 + (Math.random() * 3 | 0) }));
  function floodlight(x) { line(x, 12, x, GROUND - 46, C.faint); px(x - 4, 6, 9, 6, C.faint); for (let i = 0; i < 3; i++) px(x - 3 + i * 3, 7, 2, 2, '#ecece6'); }
  function drawScene() {
    cx.fillStyle = '#f7f7f5'; cx.fillRect(0, 0, W, H);
    floodlight(232); floodlight(296);
    // a row of pixel crowd far back
    for (let i = 0; i < 70; i++) { const x = 150 + i * 2.4; px(x, GROUND - 46 + ((i * 7) % 3), 2, 2, i % 5 ? '#e6e6e0' : '#efc9c6'); }
    px(144, GROUND - 43, W - 144, 1, C.faint);
    // ground line + specks + crease + pitch marks
    px(0, GROUND, W, 1, C.ink);
    specks.forEach(s => px(s.x, s.y, s.w, 1, C.soft));
    px(BX + 9, GROUND - 1, 1, 2, C.soft); px(SX + 3, GROUND + 1, 18, 1, C.soft); // popping crease
  }

  /* ---------- game state ---------- */
  let state = 'ready', runs = 0, balls = 0, swingT = -1, swingAt = 0, ball = null, nextAt = 0, pops = [], shake = 0, hitFlash = 0, last = 0;
  const speed = () => 2 + Math.min(2, Math.floor(balls / 6) * .24); // px per frame at 60fps

  function newBall(now) {
    const r = Math.random(), lvl = Math.floor(balls / 6);
    const type = r < Math.min(.12 + lvl * .03, .28) ? 'bouncer' : r < Math.min(.2 + lvl * .04, .4) ? 'yorker' : 'good';
    const pitchX = type === 'yorker' ? BX + 12 + Math.random() * 6 : type === 'bouncer' ? 180 + Math.random() * 30 : 125 + Math.random() * 50;
    const v = speed() * (type === 'bouncer' ? 1.15 : .9 + Math.random() * .25);
    const lift = type === 'bouncer' ? 38 + Math.random() * 6 : type === 'yorker' ? 0 : 10 + Math.random() * 10;
    ball = { x: W + 6, y: GROUND - 52, x0: W + 6, y0: GROUND - 52, pitchX, v, lift, type, hit: false, vx: 0, vy: 0, spin: 0, done: false, pitched: false };
    nextAt = 0;
  }
  function ballPath(b) { // position from x, before and after pitching
    if (b.x > b.pitchX) { const u = (b.x0 - b.x) / (b.x0 - b.pitchX); return b.y0 + (GROUND - 2 - b.y0) * u * u; }
    if (!b.pitched) { b.pitched = true; for (let i = 0; i < 4; i++) pops.push({ x: b.x, y: GROUND - 1, vx: (Math.random() - .5) * .8, vy: -Math.random() * .8, life: 22, dust: true }); }
    const span = b.pitchX - (SX - 30), u = (b.pitchX - b.x) / span;
    return GROUND - 2 - b.lift * Math.sin(Math.min(u, 1) * Math.PI);
  }

  function swing() {
    if (state === 'ready' || state === 'out') { start(); return; }
    if (swingT >= 0) return; // already swinging
    swingT = 0; swingAt = performance.now(); window.ozSound?.play('swish');
  }
  function start() {
    state = 'play'; runs = 0; balls = 0; ball = null; stumps = null; pops = []; swingT = -1; nextAt = performance.now() + 700;
    ui.msg.className = 'msg'; ui.msg.innerHTML = ''; render();
  }
  function score(n, label) {
    window.ozSound?.play('tock', n >= 4 ? 1.3 : .8); if (n === 6) setTimeout(() => window.ozSound?.play('cheer'), 120);
    runs += n; pops.push({ x: BX + 22, y: GROUND - 56, vx: 0, vy: -.25, life: 70, text: label });
  }
  function out(how) {
    state = 'out'; shake = 8; window.ozSound?.play(/Caught/.test(how) ? 'tock' : 'stumps');
    if (runs > best) { best = runs; localStorage.setItem('ozeer404best', best); }
    ui.best.textContent = pad(best);
    ui.msg.className = 'msg out';
    ui.msg.innerHTML = `<strong>${how} — ${runs} run${runs === 1 ? '' : 's'}</strong><span class="mono">Space or tap to bat again</span>`;
  }
  function endBall() { balls++; ball = null; nextAt = performance.now() + 650 + Math.random() * 500; render(); }
  function render() { ui.runs.textContent = pad(runs); ui.over.textContent = Math.floor(balls / 6) + '.' + (balls % 6); }

  // contact test: ball near the bat blade while the bat is coming through
  function contact(b, pose) {
    if (swingT < .3 || swingT > .9) return false;
    const [x0, y0, x1, y1] = batSeg(pose), r = pose.a * DEG, gx = x0 + Math.cos(r) * 5, gy = y0 + Math.sin(r) * 5;
    const dx = x1 - gx, dy = y1 - gy, t = Math.max(0, Math.min(1, ((b.x - gx) * dx + (b.y - gy) * dy) / (dx * dx + dy * dy)));
    const ex = gx + dx * t - b.x, ey = gy + dy * t - b.y;
    return ex * ex + ey * ey < 4.5 * 4.5;
  }

  /* ---------- loop ---------- */
  function frame(now) {
    // Inside a longer page the game pauses while it is off screen, so no balls are bowled (or heard) out of sight
    if (inline) {
      const r = root.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (v < r.height * .35) { if (last) { const gap = now - last; if (nextAt) nextAt += gap; if (swingT >= 0) swingAt += gap; } last = now; requestAnimationFrame(frame); return; }
    }
    const dt = Math.min(2.5, (now - (last || now)) / (1000 / 60)); last = now;
    if (swingT >= 0) { swingT = (now - swingAt) / SW; if (swingT > 1) swingT = -1; }
    const pose = swingPose(swingT);

    if (state === 'play') {
      if (!ball && nextAt && now > nextAt) newBall(now);
      const b = ball;
      if (b && !b.hit) {
        b.x -= b.v * dt; b.y = ballPath(b); b.spin += .3 * dt;
        if (!b.done && contact(b, pose)) {
          b.hit = true; hitFlash = 6;
          if (b.type === 'bouncer') { b.vx = .6; b.vy = -3.2; out('Caught behind'); b.vx = -.4; }
          else {
            const k = Math.abs(swingT - .52);                       // 0 = perfect timing
            const n = k < .06 ? 6 : k < .13 ? 4 : k < .2 ? 2 : 1;
            b.vx = n === 6 ? 4.2 : n === 4 ? 4.6 : 2.2; b.vy = n === 6 ? -3.4 : n === 4 ? -.6 : -1.4;
            score(n, n === 6 ? 'SIX!' : n === 4 ? 'FOUR' : '+' + n);
          }
        } else if (!b.done && b.x < SX + 8 && b.x > SX - 2) {
          if (b.y > GROUND - 24) { // into the stumps
            b.done = true; b.v *= .35;
            stumps = { lean: 0, bails: [{ x: SX + 1, y: GROUND - 23, vx: -1.1, vy: -2.4, r: 0, vr: .3 }, { x: SX + 6, y: GROUND - 23, vx: -.4, vy: -3, r: 0, vr: -.25 }] };
            out(b.type === 'yorker' ? 'Yorked' : 'Bowled');
          } else if (!b.left) { b.left = true; pops.push({ x: BX + 16, y: GROUND - 58, vx: 0, vy: -.2, life: 55, text: 'Well left' }); }
        }
        if (b.x < -10 && state === 'play') endBall();
      } else if (b && b.hit) {
        b.vy += .08 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += .5 * dt;
        if (b.y > GROUND - 2 && b.vy > 0) { b.y = GROUND - 2; b.vy *= -.45; b.vx *= .8; }
        if (!b.hitAt) b.hitAt = now;
        if ((b.x > W + 10 || b.y < -20 || b.x < -10 || now - b.hitAt > 1800) && state === 'play') endBall();
        else if (state === 'out' && b.y >= GROUND - 2 && Math.abs(b.vy) < .3) b.vx *= .9;
      }
    } else if (state === 'out' && ball) {
      const b = ball;
      if (b.hit) { b.vy += .08 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > GROUND - 2) { b.y = GROUND - 2; b.vy *= -.4; b.vx *= .7; } }
      else { b.x -= b.v * dt; b.y = Math.min(GROUND - 2, b.y + .6 * dt); if (b.x < -10) ball = null; }
    }

    // draw
    cx.save();
    if (shake > 0) { cx.translate(Math.round((Math.random() - .5) * shake * .5), 0); shake -= .5; }
    drawScene();
    drawStumps();
    drawBatsman(pose, hitFlash-- > 0);
    if (ball) { // shadow, then ball with seam
      const b = ball, sh = Math.max(1, 4 - (GROUND - b.y) / 14);
      if (b.y < GROUND - 3) px(b.x - sh / 2, GROUND, sh, 1, C.soft);
      px(b.x - 2, b.y - 2, 4, 4, C.ink); px(b.x - 1, b.y - 3, 2, 6, C.ink); px(b.x - 3, b.y - 1, 6, 2, C.ink);
      px(b.x - 1, b.y - 2, 2, 4, C.ball); px(b.x - 2, b.y - 1, 4, 2, C.ball);
      px(b.x + (Math.sin(b.spin) > 0 ? 0 : -1), b.y - 2, 1, 4, '#d8322f');
    }
    pops = pops.filter(p => p.life-- > 0);
    pops.forEach(p => { p.x += p.vx; p.y += p.vy;
      if (p.dust) px(p.x, p.y, 1, 1, C.soft);
      else { cx.fillStyle = p.text === 'SIX!' ? C.kit : C.ink; cx.globalAlpha = Math.min(1, p.life / 20); cx.font = '8px "JetBrains Mono", monospace'; cx.fillText(p.text, Math.round(p.x), Math.round(p.y)); cx.globalAlpha = 1; } });
    cx.restore();
    render();
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  // On its own page every Space bats. Inside a longer page it bats only while the game is mostly on screen,
  // so Space still scrolls everywhere else.
  const inView = () => { if (!inline) return true; const r = root.getBoundingClientRect(), v = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return v > r.height * .6; };
  addEventListener('keydown', e => {
    if (!(e.code === 'Space' || e.code === 'ArrowUp' || (e.code === 'Enter' && !inline))) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target; if (t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
    if (e.code === 'Enter' && t.tagName === 'A') return;
    if (!inView()) return;
    e.preventDefault(); e.stopPropagation(); if (!e.repeat) swing();
  }, true);
  ui.game.addEventListener('pointerdown', e => { e.preventDefault(); swing(); });
  window.__cricket = { swing, start, pose: () => batSeg(swingPose(swingT)), get s() { return { state, runs, balls, ball, swingT, best }; } }; // for testing
  requestAnimationFrame(frame);
};
document.querySelectorAll('[data-cricket]').forEach(el => window.ozCricket(el, el.hasAttribute('data-inline')));
