(() => {
  'use strict';

  const QR_CDN = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
  let qrLibPromise = null;

  function loadQrLib() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (qrLibPromise) return qrLibPromise;
    qrLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = QR_CDN;
      s.async = true;
      s.onload = () => (window.qrcode ? resolve(window.qrcode) : reject(new Error('QR library missing')));
      s.onerror = () => reject(new Error('Could not load QR library from CDN. Check your internet connection.'));
      document.head.appendChild(s);
    });
    return qrLibPromise;
  }

  function injectStyles() {
    if (document.getElementById('sk-qr-styles')) return;
    const style = document.createElement('style');
    style.id = 'sk-qr-styles';
    style.textContent = `
      .qr-wrap{display:grid;grid-template-columns:1fr 340px;gap:18px;margin:18px 0;align-items:start}
      @media(max-width:780px){.qr-wrap{grid-template-columns:1fr}}
      .qr-panel,.qr-stage{background:var(--white);border:1px solid var(--line);border-radius:16px;padding:18px}
      .qr-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
      .qr-tab{font:inherit;font-size:13px;font-weight:650;padding:7px 13px;border-radius:99px;border:1px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer}
      .qr-tab[aria-pressed="true"]{background:var(--deep);color:#fff;border-color:var(--deep)}
      :root[data-theme="dark"] .qr-tab[aria-pressed="true"]{background:#caff6c;color:#17251f;border-color:#caff6c}
      .qr-panel label{display:block;font-size:12px;font-weight:700;color:var(--muted);margin:10px 0 4px}
      .qr-panel input[type=text],.qr-panel input[type=email],.qr-panel input[type=tel],.qr-panel input[type=password],.qr-panel textarea,.qr-panel select{width:100%;border:1px solid var(--line);border-radius:9px;padding:9px 11px;background:var(--paper);color:var(--ink);font:inherit;font-size:14px}
      .qr-panel textarea{resize:vertical;min-height:80px}
      .qr-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .qr-color-row{display:flex;gap:10px;align-items:center}
      .qr-color-row input[type=color]{width:46px;height:36px;border:1px solid var(--line);border-radius:8px;padding:2px;background:var(--paper);cursor:pointer}
      .qr-stage{text-align:center}
      .qr-canvas-box{display:inline-flex;padding:12px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.07);max-width:100%}
      .qr-canvas-box canvas{width:280px;height:280px;max-width:100%;display:block}
      .qr-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}
      .qr-btn-sec{border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);padding:10px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
      .qr-small-btn{border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);padding:6px 10px;font:inherit;font-size:12px;font-weight:650;cursor:pointer;margin-top:6px}
      .qr-pane{display:none}
      .qr-pane.show{display:block}
    `;
    document.head.appendChild(style);
  }

  function wifiEscape(s) {
    return String(s || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function buildSvgString(qr, fg, bg, size, marginCells) {
    const count = qr.getModuleCount();
    const total = count + marginCells * 2;
    const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">`,
      `<rect width="${total}" height="${total}" fill="${bg}"/>`];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          parts.push(`<rect x="${c + marginCells}" y="${r + marginCells}" width="1" height="1" fill="${fg}"/>`);
        }
      }
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function drawToCanvas(canvas, qr, fg, bg, size, marginCells, logoImg) {
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const count = qr.getModuleCount();
    const total = count + marginCells * 2;
    const cell = size / total;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          const x = Math.floor((c + marginCells) * cell);
          const y = Math.floor((r + marginCells) * cell);
          const w = Math.ceil((c + 1 + marginCells) * cell) - x;
          const h = Math.ceil((r + 1 + marginCells) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }

    if (logoImg) {
      const boxSize = Math.round(size * 0.21);
      const pad = Math.round(boxSize * 0.12);
      const x = Math.round((size - boxSize) / 2);
      const y = Math.round((size - boxSize) / 2);
      ctx.fillStyle = bg;
      ctx.fillRect(x - pad, y - pad, boxSize + pad * 2, boxSize + pad * 2);
      const ratio = Math.min(boxSize / logoImg.width, boxSize / logoImg.height);
      const lw = logoImg.width * ratio;
      const lh = logoImg.height * ratio;
      ctx.drawImage(logoImg, (size - lw) / 2, (size - lh) / 2, lw, lh);
    }
  }

  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Invalid image')); };
      img.src = url;
    });
  }

  function mount(root) {
    injectStyles();
    let mode = 'text';
    let logoImg = null;
    let lastQr = null;

    root.innerHTML = `
      <div class="qr-wrap">
        <div class="qr-panel">
          <div class="qr-tabs" role="group" aria-label="QR code content type">
            <button type="button" class="qr-tab" data-mode="text" aria-pressed="true">URL / Text</button>
            <button type="button" class="qr-tab" data-mode="wifi" aria-pressed="false">Wi-Fi</button>
            <button type="button" class="qr-tab" data-mode="email" aria-pressed="false">Email</button>
            <button type="button" class="qr-tab" data-mode="phone" aria-pressed="false">Phone / WhatsApp</button>
          </div>

          <div class="qr-pane show" data-pane="text">
            <label for="qr-text">Website URL or text</label>
            <textarea id="qr-text" placeholder="https://snapkittools.online/">https://snapkittools.online/</textarea>
          </div>

          <div class="qr-pane" data-pane="wifi">
            <label for="qr-wifi-ssid">Network name (SSID)</label>
            <input id="qr-wifi-ssid" type="text" placeholder="MyHomeWiFi">
            <div class="qr-row">
              <div>
                <label for="qr-wifi-pass">Password</label>
                <input id="qr-wifi-pass" type="text" placeholder="Wi-Fi password">
              </div>
              <div>
                <label for="qr-wifi-enc">Security</label>
                <select id="qr-wifi-enc">
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (No password)</option>
                </select>
              </div>
            </div>
          </div>

          <div class="qr-pane" data-pane="email">
            <label for="qr-email-to">Recipient email</label>
            <input id="qr-email-to" type="email" placeholder="hello@example.com">
            <label for="qr-email-sub">Subject (optional)</label>
            <input id="qr-email-sub" type="text" placeholder="Hello">
            <label for="qr-email-body">Message (optional)</label>
            <textarea id="qr-email-body" placeholder="Short message…"></textarea>
          </div>

          <div class="qr-pane" data-pane="phone">
            <div class="qr-row">
              <div>
                <label for="qr-phone-type">Action</label>
                <select id="qr-phone-type">
                  <option value="tel">Call Phone Number</option>
                  <option value="wa">Open WhatsApp Chat</option>
                </select>
              </div>
              <div>
                <label for="qr-phone-num">Number (with country code)</label>
                <input id="qr-phone-num" type="tel" placeholder="+8801XXXXXXXXX">
              </div>
            </div>
          </div>

          <div class="qr-row" style="margin-top:6px">
            <div>
              <label for="qr-fg">Foreground color</label>
              <div class="qr-color-row"><input id="qr-fg" type="color" value="#17251f"><span id="qr-fg-hex" style="font-size:13px">#17251f</span></div>
            </div>
            <div>
              <label for="qr-bg">Background color</label>
              <div class="qr-color-row"><input id="qr-bg" type="color" value="#ffffff"><span id="qr-bg-hex" style="font-size:13px">#ffffff</span></div>
            </div>
          </div>

          <div class="qr-row">
            <div>
              <label for="qr-size">PNG Export Size</label>
              <select id="qr-size">
                <option value="512">512 × 512 px</option>
                <option value="1024" selected>1024 × 1024 px</option>
                <option value="2048">2048 × 2048 px (Print)</option>
              </select>
            </div>
            <div>
              <label for="qr-ec">Error correction</label>
              <select id="qr-ec">
                <option value="M" selected>M — Medium (15%)</option>
                <option value="Q">Q — Quartile (25%)</option>
                <option value="H">H — High (30%, best with logo)</option>
                <option value="L">L — Low (7%)</option>
              </select>
            </div>
          </div>

          <label for="qr-logo">Center logo (optional, stays local)</label>
          <input id="qr-logo" type="file" accept="image/*">
          <button type="button" class="qr-small-btn hidden" id="qr-logo-clear">Remove logo</button>
        </div>

        <div class="qr-stage">
          <div class="qr-canvas-box"><canvas id="qr-canvas" width="512" height="512" aria-label="QR code preview"></canvas></div>
          <div class="qr-actions">
            <button type="button" class="btn" id="qr-dl-png">Download PNG</button>
            <button type="button" class="qr-btn-sec" id="qr-dl-svg">Download SVG</button>
          </div>
          <p class="status" id="qr-status" style="margin-top:10px">Loading QR generator…</p>
        </div>
      </div>
    `;

    const $ = (s) => root.querySelector(s);
    const canvas = $('#qr-canvas');
    const status = $('#qr-status');

    function getPayload() {
      if (mode === 'wifi') {
        const ssid = $('#qr-wifi-ssid').value.trim();
        if (!ssid) return '';
        const enc = $('#qr-wifi-enc').value;
        const pass = enc === 'nopass' ? '' : $('#qr-wifi-pass').value;
        return `WIFI:T:${enc};S:${wifiEscape(ssid)};P:${wifiEscape(pass)};;`;
      }
      if (mode === 'email') {
        const to = $('#qr-email-to').value.trim();
        if (!to) return '';
        const params = new URLSearchParams();
        if ($('#qr-email-sub').value.trim()) params.set('subject', $('#qr-email-sub').value.trim());
        if ($('#qr-email-body').value.trim()) params.set('body', $('#qr-email-body').value.trim());
        const q = params.toString();
        return `mailto:${to}${q ? '?' + q : ''}`;
      }
      if (mode === 'phone') {
        const raw = $('#qr-phone-num').value.trim();
        if (!raw) return '';
        if ($('#qr-phone-type').value === 'wa') {
          const digits = raw.replace(/\D/g, '');
          return digits ? `https://wa.me/${digits}` : '';
        }
        return `tel:${raw.replace(/\s+/g, '')}`;
      }
      return $('#qr-text').value.trim();
    }

    async function update() {
      const payload = getPayload();
      const fg = $('#qr-fg').value;
      const bg = $('#qr-bg').value;
      $('#qr-fg-hex').textContent = fg;
      $('#qr-bg-hex').textContent = bg;
      const ec = logoImg ? 'H' : $('#qr-ec').value;
      if (logoImg && $('#qr-ec').value !== 'H') $('#qr-ec').value = 'H';

      if (!payload) {
        status.textContent = 'Enter content to generate your QR code.';
        lastQr = null;
        return;
      }
      try {
        const qrcodeFn = await loadQrLib();
        const qr = qrcodeFn(0, ec);
        qr.addData(unescape(encodeURIComponent(payload)), 'Byte');
        qr.make();
        lastQr = { qr, fg, bg };
        drawToCanvas(canvas, qr, fg, bg, 560, 4, logoImg);
        status.textContent = `Ready · ${qr.getModuleCount()}×${qr.getModuleCount()} modules · EC ${ec}`;
      } catch (err) {
        status.textContent = err.message || 'Could not generate QR code (text may be too long).';
      }
    }

    root.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        root.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        root.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('show', p.dataset.pane === mode));
        update();
      });
    });

    root.querySelectorAll('input:not([type=file]), textarea, select').forEach((el) => {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });

    $('#qr-logo').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        logoImg = await loadImageFile(f);
        $('#qr-logo-clear').classList.remove('hidden');
        update();
      } catch {
        status.textContent = 'Could not read that logo image.';
      }
    });
    $('#qr-logo-clear').addEventListener('click', () => {
      logoImg = null;
      $('#qr-logo').value = '';
      $('#qr-logo-clear').classList.add('hidden');
      update();
    });

    $('#qr-dl-png').addEventListener('click', () => {
      if (!lastQr) return;
      const size = Number($('#qr-size').value) || 1024;
      const out = document.createElement('canvas');
      drawToCanvas(out, lastQr.qr, lastQr.fg, lastQr.bg, size, 4, logoImg);
      out.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `snapkit-qr-${size}px.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        status.textContent = `Downloaded ${size}×${size} px PNG.`;
      }, 'image/png');
    });

    $('#qr-dl-svg').addEventListener('click', () => {
      if (!lastQr) return;
      const svg = buildSvgString(lastQr.qr, lastQr.fg, lastQr.bg, 1024, 4);
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'snapkit-qr.svg';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      status.textContent = logoImg
        ? 'Downloaded clean vector SVG (without raster logo; use PNG to keep the center logo).'
        : 'Downloaded crisp vector SVG.';
    });

    update();
  }

  document.querySelectorAll('[data-tool-qr]').forEach(mount);
})();
