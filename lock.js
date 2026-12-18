/* Password gate for locked case studies: decrypts <main> in the browser (AES-GCM, PBKDF2-SHA256). */
(() => {
  const data = JSON.parse(document.getElementById('lockData').textContent);
  const gate = document.getElementById('gate'), form = document.getElementById('gateForm');
  const input = document.getElementById('gatePass'), err = document.getElementById('gateErr');
  const KEY = 'ozLock:' + location.pathname.split('/').pop();
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const derive = async pass => {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64(data.s), iterations: data.n, hash: 'SHA-256' }, base, 256);
  };
  const open = async raw => {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(data.i) }, key, b64(data.c));
    const main = document.getElementById('locked');
    main.innerHTML = new TextDecoder().decode(plain);
    main.removeAttribute('id');
    gate.classList.add('out');
    setTimeout(() => gate.remove(), 700);
    window.__boot && window.__boot();
  };
  const saved = sessionStorage.getItem(KEY);
  if (saved) open(b64(saved)).catch(() => sessionStorage.removeItem(KEY));
  else { document.body.classList.add('ready'); const c = document.getElementById('curtain'); if (c) c.classList.add('out'); setTimeout(() => input.focus(), 400); }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    err.textContent = ''; form.classList.add('busy');
    try {
      const raw = await derive(input.value);
      await open(raw);
      sessionStorage.setItem(KEY, toB64(raw));
    } catch (_) {
      err.textContent = 'Wrong password. Try again.';
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      input.select();
    }
    form.classList.remove('busy');
  });
})();
