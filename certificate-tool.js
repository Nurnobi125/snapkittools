(() => {
  'use strict';

  const W = 1600;
  const H = 1131; // A4 Landscape ratio

  const ACCENTS = {
    gold: { primary: '#9e7b2e', light: '#d8bc74', dark: '#232018', soft: '#faf6ec' },
    emerald: { primary: '#2d5a3d', light: '#688b39', dark: '#17251f', soft: '#f2f7f1' },
    navy: { primary: '#1e3a5f', light: '#4e79a7', dark: '#142235', soft: '#f1f5fa' },
    burgundy: { primary: '#7a263a', light: '#b55b6d', dark: '#2e141a', soft: '#fbf3f5' },
    slate: { primary: '#334155', light: '#64748b', dark: '#0f172a', soft: '#f4f6f8' }
  };

  function injectStyles() {
    if (document.getElementById('sk-cert-styles')) return;
    const style = document.createElement('style');
    style.id = 'sk-cert-styles';
    style.textContent = `
      .cg-wrap{display:grid;grid-template-columns:340px 1fr;gap:18px;margin:18px 0;align-items:start}
      @media(max-width:860px){.cg-wrap{grid-template-columns:1fr}}
      .cg-panel{background:var(--white);border:1px solid var(--line);border-radius:16px;padding:18px}
      .cg-panel label{display:block;font-size:12px;font-weight:700;color:var(--muted);margin:10px 0 4px}
      .cg-panel label:first-child{margin-top:0}
      .cg-panel input[type=text],.cg-panel input[type=date],.cg-panel textarea,.cg-panel select{width:100%;border:1px solid var(--line);border-radius:9px;padding:8px 10px;background:var(--paper);color:var(--ink);font:inherit;font-size:14px}
      .cg-panel textarea{resize:vertical;min-height:68px}
      .cg-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .cg-colors{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}
      .cg-swatch{width:28px;height:28px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0}
      .cg-swatch[aria-pressed="true"]{border-color:var(--ink);transform:scale(1.08)}
      .cg-stage{background:var(--white);border:1px solid var(--line);border-radius:16px;padding:16px}
      .cg-stage canvas{width:100%;height:auto;display:block;border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.12);background:#fff}
      .cg-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
      .cg-btn-sec{border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);padding:10px 15px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
      .cg-small-btn{border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);padding:6px 10px;font:inherit;font-size:12px;font-weight:650;cursor:pointer;margin-top:6px}
      .cg-id-row{display:flex;gap:6px;align-items:center}
      .cg-id-row input{flex:1}
      .cg-id-row button{margin-top:0;white-space:nowrap}
    `;
    document.head.appendChild(style);
  }

  function makeId() {
    const yr = new Date().getFullYear();
    const num = Math.floor(10000 + Math.random() * 89999);
    return `SK-${yr}-${num}`;
  }

  function formatDateNice(val) {
    if (!val) return '';
    const d = new Date(val + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function wrapCentered(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
    return y + lines.length * lineHeight;
  }

  function drawSeal(ctx, cx, cy, r, pal) {
    ctx.save();
    ctx.beginPath();
    const spikes = 28;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (Math.PI * i) / spikes;
      const rad = i % 2 === 0 ? r : r * 0.86;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = pal.primary;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.fillStyle = pal.light;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.fillStyle = pal.dark;
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VERIFIED', cx, cy - 8);
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillStyle = pal.primary;
    ctx.fillText('AWARD', cx, cy + 12);
    ctx.restore();
  }

  function drawCornerOrnament(ctx, x, y, sx, sy, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(0, 0);
    ctx.lineTo(56, 0);
    ctx.stroke();
    ctx.fillStyle = pal.light;
    ctx.beginPath();
    ctx.arc(14, 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderCert(canvas, state) {
    const ctx = canvas.getContext('2d');
    const pal = ACCENTS[state.accent] || ACCENTS.gold;
    const tpl = state.template;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = tpl === 'classic' ? '#fffdf8' : '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Template backgrounds & frames
    if (tpl === 'classic') {
      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 14;
      ctx.strokeRect(44, 44, W - 88, H - 88);
      ctx.strokeStyle = pal.light;
      ctx.lineWidth = 3;
      ctx.strokeRect(66, 66, W - 132, H - 132);
      drawCornerOrnament(ctx, 84, 84, 1, 1, pal);
      drawCornerOrnament(ctx, W - 84, 84, -1, 1, pal);
      drawCornerOrnament(ctx, 84, H - 84, 1, -1, pal);
      drawCornerOrnament(ctx, W - 84, H - 84, -1, -1, pal);
    } else if (tpl === 'modern') {
      ctx.fillStyle = pal.soft;
      ctx.fillRect(0, 0, 56, H);
      ctx.fillStyle = pal.primary;
      ctx.fillRect(0, 0, 22, H);
      ctx.fillStyle = pal.light;
      ctx.fillRect(W - 22, 0, 22, H);
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 2;
      ctx.strokeRect(86, 66, W - 160, H - 132);
    } else if (tpl === 'corporate') {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(0, 0, W, 190);
      ctx.fillStyle = pal.light;
      ctx.fillRect(0, 190, W, 10);
      ctx.fillStyle = pal.primary;
      ctx.fillRect(0, H - 28, W, 28);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 232, W - 112, H - 292);
    } else if (tpl === 'academic') {
      ctx.fillStyle = pal.soft;
      ctx.fillRect(36, 36, W - 72, H - 72);
      ctx.fillStyle = '#fff';
      ctx.fillRect(80, 80, W - 160, H - 160);
      ctx.strokeStyle = pal.dark;
      ctx.lineWidth = 6;
      ctx.strokeRect(58, 58, W - 116, H - 116);
      ctx.strokeStyle = pal.primary;
      ctx.lineWidth = 3;
      ctx.strokeRect(94, 94, W - 188, H - 188);
    }

    // Subtle geometric watermark ring
    ctx.save();
    ctx.strokeStyle = pal.primary;
    ctx.globalAlpha = 0.045;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(W / 2, H / 2 + 40, 290, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const cx = W / 2;
    let y = tpl === 'corporate' ? 96 : 155;

    // Optional Logo
    if (state.logoImg) {
      const maxH = tpl === 'corporate' ? 76 : 92;
      const ratio = Math.min(220 / state.logoImg.width, maxH / state.logoImg.height);
      const lw = state.logoImg.width * ratio;
      const lh = state.logoImg.height * ratio;
      ctx.drawImage(state.logoImg, cx - lw / 2, (tpl === 'corporate' ? 28 : 112), lw, lh);
      y = tpl === 'corporate' ? 148 : 244;
    }

    // Organization
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = tpl === 'corporate' ? '#f8fafc' : pal.primary;
    ctx.fillText((state.org || '').toUpperCase(), cx, y);

    // Main Title
    y = tpl === 'corporate' ? 320 : y + 108;
    ctx.font = tpl === 'modern'
      ? '800 66px system-ui, -apple-system, sans-serif'
      : '700 68px Georgia, "Times New Roman", serif';
    ctx.fillStyle = pal.dark;
    ctx.fillText(state.title || 'Certificate of Achievement', cx, y);

    // Accent divider line
    y += 28;
    ctx.fillStyle = pal.light;
    ctx.fillRect(cx - 120, y, 240, 4);

    // Subtitle
    y += 66;
    ctx.font = '500 26px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#5a665f';
    ctx.fillText(state.subtitle || 'This certificate is proudly presented to', cx, y);

    // Recipient Name
    y += 108;
    const nameText = state.recipient || 'Recipient Name';
    let nameSize = 86;
    const nameFont = (sz) => (tpl === 'modern' ? `800 ${sz}px system-ui, sans-serif` : `italic 700 ${sz}px Georgia, "Times New Roman", serif`);
    ctx.font = nameFont(nameSize);
    while (ctx.measureText(nameText).width > W - 260 && nameSize > 42) {
      nameSize -= 4;
      ctx.font = nameFont(nameSize);
    }
    ctx.fillStyle = pal.primary;
    ctx.fillText(nameText, cx, y);

    // Underline under recipient
    const nameWidth = Math.min(W - 300, Math.max(460, ctx.measureText(nameText).width + 80));
    ctx.fillStyle = pal.light;
    ctx.fillRect(cx - nameWidth / 2, y + 20, nameWidth, 3);

    // Reason / Body
    y += 88;
    ctx.font = '400 28px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#2d3a33';
    y = wrapCentered(ctx, state.reason, cx, y, W - 360, 42);

    // Footer Signatures & Seal
    const sigY = H - 200;
    const hasSig2 = Boolean((state.sig2Name || '').trim());
    const leftX = 360;
    const rightX = W - 360;

    // Optional Seal
    drawSeal(ctx, cx, sigY - 22, 68, pal);

    // Left block: Signatory 1 (or Date if no sig2? Keep Sig1 left, Date/Sig2 right)
    if (state.sigImg) {
      const ratio = Math.min(240 / state.sigImg.width, 72 / state.sigImg.height);
      const sw = state.sigImg.width * ratio;
      const sh = state.sigImg.height * ratio;
      ctx.drawImage(state.sigImg, leftX - sw / 2, sigY - sh - 10, sw, sh);
    } else {
      ctx.font = 'italic 34px Georgia, serif';
      ctx.fillStyle = pal.dark;
      ctx.fillText(state.sigName || 'Authorized Signature', leftX, sigY - 18);
    }
    ctx.fillStyle = pal.dark;
    ctx.fillRect(leftX - 160, sigY, 320, 2);
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(state.sigName || 'Director', leftX, sigY + 34);
    ctx.font = '500 18px system-ui, sans-serif';
    ctx.fillStyle = '#5a665f';
    ctx.fillText(state.sigTitle || 'Program Director', leftX, sigY + 62);

    // Right block: Signatory 2 OR Issue Date
    if (hasSig2) {
      ctx.font = 'italic 34px Georgia, serif';
      ctx.fillStyle = pal.dark;
      ctx.fillText(state.sig2Name, rightX, sigY - 18);
      ctx.fillStyle = pal.dark;
      ctx.fillRect(rightX - 160, sigY, 320, 2);
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText(state.sig2Name, rightX, sigY + 34);
      ctx.font = '500 18px system-ui, sans-serif';
      ctx.fillStyle = '#5a665f';
      ctx.fillText(state.sig2Title || 'Co-Signer', rightX, sigY + 62);
    } else {
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillStyle = pal.dark;
      ctx.fillText(formatDateNice(state.date) || 'Date', rightX, sigY - 18);
      ctx.fillStyle = pal.dark;
      ctx.fillRect(rightX - 160, sigY, 320, 2);
      ctx.font = '600 19px system-ui, sans-serif';
      ctx.fillStyle = '#5a665f';
      ctx.fillText('Date Issued', rightX, sigY + 34);
    }

    // Bottom Certificate ID + Date (when 2 signatures used)
    ctx.font = '500 16px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = '#68756d';
    const metaParts = [];
    if (state.certId) metaParts.push(`Certificate ID: ${state.certId}`);
    if (hasSig2 && state.date) metaParts.push(`Issued: ${formatDateNice(state.date)}`);
    if (metaParts.length) ctx.fillText(metaParts.join('   •   '), cx, H - 72);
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
    const todayIso = new Date().toISOString().slice(0, 10);
    const state = {
      template: 'classic',
      accent: 'gold',
      org: 'SnapKit Academy',
      title: 'Certificate of Achievement',
      subtitle: 'This certificate is proudly presented to',
      recipient: 'Ayesha Rahman',
      reason: 'for successfully completing the Practical Web Skills Program with outstanding dedication and performance.',
      date: todayIso,
      sigName: 'Nurnobi Islam',
      sigTitle: 'Program Director',
      sig2Name: '',
      sig2Title: 'Instructor',
      certId: makeId(),
      logoImg: null,
      sigImg: null
    };

    root.innerHTML = `
      <div class="cg-wrap">
        <div class="cg-panel">
          <label for="cg-tpl">Template Style</label>
          <select id="cg-tpl">
            <option value="classic">Classic Gold Border</option>
            <option value="modern">Modern Minimal</option>
            <option value="corporate">Emerald Corporate</option>
            <option value="academic">Academic Crest</option>
          </select>

          <label>Color Accent</label>
          <div class="cg-colors" role="group" aria-label="Color accent">
            <button type="button" class="cg-swatch" data-accent="gold" aria-label="Gold" aria-pressed="true" style="background:#9e7b2e"></button>
            <button type="button" class="cg-swatch" data-accent="emerald" aria-label="Emerald" aria-pressed="false" style="background:#2d5a3d"></button>
            <button type="button" class="cg-swatch" data-accent="navy" aria-label="Navy" aria-pressed="false" style="background:#1e3a5f"></button>
            <button type="button" class="cg-swatch" data-accent="burgundy" aria-label="Burgundy" aria-pressed="false" style="background:#7a263a"></button>
            <button type="button" class="cg-swatch" data-accent="slate" aria-label="Slate" aria-pressed="false" style="background:#334155"></button>
          </div>

          <label for="cg-org">Organization / Issuer</label>
          <input id="cg-org" type="text" value="${state.org}">

          <label for="cg-title">Certificate Title</label>
          <input id="cg-title" type="text" value="${state.title}">

          <label for="cg-sub">Subtitle</label>
          <input id="cg-sub" type="text" value="${state.subtitle}">

          <label for="cg-name">Recipient Name</label>
          <input id="cg-name" type="text" value="${state.recipient}">

          <label for="cg-reason">Reason / Achievement</label>
          <textarea id="cg-reason">${state.reason}</textarea>

          <div class="cg-row">
            <div>
              <label for="cg-date">Issue Date</label>
              <input id="cg-date" type="date" value="${state.date}">
            </div>
            <div>
              <label for="cg-id">Certificate ID</label>
              <div class="cg-id-row">
                <input id="cg-id" type="text" value="${state.certId}">
                <button type="button" class="cg-small-btn" id="cg-id-gen" title="Generate random ID">↻</button>
              </div>
            </div>
          </div>

          <div class="cg-row">
            <div>
              <label for="cg-sig1">Signatory Name</label>
              <input id="cg-sig1" type="text" value="${state.sigName}">
            </div>
            <div>
              <label for="cg-sig1t">Title</label>
              <input id="cg-sig1t" type="text" value="${state.sigTitle}">
            </div>
          </div>

          <div class="cg-row">
            <div>
              <label for="cg-sig2">2nd Signatory (optional)</label>
              <input id="cg-sig2" type="text" placeholder="Leave blank for Date">
            </div>
            <div>
              <label for="cg-sig2t">2nd Title</label>
              <input id="cg-sig2t" type="text" value="${state.sig2Title}">
            </div>
          </div>

          <label for="cg-logo">Logo Image (optional, stays local)</label>
          <input id="cg-logo" type="file" accept="image/*">
          <button type="button" class="cg-small-btn hidden" id="cg-logo-clear">Remove logo</button>

          <label for="cg-sigimg">Signature Image (optional, PNG preferred)</label>
          <input id="cg-sigimg" type="file" accept="image/*">
          <button type="button" class="cg-small-btn hidden" id="cg-sig-clear">Remove signature</button>
        </div>

        <div class="cg-stage">
          <canvas id="cg-canvas" width="${W}" height="${H}" aria-label="Live certificate preview"></canvas>
          <div class="cg-actions">
            <button type="button" class="btn" id="cg-dl-png">Download PNG (High-Res)</button>
            <button type="button" class="cg-btn-sec" id="cg-print-pdf">Print / Save as PDF</button>
            <span class="status" id="cg-status" style="margin:0">Live preview · 1600×1131 px (A4 Landscape)</span>
          </div>
        </div>
      </div>
    `;

    const $ = (s) => root.querySelector(s);
    const canvas = $('#cg-canvas');
    const status = $('#cg-status');
    const draw = () => renderCert(canvas, state);

    const bind = (sel, key) => {
      $(sel).addEventListener('input', (e) => {
        state[key] = e.target.value;
        draw();
      });
    };
    bind('#cg-tpl', 'template');
    bind('#cg-org', 'org');
    bind('#cg-title', 'title');
    bind('#cg-sub', 'subtitle');
    bind('#cg-name', 'recipient');
    bind('#cg-reason', 'reason');
    bind('#cg-date', 'date');
    bind('#cg-id', 'certId');
    bind('#cg-sig1', 'sigName');
    bind('#cg-sig1t', 'sigTitle');
    bind('#cg-sig2', 'sig2Name');
    bind('#cg-sig2t', 'sig2Title');

    root.querySelectorAll('[data-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.accent = btn.dataset.accent;
        root.querySelectorAll('[data-accent]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        draw();
      });
    });

    $('#cg-id-gen').addEventListener('click', () => {
      state.certId = makeId();
      $('#cg-id').value = state.certId;
      draw();
    });

    $('#cg-logo').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        state.logoImg = await loadImageFile(f);
        $('#cg-logo-clear').classList.remove('hidden');
        draw();
      } catch {
        status.textContent = 'Could not load that logo image.';
      }
    });
    $('#cg-logo-clear').addEventListener('click', () => {
      state.logoImg = null;
      $('#cg-logo').value = '';
      $('#cg-logo-clear').classList.add('hidden');
      draw();
    });

    $('#cg-sigimg').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        state.sigImg = await loadImageFile(f);
        $('#cg-sig-clear').classList.remove('hidden');
        draw();
      } catch {
        status.textContent = 'Could not load that signature image.';
      }
    });
    $('#cg-sig-clear').addEventListener('click', () => {
      state.sigImg = null;
      $('#cg-sigimg').value = '';
      $('#cg-sig-clear').classList.add('hidden');
      draw();
    });

    $('#cg-dl-png').addEventListener('click', () => {
      const safeName = (state.recipient || 'certificate').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'certificate';
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${safeName}-certificate.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        status.textContent = 'Downloaded high-resolution PNG certificate.';
      }, 'image/png');
    });

    $('#cg-print-pdf').addEventListener('click', () => {
      const dataUrl = canvas.toDataURL('image/png');
      const win = window.open('', '_blank', 'width=1100,height=800');
      if (!win) {
        status.textContent = 'Pop-up blocked. Please allow pop-ups to Print / Save as PDF, or use Download PNG.';
        return;
      }
      win.document.write(`<!doctype html><html><head><title>Certificate — ${(state.recipient || 'SnapKit').replace(/</g, '&lt;')}</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;padding:0;background:#fff;display:grid;place-items:center;height:100%}img{width:100%;height:auto;max-height:100vh;object-fit:contain}</style></head><body><img src="${dataUrl}" alt="Certificate"><script>window.onload=function(){window.print();}</script></body></html>`);
      win.document.close();
      status.textContent = 'Print dialog opened — choose "Save as PDF" to export PDF.';
    });

    draw();
  }

  document.querySelectorAll('[data-tool-certificate]').forEach(mount);
})();
