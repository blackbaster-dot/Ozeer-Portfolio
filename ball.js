// Realistic leather cricket ball, rendered with Three.js.
// The leather, seam and stitching are painted procedurally onto an
// equirectangular texture: the main seam is the equator, the quarter
// seam is a pair of meridians. Lighting uses a studio environment map
// plus a key light so the lacquer catches real highlights.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.getElementById('ball');
const canvas = document.getElementById('ballCanvas');
const state = (window.ballState = window.ballState || { tumble: 0, mx: 0, my: 0 });
// Phones get a lighter ball: smaller texture, fewer polygons, lower resolution.
const small = matchMedia('(max-width: 900px), (pointer: coarse)').matches;

/* ── Procedural textures ─────────────────────────────── */
function rand(a, b) { return a + Math.random() * (b - a); }

function makeTextures() {
  const W = small ? 1024 : 2048, H = W / 2;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
  const [colC, col] = mk();   // colour
  const [bumC, bum] = mk();   // height
  const [rghC, rgh] = mk();   // roughness (green channel)

  // Leather base
  col.fillStyle = '#9b1015'; col.fillRect(0, 0, W, H);
  bum.fillStyle = '#808080'; bum.fillRect(0, 0, W, H);
  rgh.fillStyle = 'rgb(0,70,0)'; rgh.fillRect(0, 0, W, H);

  // Mottling: worn, uneven dye
  for (let i = 0; i < 520; i++) {
    const x = rand(0, W), y = rand(0, H), r = rand(30, 220);
    const dark = Math.random() < 0.55;
    const g = col.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, dark ? `rgba(70,4,8,${rand(.05,.14)})` : `rgba(200,40,36,${rand(.04,.11)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    col.fillStyle = g; col.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Scuffs: slightly rougher, lighter patches
  for (let i = 0; i < 40; i++) {
    const x = rand(0, W), y = rand(0, H), r = rand(10, 60);
    const g = rgh.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,140,0,.35)'); g.addColorStop(1, 'rgba(0,70,0,0)');
    rgh.fillStyle = g; rgh.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine leather grain on colour + height
  const grain = (ctx, amp) => {
    const d = ctx.getImageData(0, 0, W, H), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const n = (Math.random() - .5) * amp;
      p[i] += n; p[i + 1] += n * .5; p[i + 2] += n * .5;
    }
    ctx.putImageData(d, 0, 0);
  };
  grain(col, 10);
  grain(bum, 26);

  const cy = H / 2;

  // ── Quarter seam: two meridians, flush with hidden stitching
  [W * 0.25, W * 0.75].forEach(x => {
    col.fillStyle = 'rgba(55,3,6,.55)'; col.fillRect(x - 1.5, 0, 3, H);
    bum.fillStyle = '#3a3a3a'; bum.fillRect(x - 2, 0, 4, H);
    bum.fillStyle = '#9a9a9a'; bum.fillRect(x - 7, 0, 4, H); bum.fillRect(x + 3, 0, 4, H);
    // faint hidden stitches either side
    for (let y = 6; y < H; y += 11) {
      if (Math.abs(y - cy) < 40) continue;
      [-11, 11].forEach(off => {
        col.fillStyle = 'rgba(60,4,8,.5)'; col.fillRect(x + off - 1, y, 2, 5);
      });
    }
  });

  // ── Main seam band (equator)
  // raised leather lips either side of the centre groove
  const lip = bum.createLinearGradient(0, cy - 44, 0, cy + 44);
  lip.addColorStop(0, '#808080'); lip.addColorStop(.18, '#a8a8a8'); lip.addColorStop(.47, '#c4c4c4');
  lip.addColorStop(.5, '#202020'); lip.addColorStop(.53, '#c4c4c4'); lip.addColorStop(.82, '#a8a8a8'); lip.addColorStop(1, '#808080');
  bum.fillStyle = lip; bum.fillRect(0, cy - 44, W, 88);
  // slightly darker, more saturated leather along the seam
  const band = col.createLinearGradient(0, cy - 46, 0, cy + 46);
  band.addColorStop(0, 'rgba(90,5,9,0)'); band.addColorStop(.4, 'rgba(90,5,9,.35)');
  band.addColorStop(.5, 'rgba(35,2,4,.95)'); band.addColorStop(.6, 'rgba(90,5,9,.35)'); band.addColorStop(1, 'rgba(90,5,9,0)');
  col.fillStyle = band; col.fillRect(0, cy - 46, W, 92);

  // Stitch rows: three each side of the seam, cream thread
  const rows = [-34, -23, -12, 12, 23, 34];
  rows.forEach((off, ri) => {
    const tilt = (off < 0 ? -1 : 1) * 0.55;
    const step = 15;
    const phase = (ri % 3) * 5;
    for (let x = phase; x < W + step; x += step) {
      const y = cy + off + rand(-.6, .6);
      // colour: cream thread with a soft shadow
      col.save(); col.translate(x, y); col.rotate(tilt);
      col.fillStyle = 'rgba(40,0,2,.55)'; col.beginPath(); col.ellipse(1.2, 1.6, 6.6, 2.6, 0, 0, Math.PI * 2); col.fill();
      const tg = col.createLinearGradient(0, -2.4, 0, 2.4);
      tg.addColorStop(0, '#fbf3e2'); tg.addColorStop(.6, '#eadcc0'); tg.addColorStop(1, '#bba987');
      col.fillStyle = tg; col.beginPath(); col.ellipse(0, 0, 6.2, 2.3, 0, 0, Math.PI * 2); col.fill();
      col.restore();
      // height: raised thread
      bum.save(); bum.translate(x, y); bum.rotate(tilt);
      bum.fillStyle = '#ffffff'; bum.beginPath(); bum.ellipse(0, 0, 6.2, 2.4, 0, 0, Math.PI * 2); bum.fill();
      bum.restore();
      // roughness: thread is matte
      rgh.save(); rgh.translate(x, y); rgh.rotate(tilt);
      rgh.fillStyle = 'rgb(0,235,0)'; rgh.beginPath(); rgh.ellipse(0, 0, 6.4, 2.6, 0, 0, Math.PI * 2); rgh.fill();
      rgh.restore();
    }
  });

  const tex = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
    return t;
  };
  return { map: tex(colC, true), bump: tex(bumC), rough: tex(rghC) };
}

/* ── Scene ───────────────────────────────────────────── */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: small ? 'default' : 'high-performance' });
} catch (e) {
  host.classList.add('no-webgl');
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.38;

const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
camera.position.set(0, 0, 6.6);

const key = new THREE.DirectionalLight(0xfff3e6, 2.6); key.position.set(-3, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(4, 1.5, -3); scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff, 0.12));

const { map, bump, rough } = makeTextures();
const mat = new THREE.MeshPhysicalMaterial({
  map, bumpMap: bump, bumpScale: 2.2,
  roughness: 1, roughnessMap: rough,
  clearcoat: 0.8, clearcoatRoughness: 0.3,
  sheen: 0.25, sheenColor: new THREE.Color(0xff6655), sheenRoughness: 0.6,
});
const geo = new THREE.SphereGeometry(1, small ? 72 : 160, small ? 54 : 120);

// Tilt so the seam runs diagonally, as in a resting ball photo.
const tilt = new THREE.Group(); tilt.rotation.set(0.42, 0, -0.62); scene.add(tilt);
const tumble = new THREE.Group(); tilt.add(tumble);
const mesh = new THREE.Mesh(geo, mat); tumble.add(mesh);

/* ── Size & loop ─────────────────────────────────────── */
function resize() {
  const s = host.clientWidth || 400;
  renderer.setSize(s, s, false);
  camera.aspect = 1; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
resize();

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let spin = 0, last = performance.now(), sx = 0, sy = 0;
function loop(t) {
  const dt = Math.min(50, t - last) / 1000; last = t;
  if (!reduce) spin += dt * 0.45;
  // spin along the seam (like a seam-up delivery) + tumble from scroll
  mesh.rotation.y = spin + state.tumble * 0.9;
  tumble.rotation.x = state.tumble * 0.35;
  sx += (state.mx - sx) * 0.06; sy += (state.my - sy) * 0.06;
  tilt.rotation.y = sx * 0.5; tilt.rotation.x = 0.42 + sy * 0.35;
  // Skip drawing while the ball is faded out or the tab is hidden, so taps stay fast.
  if (!document.hidden && !(parseFloat(host.style.opacity) < 0.02)) renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
host.classList.add('webgl-ready');
