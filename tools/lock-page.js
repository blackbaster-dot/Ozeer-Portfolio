// Encrypts the <main> of a page with a password (AES-GCM, key from PBKDF2-SHA256).
// Usage: LOCK_PASS=... node tools/lock-page.js private/case-farabi-hr.src.html pitch/case-farabi-hr.html
// The readable source stays in private/ (git-ignored); only the encrypted page is published.
const fs = require('fs'), crypto = require('crypto');
const [src, out] = process.argv.slice(2), pass = process.env.LOCK_PASS;
if (!src || !out || !pass) { console.error('usage: LOCK_PASS=... node tools/lock-page.js <src> <out>'); process.exit(1); }
let html = fs.readFileSync(src, 'utf8');
const a = html.indexOf('<main>'), b = html.indexOf('</main>');
const inner = html.slice(a + 6, b);
const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12), iter = 250000;
const key = crypto.pbkdf2Sync(pass, salt, iter, 32, 'sha256');
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(inner, 'utf8'), c.final(), c.getAuthTag()]);
const blob = JSON.stringify({ s: salt.toString('base64'), i: iv.toString('base64'), n: iter, c: ct.toString('base64') });
const gate = `<main id="locked"></main>
<div class="gate" id="gate">
  <form class="gate-card" id="gateForm" autocomplete="off">
    <span class="gate-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></span>
    <span class="mono gate-k">Private case study</span>
    <h1>Farabi HR Dashboard</h1>
    <p>This project is under NDA. Enter the password to view it.</p>
    <label class="gate-f"><span class="sr">Password</span><input id="gatePass" type="password" placeholder="Password" autocomplete="current-password" required><button type="submit" aria-label="Unlock">→</button></label>
    <span class="gate-err mono" id="gateErr" role="alert"></span>
    <a class="mono gate-ask" href="index.html#contact">Need access? Contact me ↗</a>
  </form>
</div>
<script id="lockData" type="application/json">${blob}</script>`;
html = html.slice(0, a) + gate + html.slice(b + 7);
// Boot the page only after unlocking
html = html.replace('<script>\n(() => {', '<script>\nwindow.__boot = () => {').replace(/\n\}\)\(\);\n<\/script>\n<\/body>/, '\n};\n</script>\n<script src="lock.js"></script>\n</body>');
if (!html.includes('window.__boot') || !html.includes('lock.js')) throw new Error('boot hook not found');
fs.writeFileSync(out, html);
console.log('locked', out, ct.length, 'bytes');
