(() => {
  'use strict';

  const PRESETS = {
    'bd-job': { label: 'Bangladesh Job Portal (300×300 px)', w: 300, h: 300, guide: 'face', defaultKb: 100 },
    'bd-sig': { label: 'Bangladesh Signature (300×80 px)', w: 300, h: 80, guide: 'none', defaultKb: 60 },
    'bd-passport': { label: 'BD / India / UK / Schengen (35×45 mm · 413×531 px)', w: 413, h: 531, guide: 'face', defaultKb: 0 },
    'us-passport': { label: 'US Passport / Visa (2×2 in · 600×600 px)', w: 600, h: 600, guide: 'face', defaultKb: 240 },
    'in-pan': { label: 'India Portal / PAN (200×230 px)', w: 200, h: 230, guide: 'face', defaultKb: 50 },
    custom: { label: 'Custom Pixel Size', w: 400, h: 500, guide: 'face', defaultKb: 0 }
  };

  function injectStyles() {
    if (document.getElementById('sk-passport-styles')) return;
    const style = document.createElement('style');
    style.id = 'sk-passport-styles';
    style.textContent = `
      .pp-wrap{display:grid;grid-template-columns:320px 1fr;gap:18px;margin:18px 0;align-items:start}
      @media(max-width:820px){.pp-wrap{grid-template-columns:1fr}}
      .pp-panel,.pp-stage{background:var(--white);border:1px solid var(--line);border-radius:16px;padding:18px}
      .pp-panel label{display:block;font-size:12px;font-weight:700;color:var(--muted);margin:10px 0 4px}
      .pp-panel label:first-child{margin-top:0}
      .pp-panel select,.pp-panel input[type=number]{width:100%;border:1px solid var(--line);border-radius:9px;padding:8px 10px;background:var(--paper);color:var(--ink);font:inherit;font-size:14px}
      .pp-panel input[type=range]{width:100%;accent-color:#688b39}
      .pp-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .pp-swatches{display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap}
      .pp-sw{width:28px;height:28px;border-radius:50%;border:2px solid var(--line);cursor:pointer;padding:0}
      .pp-sw[aria-pressed="true"]{border-color:var(--ink);transform:scale(1.08)}
      .pp-viewport{position:relative;display:grid;place-items:center;background:var(--paper);border:1.5px dashed #cbd4c9;border-radius:14px;padding:20px;min-height:360px;overflow:hidden}
      .pp-viewport.drag{background:#f2ffdf;border-color:#8cb853}
      .pp-canvas-wrap{position:relative;line-height:0;box-shadow:0 8px 24px rgba(0,0,0,.14);border-radius:4px;overflow:hidden;cursor:grab;touch-action:none;max-width:100%}
      .pp-canvas-wrap:active{cursor:grabbing}
      .pp-canvas-wrap canvas{display:block;max-width:100%;max-height:400px;width:auto;height:auto}
      .pp-guide{position:absolute;inset:0;pointer-events:none}
      .pp-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;align-items:center}
      .pp-btn-sec{border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);padding:10px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
    `;
    document.head.appendChild(style);
  }

  function toJpgBlob(canvas, q) {
    return new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
  }

  async function encodeWithKbLimit(canvas, maxKb) {
    if (!maxKb || maxKb <= 0) return toJpgBlob(canvas, 0.94);
    const maxBytes = maxKb * 1024;
    let lo = 0.08;
    let hi = 0.96;
    let best = null;
    for (let i = 0; i < 8; i++) {
      const q = (lo + hi) / 2;
      const b = await toJpgBlob(canvas, q);
      if (b && b.size <= maxBytes) { best = b; lo = q; }
      else hi = q;
    }
    return best || toJpgBlob(canvas, 0.08);
  }

  function mount(root) {
    injectStyles();
    let img = null;
    let presetKey = 'bd-job';
    let targetW = 300;
    let targetH = 300;
    let zoom = 1;
    let offsetX = 0;
    let offsetY = 0;
    let rotation = 0;
    let brightness = 100;
    let contrast = 100;
    let bg = '#ffffff';
    let showGuide = true;

    root.innerHTML = `
      <div class="pp-wrap">
        <div class="pp-panel">
          <label for="pp-preset">Photo Size Preset</label>
          <select id="pp-preset">
            ${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}
          </select>

          <div class="pp-row hidden" id="pp-custom-row">
            <div>
              <label for="pp-cw">Width (px)</label>
              <input id="pp-cw" type="number" min="40" max="2000" value="400">
            </div>
            <div>
              <label for="pp-ch">Height (px)</label>
              <input id="pp-ch" type="number" min="40" max="2000" value="500">
            </div>
          </div>

          <label for="pp-kb">Max File Size (KB, optional)</label>
          <input id="pp-kb" type="number" min="0" max="5000" placeholder="e.g. 100 (0 = best quality)" value="100">

          <label for="pp-zoom">Zoom: <b id="pp-zoom-val">100%</b></label>
          <input id="pp-zoom" type="range" min="0.5" max="3" step="0.02" value="1">

          <label for="pp-br">Brightness: <b id="pp-br-val">100%</b></label>
          <input id="pp-br" type="range" min="60" max="150" step="1" value="100">

          <label for="pp-ct">Contrast: <b id="pp-ct-val">100%</b></label>
          <input id="pp-ct" type="range" min="60" max="150" step="1" value="100">

          <label>Background Fill (for edges/transparent PNG)</label>
          <div class="pp-swatches">
            <button type="button" class="pp-sw" data-bg="#ffffff" aria-label="White" aria-pressed="true" style="background:#ffffff"></button>
            <button type="button" class="pp-sw" data-bg="#d9ecff" aria-label="Light Blue" aria-pressed="false" style="background:#d9ecff"></button>
            <button type="button" class="pp-sw" data-bg="#eef2f6" aria-label="Light Grey" aria-pressed="false" style="background:#eef2f6"></button>
            <input id="pp-bg-pick" type="color" value="#ffffff" aria-label="Custom background color" style="width:32px;height:28px;border:1px solid var(--line);border-radius:6px;padding:1px">
          </div>

          <div class="pp-actions" style="margin-top:14px">
            <button type="button" class="pp-btn-sec" id="pp-rot">Rotate 90°</button>
            <button type="button" class="pp-btn-sec" id="pp-center">Re-center</button>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer">
            <input id="pp-guide-toggle" type="checkbox" checked> Show face/eye alignment guide
          </label>
        </div>

        <div class="pp-stage">
          <div class="pp-viewport" id="pp-viewport">
            <div id="pp-empty" style="text-align:center">
              <div style="font-size:32px">＋</div>
              <strong style="display:block;margin:8px 0 4px">Drop your photo here</strong>
              <small style="color:var(--muted)">or choose a photo from your phone or computer</small><br>
              <button type="button" class="btn" id="pp-pick-btn" style="margin-top:14px">Choose Photo</button>
            </div>
            <div class="pp-canvas-wrap hidden" id="pp-cwrap">
              <canvas id="pp-canvas" width="300" height="300" aria-label="Passport photo preview"></canvas>
              <svg class="pp-guide" id="pp-guide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <ellipse cx="50" cy="44" rx="22" ry="27" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="0.9" stroke-dasharray="3,2"/>
                <line x1="15" y1="40" x2="85" y2="40" stroke="rgba(202,255,108,0.85)" stroke-width="0.6" stroke-dasharray="2,2"/>
              </svg>
            </div>
            <input id="pp-file" type="file" accept="image/*" class="hidden">
          </div>

          <div class="pp-actions">
            <button type="button" class="btn" id="pp-dl-single">Download Photo (JPG)</button>
            <button type="button" class="pp-btn-sec" id="pp-dl-sheet">Download 4×6" Print Sheet</button>
            <button type="button" class="pp-btn-sec hidden" id="pp-change">Change Photo</button>
          </div>
          <p class="status" id="pp-status">Select a photo, drag to center the face inside the oval, and download.</p>
        </div>
      </div>
    `;

    const $ = (s) => root.querySelector(s);
    const canvas = $('#pp-canvas');
    const cwrap = $('#pp-cwrap');
    const guide = $('#pp-guide');
    const status = $('#pp-status');
    const fileIn = $('#pp-file');
    const vp = $('#pp-viewport');

    function render(targetCanvas) {
      const w = targetW;
      const h = targetH;
      targetCanvas.width = w;
      targetCanvas.height = h;
      const ctx = targetCanvas.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (!img) return;

      const rotSwap = rotation % 180 !== 0;
      const iw = rotSwap ? img.naturalHeight : img.naturalWidth;
      const ih = rotSwap ? img.naturalWidth : img.naturalHeight;
      const baseScale = Math.max(w / iw, h / ih);
      const scale = baseScale * zoom;

      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(
        img,
        -(img.naturalWidth * scale) / 2,
        -(img.naturalHeight * scale) / 2,
        img.naturalWidth * scale,
        img.naturalHeight * scale
      );
      ctx.restore();
    }

    function refresh() {
      render(canvas);
      const isFaceGuide = showGuide && PRESETS[presetKey]?.guide === 'face';
      guide.style.display = isFaceGuide ? 'block' : 'none';
    }

    function applyPreset() {
      const p = PRESETS[presetKey];
      $('#pp-custom-row').classList.toggle('hidden', presetKey !== 'custom');
      if (presetKey === 'custom') {
        targetW = Math.min(2000, Math.max(40, Number($('#pp-cw').value) || 400));
        targetH = Math.min(2000, Math.max(40, Number($('#pp-ch').value) || 500));
      } else {
        targetW = p.w;
        targetH = p.h;
        $('#pp-kb').value = String(p.defaultKb || 0);
      }
      offsetX = 0;
      offsetY = 0;
      refresh();
      status.textContent = `Canvas set to ${targetW}×${targetH} px.`;
    }

    function loadFile(f) {
      if (!f || !f.type.startsWith('image/')) return;
      const url = URL.createObjectURL(f);
      const im = new Image();
      im.onload = () => {
        URL.revokeObjectURL(url);
        img = im;
        zoom = 1;
        offsetX = 0;
        offsetY = 0;
        rotation = 0;
        $('#pp-zoom').value = '1';
        $('#pp-zoom-val').textContent = '100%';
        $('#pp-empty').classList.add('hidden');
        cwrap.classList.remove('hidden');
        $('#pp-change').classList.remove('hidden');
        refresh();
        status.textContent = 'Drag photo to center the face, then download.';
      };
      im.onerror = () => {
        URL.revokeObjectURL(url);
        status.textContent = 'Could not open that image file.';
      };
      im.src = url;
    }

    // Drag to reposition (mouse & touch)
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const toCanvasRatio = () => {
      const rect = canvas.getBoundingClientRect();
      return rect.width ? targetW / rect.width : 1;
    };
    cwrap.addEventListener('pointerdown', (e) => {
      if (!img) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      cwrap.setPointerCapture(e.pointerId);
    });
    cwrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const ratio = toCanvasRatio();
      offsetX += (e.clientX - lastX) * ratio;
      offsetY += (e.clientY - lastY) * ratio;
      lastX = e.clientX;
      lastY = e.clientY;
      refresh();
    });
    cwrap.addEventListener('pointerup', () => { dragging = false; });
    cwrap.addEventListener('pointercancel', () => { dragging = false; });

    $('#pp-pick-btn').addEventListener('click', () => fileIn.click());
    $('#pp-change').addEventListener('click', () => fileIn.click());
    fileIn.addEventListener('change', () => loadFile(fileIn.files?.[0]));
    vp.addEventListener('dragover', (e) => { e.preventDefault(); vp.classList.add('drag'); });
    vp.addEventListener('dragleave', () => vp.classList.remove('drag'));
    vp.addEventListener('drop', (e) => { e.preventDefault(); vp.classList.remove('drag'); loadFile(e.dataTransfer.files?.[0]); });

    $('#pp-preset').addEventListener('change', (e) => { presetKey = e.target.value; applyPreset(); });
    $('#pp-cw').addEventListener('input', applyPreset);
    $('#pp-ch').addEventListener('input', applyPreset);
    $('#pp-zoom').addEventListener('input', (e) => {
      zoom = Number(e.target.value);
      $('#pp-zoom-val').textContent = `${Math.round(zoom * 100)}%`;
      refresh();
    });
    $('#pp-br').addEventListener('input', (e) => {
      brightness = Number(e.target.value);
      $('#pp-br-val').textContent = `${brightness}%`;
      refresh();
    });
    $('#pp-ct').addEventListener('input', (e) => {
      contrast = Number(e.target.value);
      $('#pp-ct-val').textContent = `${contrast}%`;
      refresh();
    });
    $('#pp-rot').addEventListener('click', () => { rotation = (rotation + 90) % 360; refresh(); });
    $('#pp-center').addEventListener('click', () => { offsetX = 0; offsetY = 0; zoom = 1; $('#pp-zoom').value = '1'; $('#pp-zoom-val').textContent = '100%'; refresh(); });
    $('#pp-guide-toggle').addEventListener('change', (e) => { showGuide = e.target.checked; refresh(); });

    root.querySelectorAll('[data-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bg = btn.dataset.bg;
        $('#pp-bg-pick').value = bg;
        root.querySelectorAll('[data-bg]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        refresh();
      });
    });
    $('#pp-bg-pick').addEventListener('input', (e) => {
      bg = e.target.value;
      root.querySelectorAll('[data-bg]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      refresh();
    });

    $('#pp-dl-single').addEventListener('click', async () => {
      if (!img) { status.textContent = 'Please choose a photo first.'; return; }
      const out = document.createElement('canvas');
      render(out);
      const maxKb = Number($('#pp-kb').value) || 0;
      const blob = await encodeWithKbLimit(out, maxKb);
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `passport-photo-${targetW}x${targetH}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      status.textContent = `Downloaded ${targetW}×${targetH} px JPG (${Math.max(1, Math.round(blob.size / 1024))} KB).`;
    });

    $('#pp-dl-sheet').addEventListener('click', async () => {
      if (!img) { status.textContent = 'Please choose a photo first.'; return; }
      const single = document.createElement('canvas');
      render(single);

      // 4x6 inch sheet @ 300 DPI (landscape 1800x1200 px)
      const SW = 1800;
      const SH = 1200;
      const sheet = document.createElement('canvas');
      sheet.width = SW;
      sheet.height = SH;
      const ctx = sheet.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, SW, SH);

      const gap = 36;
      const cellW = Math.min(targetW < 350 ? 413 : targetW, 560);
      const cellH = Math.round(cellW * (targetH / targetW));
      const cols = Math.max(1, Math.floor((SW - gap) / (cellW + gap)));
      const rows = Math.max(1, Math.floor((SH - gap) / (cellH + gap)));
      const startX = Math.round((SW - (cols * cellW + (cols - 1) * gap)) / 2);
      const startY = Math.round((SH - (rows * cellH + (rows - 1) * gap)) / 2);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (cellW + gap);
          const y = startY + r * (cellH + gap);
          ctx.drawImage(single, x, y, cellW, cellH);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cellW, cellH);
        }
      }

      const blob = await toJpgBlob(sheet, 0.94);
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `passport-4x6-sheet-${cols * rows}up.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      status.textContent = `Downloaded 4×6" print sheet (${cols * rows} copies, 1800×1200 px, ${Math.round(blob.size / 1024)} KB).`;
    });

    applyPreset();
  }

  document.querySelectorAll('[data-tool-passport]').forEach(mount);
})();
