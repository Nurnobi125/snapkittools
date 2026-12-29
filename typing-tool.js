(() => {
  'use strict';

  const PASSAGES = {
    en: [
      'The quickest way to improve your typing speed is to focus on accuracy first. When your fingers learn where each key sits without looking down at the keyboard, your pace rises naturally over time. Keep your wrists relaxed, sit upright, and take short daily practice sessions instead of one exhausting marathon.',
      'Good software feels effortless because someone carefully removed unnecessary steps. Fast tools run directly in your browser, protect your privacy, and give clear feedback the moment you press a button. Whether you write essays, emails, or source code, steady typing saves hours every single week.',
      'Morning light moved across the quiet desk as the train pulled into the station. People checked their notes, folded their newspapers, and stepped onto the platform with calm focus. Small consistent habits built every day often achieve far more than sudden bursts of motivation that fade by Friday.'
    ],
    hard: [
      'In 2026, over 84% of web users expect pages to load in under 2.5 seconds; otherwise, 53% leave immediately! Check config #42: max_width=1920px, quality=78%, target_kb<=100KB, and retry_delay=150ms (fallback: "auto").',
      'Invoice #INV-9048: Subtotal $1,245.50 - 15% discount ($186.83) + 7.5% tax ($79.40) = $1,138.07 due by 12/31/2026. Contact billing@example.org (ext. 409) or visit https://snapkittools.online/tools/ for free calculators.',
      'Benchmark results: A=98.4%, B=91.7%, C=86.2%. Error rate dropped from 4.8% to 1.2% after 30 days of 10-minute practice sessions! Use Shift, Tab, and Backspace cleanly—never mash keys during tight 60-second runs.'
    ],
    code: [
      'function formatBytes(bytes) { if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + " MB"; return Math.max(1, Math.round(bytes / 1024)) + " KB"; } const items = [12, 45, 98, 256].map((n) => n * 2);',
      'const clean = (arr) => [...new Set(arr.filter(Boolean).map((s) => s.trim().toLowerCase()))]; async function fetchJson(url) { const res = await fetch(url); if (!res.ok) throw new Error(res.statusText); return res.json(); }',
      'document.querySelectorAll(".card").forEach((el, i) => { el.dataset.index = String(i + 1); el.addEventListener("click", () => console.log(`Opened #${i + 1}`)); });'
    ],
    bn: [
      'নিয়মিত অনুশীলন করলে বাংলা টাইপিং গতি খুব দ্রুত বৃদ্ধি পায়। কিবোর্ডের দিকে না তাকিয়ে সঠিক আঙুলে টাইপ করার অভ্যাস গড়ে তুলুন এবং প্রথমে নির্ভুলতার ওপর বেশি গুরুত্ব দিন। প্রতিদিন দশ মিনিট চর্চা করলেই কয়েক সপ্তাহের মধ্যে চোখে পড়ার মতো উন্নতি দেখা যায়।',
      'সকালের মিষ্টি রোদ জানালার কাচ পেরিয়ে টেবিলের ওপর পড়েছে। এক কাপ চা হাতে নিয়ে দিনের কাজের তালিকা সাজিয়ে নিলে মন অনেক শান্ত থাকে। ছোট ছোট ভালো অভ্যাস প্রতিদিন ধরে রাখাই দীর্ঘমেয়াদী সাফল্যের আসল চাবিকাঠি।',
      'প্রযুক্তির এই যুগে ব্রাউজারে চলা বিনামূল্যের টুলগুলো আমাদের দৈনন্দিন কাজ অনেক সহজ করে দিয়েছে। ব্যক্তিগত ফাইল সার্ভারে আপলোড না করেও এখন পিডিএফ জোড়া লাগানো, ছবি ছোট করা এবং লেখা যাচাইয়ের কাজ মুহূর্তেই করা সম্ভব।'
    ]
  };

  function injectStyles() {
    if (document.getElementById('sk-typing-styles')) return;
    const style = document.createElement('style');
    style.id = 'sk-typing-styles';
    style.textContent = `
      .ty-wrap{background:var(--white);border:1px solid var(--line);border-radius:18px;padding:22px;margin:18px 0}
      .ty-bar{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:16px}
      .ty-pills{display:flex;flex-wrap:wrap;gap:6px}
      .ty-pill{font:inherit;font-size:13px;font-weight:650;padding:7px 13px;border-radius:99px;border:1px solid var(--line);background:var(--paper);color:var(--ink);cursor:pointer;transition:background .15s,border-color .15s}
      .ty-pill[aria-pressed="true"]{background:var(--deep);color:#fff;border-color:var(--deep)}
      :root[data-theme="dark"] .ty-pill[aria-pressed="true"]{background:#caff6c;color:#17251f;border-color:#caff6c}
      .ty-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}
      @media(max-width:560px){.ty-stats{grid-template-columns:repeat(2,1fr)}}
      .ty-stat{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:12px;text-align:center}
      .ty-stat b{display:block;font-size:26px;line-height:1.15;letter-spacing:-1px;color:var(--ink)}
      .ty-stat small{font-size:12px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.6px}
      .ty-box{position:relative;background:var(--paper);border:1.5px solid var(--line);border-radius:14px;padding:20px;min-height:142px;cursor:text;font-size:20px;line-height:1.75;letter-spacing:.01em;user-select:none;transition:border-color .15s}
      .ty-box.focused{border-color:#688b39;box-shadow:0 0 0 3px rgba(104,139,57,.16)}
      .ty-box.lang-bn{font-size:21px;line-height:1.9}
      .ty-text{white-space:pre-wrap;word-break:break-word;color:var(--muted)}
      .ty-ch.ok{color:#2e6f1e}
      :root[data-theme="dark"] .ty-ch.ok{color:#a8f06a}
      .ty-ch.bad{color:#c62828;background:rgba(198,40,40,.14);border-radius:3px}
      :root[data-theme="dark"] .ty-ch.bad{color:#ff8a80;background:rgba(255,82,82,.2)}
      .ty-ch.cur{position:relative;background:rgba(104,139,57,.24);border-radius:3px;color:var(--ink)}
      .ty-input{width:100%;margin-top:12px;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--white);color:var(--ink);font:inherit;font-size:16px}
      .ty-input:focus{outline:none;border-color:#688b39;box-shadow:0 0 0 3px rgba(104,139,57,.16)}
      .ty-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:14px}
      .ty-hint{font-size:13px;color:var(--muted)}
      .ty-result{margin-top:16px;background:var(--paper);border:1.5px solid #688b39;border-radius:14px;padding:18px;display:none}
      .ty-result.show{display:block}
      .ty-result h3{margin:0 0 6px;font-size:20px}
      .ty-badge{display:inline-block;background:var(--deep);color:#fff;font-size:12px;font-weight:750;padding:3px 10px;border-radius:99px;margin-left:8px;vertical-align:middle}
      :root[data-theme="dark"] .ty-badge{background:#caff6c;color:#17251f}
      .ty-btn-sec{border:1px solid var(--line);border-radius:10px;background:var(--white);color:var(--ink);padding:10px 16px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
    `;
    document.head.appendChild(style);
  }

  function rankFor(wpm, acc) {
    if (acc < 80) return 'Keep Practicing Accuracy';
    if (wpm >= 90) return 'Pro Typist';
    if (wpm >= 65) return 'Fast';
    if (wpm >= 45) return 'Above Average';
    if (wpm >= 30) return 'Steady';
    return 'Beginner';
  }

  function mount(root) {
    injectStyles();
    let mode = 'en';
    let duration = 60;
    let passage = '';
    let started = false;
    let finished = false;
    let startTime = 0;
    let timerId = null;
    let timeLeft = duration;
    let passageIdx = -1;
    const bestKey = 'snapkit-typing-best';

    const getBest = () => {
      try {
        const obj = JSON.parse(localStorage.getItem(bestKey) || '{}');
        return Number(obj[`${mode}-${duration}`]) || 0;
      } catch {
        return 0;
      }
    };
    const saveBest = (wpm) => {
      try {
        const obj = JSON.parse(localStorage.getItem(bestKey) || '{}');
        const k = `${mode}-${duration}`;
        if (wpm > (Number(obj[k]) || 0)) {
          obj[k] = wpm;
          localStorage.setItem(bestKey, JSON.stringify(obj));
          return true;
        }
      } catch {}
      return false;
    };

    root.innerHTML = `
      <div class="ty-wrap">
        <div class="ty-bar">
          <div class="ty-pills" role="group" aria-label="Typing mode">
            <button type="button" class="ty-pill" data-mode="en" aria-pressed="true">English</button>
            <button type="button" class="ty-pill" data-mode="hard" aria-pressed="false">Numbers &amp; Symbols</button>
            <button type="button" class="ty-pill" data-mode="code" aria-pressed="false">Code</button>
            <button type="button" class="ty-pill" data-mode="bn" aria-pressed="false">বাংলা (Bangla)</button>
          </div>
          <div class="ty-pills" role="group" aria-label="Test duration">
            <button type="button" class="ty-pill" data-sec="15" aria-pressed="false">15s</button>
            <button type="button" class="ty-pill" data-sec="30" aria-pressed="false">30s</button>
            <button type="button" class="ty-pill" data-sec="60" aria-pressed="true">60s</button>
            <button type="button" class="ty-pill" data-sec="120" aria-pressed="false">120s</button>
          </div>
        </div>
        <div class="ty-stats" aria-live="polite">
          <div class="ty-stat"><b id="ty-wpm">0</b><small>WPM</small></div>
          <div class="ty-stat"><b id="ty-acc">100%</b><small>Accuracy</small></div>
          <div class="ty-stat"><b id="ty-time">60s</b><small>Time Left</small></div>
          <div class="ty-stat"><b id="ty-err">0</b><small>Errors</small></div>
        </div>
        <div class="ty-box" id="ty-box" title="Click and start typing">
          <div class="ty-text" id="ty-text"></div>
        </div>
        <input class="ty-input" id="ty-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type the shown passage here" placeholder="Click here and start typing to begin the timer…">
        <div class="ty-actions">
          <span class="ty-hint" id="ty-hint">Best for this mode: 0 WPM · Timer starts on your first keystroke.</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="ty-btn-sec" id="ty-new">New Text</button>
            <button type="button" class="btn" id="ty-restart">Restart</button>
          </div>
        </div>
        <div class="ty-result" id="ty-result" aria-live="polite"></div>
      </div>
    `;

    const $ = (s) => root.querySelector(s);
    const box = $('#ty-box');
    const textEl = $('#ty-text');
    const input = $('#ty-input');
    const wpmEl = $('#ty-wpm');
    const accEl = $('#ty-acc');
    const timeEl = $('#ty-time');
    const errEl = $('#ty-err');
    const hintEl = $('#ty-hint');
    const resultEl = $('#ty-result');

    function pickPassage(next) {
      const list = PASSAGES[mode];
      if (next) passageIdx = (passageIdx + 1) % list.length;
      else if (passageIdx < 0 || passageIdx >= list.length) passageIdx = Math.floor(Math.random() * list.length);
      return list[passageIdx];
    }

    function renderChars(typed) {
      const target = [...passage];
      const typedChars = [...typed];
      const html = target.map((ch, i) => {
        const safe = ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch;
        if (i < typedChars.length) {
          return `<span class="ty-ch ${typedChars[i] === ch ? 'ok' : 'bad'}">${safe}</span>`;
        }
        if (i === typedChars.length) {
          return `<span class="ty-ch cur">${safe}</span>`;
        }
        return `<span class="ty-ch">${safe}</span>`;
      }).join('');
      textEl.innerHTML = html;
    }

    function calcStats(typed, elapsedSec) {
      const target = [...passage];
      const typedChars = [...typed];
      let correct = 0;
      let errors = 0;
      for (let i = 0; i < typedChars.length; i++) {
        if (typedChars[i] === target[i]) correct++;
        else errors++;
      }
      const total = typedChars.length;
      const accuracy = total ? Math.round((correct / total) * 100) : 100;
      const mins = Math.max(elapsedSec, 0.5) / 60;
      const wpm = started ? Math.round((correct / 5) / mins) : 0;
      const cpm = started ? Math.round(correct / mins) : 0;
      return { correct, errors, total, accuracy, wpm, cpm };
    }

    function updateHint() {
      const best = getBest();
      hintEl.textContent = `Best (${mode.toUpperCase()} · ${duration}s): ${best} WPM · Timer starts on your first keystroke.`;
    }

    function finishTest() {
      if (finished) return;
      finished = true;
      clearInterval(timerId);
      timerId = null;
      input.disabled = true;
      const elapsed = Math.min(duration, (Date.now() - startTime) / 1000) || duration;
      const stats = calcStats(input.value, elapsed);
      wpmEl.textContent = String(stats.wpm);
      accEl.textContent = `${stats.accuracy}%`;
      errEl.textContent = String(stats.errors);
      timeEl.textContent = `${Math.max(0, Math.round(timeLeft))}s`;
      const isNewBest = saveBest(stats.wpm);
      const tier = rankFor(stats.wpm, stats.accuracy);
      resultEl.innerHTML = `
        <h3>${stats.wpm} WPM <span class="ty-badge">${tier}</span>${isNewBest ? ' <span class="ty-badge">New Best!</span>' : ''}</h3>
        <p style="margin:6px 0 12px;color:var(--muted)">Accuracy: <strong>${stats.accuracy}%</strong> · Speed: <strong>${stats.cpm} CPM</strong> · Correct chars: <strong>${stats.correct}</strong> · Errors: <strong>${stats.errors}</strong> · Time: <strong>${Math.round(elapsed)}s</strong></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn" id="ty-copy">Copy Result</button>
          <button type="button" class="ty-btn-sec" id="ty-again">Try Again</button>
        </div>
      `;
      resultEl.classList.add('show');
      updateHint();
      resultEl.querySelector('#ty-copy').onclick = () => {
        const msg = `SnapKit Typing Test (${mode.toUpperCase()}, ${duration}s): ${stats.wpm} WPM | ${stats.accuracy}% accuracy | ${stats.cpm} CPM | ${stats.errors} errors — https://snapkittools.online/tools/typing-speed-test/`;
        navigator.clipboard?.writeText(msg).then(() => {
          const btn = resultEl.querySelector('#ty-copy');
          if (btn) btn.textContent = 'Copied!';
        }).catch(() => {});
      };
      resultEl.querySelector('#ty-again').onclick = () => reset(false);
    }

    function reset(changeText) {
      clearInterval(timerId);
      timerId = null;
      started = false;
      finished = false;
      timeLeft = duration;
      passage = pickPassage(changeText);
      box.classList.toggle('lang-bn', mode === 'bn');
      input.disabled = false;
      input.value = '';
      input.placeholder = mode === 'bn'
        ? 'এখানে ক্লিক করে বাংলা লেখা শুরু করুন…'
        : 'Click here and start typing to begin the timer…';
      wpmEl.textContent = '0';
      accEl.textContent = '100%';
      timeEl.textContent = `${duration}s`;
      errEl.textContent = '0';
      resultEl.classList.remove('show');
      renderChars('');
      updateHint();
    }

    function startTimer() {
      started = true;
      startTime = Date.now();
      timerId = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        timeLeft = Math.max(0, duration - elapsed);
        timeEl.textContent = `${Math.ceil(timeLeft)}s`;
        const stats = calcStats(input.value, elapsed);
        wpmEl.textContent = String(stats.wpm);
        accEl.textContent = `${stats.accuracy}%`;
        errEl.textContent = String(stats.errors);
        if (timeLeft <= 0) finishTest();
      }, 150);
    }

    box.addEventListener('click', () => input.focus());
    input.addEventListener('focus', () => box.classList.add('focused'));
    input.addEventListener('blur', () => box.classList.remove('focused'));
    input.addEventListener('input', () => {
      if (finished) return;
      if (!started && input.value.length > 0) startTimer();
      renderChars(input.value);
      const elapsed = started ? (Date.now() - startTime) / 1000 : 0.5;
      const stats = calcStats(input.value, elapsed);
      wpmEl.textContent = String(stats.wpm);
      accEl.textContent = `${stats.accuracy}%`;
      errEl.textContent = String(stats.errors);
      if ([...input.value].length >= [...passage].length) finishTest();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); reset(false); input.focus(); }
    });

    root.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        passageIdx = -1;
        root.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        reset(false);
        input.focus();
      });
    });
    root.querySelectorAll('[data-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        duration = Number(btn.dataset.sec);
        root.querySelectorAll('[data-sec]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        reset(false);
        input.focus();
      });
    });
    $('#ty-new').addEventListener('click', () => { reset(true); input.focus(); });
    $('#ty-restart').addEventListener('click', () => { reset(false); input.focus(); });

    reset(false);
  }

  document.querySelectorAll('[data-tool-typing]').forEach(mount);
})();
