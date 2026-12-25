/* ===== "Ask about me" widget: side-drawer design (v6, cold-start safe) ===== */
(() => {
  const C = AskRB.config, render = AskRB.render;
  console.info('[Ask about me] widget v6 loaded');

  /* ---------- cold-start helpers (Render free tier sleeps when idle) ---------- */
  const HEALTH_URL = new URL('/health', C.API_URL).href;
  const RETRY_DELAY_MS = 4000;      // wait between attempts
  const MAX_ATTEMPTS = 8;           // total tries, bounded also by C.timeoutMs
  const WAKE_EVERY_MS = 4 * 60 * 1000;
  let lastWake = 0;

  // Fire-and-forget ping. no-cors means CORS can never block it, and we ignore the response.
  function wakeServer() {
    const now = Date.now();
    if (now - lastWake < WAKE_EVERY_MS) return;
    lastWake = now;
    fetch(HEALTH_URL, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
  }
  wakeServer();

  // Sleep that stops early if the request is aborted
  const sleep = (ms, signal) => new Promise((resolve) => {
    if (signal.aborted) return resolve();
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
  });

  // POST with retries. Retries on network/CORS failures and 502/503/504 (server still booting).
  // Never retries after the user aborted, or on a real answer (including 4xx like 429).
  async function postWithRetry(url, payload, signal) {
    let lastErr;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      if (signal.aborted) break;
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal
        });
        if (![502, 503, 504].includes(res.status)) return res;
        const e = new Error('HTTP ' + res.status);
        e.status = res.status;
        lastErr = e;
      } catch (err) {
        if (err.name === 'AbortError') throw err;   // user reset or overall timeout
        lastErr = err;                              // "Failed to fetch": server is likely asleep
      }
      if (attempt < MAX_ATTEMPTS) {
        wakeServer();
        await sleep(RETRY_DELAY_MS, signal);
      }
    }
    if (signal.aborted) {
      const e = new Error('Aborted');
      e.name = 'AbortError';
      throw e;
    }
    throw lastErr || new Error('Server unreachable');
  }

  const svg = (d, w = 18, extra = '') =>
    `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    spark: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    reset: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    send: svg('<path d="M12 19V5M5 12l7-7 7 7"/>', 20, 'stroke-width="2.4"')
  };


  const FACE = `<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
    <line x1="32" y1="9" x2="32" y2="4" stroke="#1b1b2f" stroke-width="2.5" stroke-linecap="round"/>
    <circle class="rb-ant" cx="32" cy="3.5" r="3" fill="#34d399"/>
    <rect x="4" y="30" width="7" height="15" rx="3.5" fill="#1b1b2f"/>
    <rect x="53" y="30" width="7" height="15" rx="3.5" fill="#1b1b2f"/>
    <circle cx="32" cy="36" r="23" fill="#ffdcb8"/>
    <path d="M9 33c0-15 10-22 23-22s23 7 23 22c-5-6-12-9-23-9S14 27 9 33z" fill="#1b1b2f"/>
    <g class="rb-eyes">
      <ellipse cx="23" cy="38" rx="3" ry="4" fill="#1b1b2f"/>
      <ellipse cx="41" cy="38" rx="3" ry="4" fill="#1b1b2f"/>
    </g>
    <circle cx="17" cy="46" r="3.5" fill="#ff8fa3" opacity=".6"/>
    <circle cx="47" cy="46" r="3.5" fill="#ff8fa3" opacity=".6"/>
    <path d="M25 48c3 4 11 4 14 0" stroke="#1b1b2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </svg>`;


  /*  markup (static text only, so innerHTML is safe here)  */
  const root = document.createElement('div');
  root.id = 'rb-root';
  root.innerHTML = `
    <button id="rb-launch" aria-label="Know about Rajesh here. Open AI assistant" aria-expanded="false" aria-controls="rb-panel">
      <span class="rb-say">Ask NEURON v1.1<span class="rb-wave">👋</span></span>
      <span class="rb-me">${FACE}</span>
    </button>

    <div id="rb-panel" role="dialog" aria-label="AI assistant">
      <div class="rb-head">
        <div class="rb-logo">${FACE}<span class="rb-on"></span></div>
        <div class="rb-heads">
          <div class="rb-title"></div>
          <div class="rb-sub"></div>
        </div>
        <button class="rb-ibtn" id="rb-reset" aria-label="New chat" title="New chat">${I.reset}</button>
        <button class="rb-ibtn" id="rb-close" aria-label="Close chat" title="Close">${I.close}</button>
      </div>

      <div id="rb-scroll" aria-live="polite">
        <div class="rb-welcome" id="rb-welcome">
          <div class="rb-big">${FACE}</div>
          <div class="rb-h"></div>
          <p></p>
          <div class="rb-grid" id="rb-grid"></div>
        </div>
        <div class="rb-list" id="rb-list"></div>
      </div>

      <div class="rb-foot">
        <form id="rb-form" autocomplete="off">
          <textarea id="rb-input" rows="1" placeholder="Ask NEURON about Rajesh or anything in tech..."></textarea>
          <button id="rb-send" type="submit" aria-label="Send message" disabled>${I.send}</button>
        </form>
        <p class="rb-hint">Tech answers show their sources.</p>
      </div>
    </div>`;
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const launch = $('#rb-launch'), panel = $('#rb-panel'), scroll = $('#rb-scroll');
  const welcome = $('#rb-welcome'), grid = $('#rb-grid'), list = $('#rb-list');
  const form = $('#rb-form'), input = $('#rb-input'), send = $('#rb-send');
  let busy = false, ctrl = null;

  // text from config goes in with textContent
  $('.rb-title').textContent = C.title;
  $('.rb-sub').textContent = C.subtitle;
  $('.rb-welcome .rb-h').textContent = C.welcome;
  $('.rb-welcome p').textContent = C.intro;
  input.maxLength = C.maxLength;

  let lastKind = '';
  C.suggestions.forEach((s) => {
    if (s.kind !== lastKind) {
      lastKind = s.kind;
      const gl = document.createElement('div');
      gl.className = 'rb-gl rb-gl-' + s.kind;
      gl.textContent = (C.groupLabels && C.groupLabels[s.kind]) || '';
      grid.appendChild(gl);
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rb-pill';
    const ico = document.createElement('span');
    ico.className = 'rb-pi';
    ico.textContent = s.icon;
    const t = document.createElement('span');
    t.textContent = s.label;
    b.append(ico, t);
    b.onclick = () => ask(s.q);
    grid.appendChild(b);
  });

  /*  keep the sheet inside the visible area on phones (keyboard-safe)  */
  const mq = matchMedia('(max-width:600px)');
  const canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const vv = window.visualViewport;

  function fit() {
    if (mq.matches && panel.classList.contains('rb-open')) {
      const r = vv ? { l: vv.offsetLeft, t: vv.offsetTop, w: vv.width, h: vv.height }
        : { l: 0, t: 0, w: innerWidth, h: innerHeight };
      panel.style.left = r.l + 'px';
      panel.style.top = r.t + 'px';
      panel.style.width = r.w + 'px';
      panel.style.height = r.h + 'px';
    } else {
      panel.style.left = panel.style.top = panel.style.width = panel.style.height = '';
    }
  }
  let raf = 0;
  const sync = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  if (vv) { vv.addEventListener('resize', sync); vv.addEventListener('scroll', sync); }
  addEventListener('resize', sync);
  addEventListener('orientationchange', sync);

  
  // measure again while the keyboard is still sliding up or down
  const refit = () => [100, 300, 600, 1000].forEach((t) => setTimeout(fit, t));
  panel.addEventListener('focusin', refit);
  panel.addEventListener('focusout', refit);
  mq.addEventListener?.('change', () => {
    if (!mq.matches) document.documentElement.classList.remove('rb-lock');
    sync();
  });

  /*  helpers  */
  const toBottom = () => { scroll.scrollTop = scroll.scrollHeight; };

  function setOpen(o) {
    panel.classList.toggle('rb-open', o);
    launch.classList.toggle('rb-gone', o);
    launch.setAttribute('aria-expanded', o);
    document.documentElement.classList.toggle('rb-lock', o && mq.matches);
    fit();
    if (o) wakeServer();                                        // warm the backend while the visitor reads the welcome screen
    if (o && canHover) setTimeout(() => input.focus(), 280);   // no auto-focus on phones (keyboard would jump up)
    if (o) setTimeout(toBottom, 60);
  }

  function addUser(text) {
    const m = document.createElement('div');
    m.className = 'rb-m user';
    const b = document.createElement('div');
    b.className = 'rb-bub';
    b.textContent = text;                       // user text is never treated as HTML
    m.appendChild(b);
    list.appendChild(m);
    toBottom();
  }

  function addBot() {
    const m = document.createElement('div');
    m.className = 'rb-m bot';
    const av = document.createElement('div');
    av.className = 'rb-av';
    av.innerHTML = FACE;
    const body = document.createElement('div');
    body.className = 'rb-body';
    m.append(av, body);
    list.appendChild(m);
    toBottom();
    return body;
  }

  function explain(err) {
    console.error('[Ask about me] request failed:', err);
    if (err.name === 'AbortError') return 'The server took too long to answer. Please try again in a moment.';
    if (err.status === 429) return err.detail || 'You are asking a little too fast. Please wait a moment and try again.';
    if (C.isLocal) {
      if (err.status) return `Backend returned HTTP ${err.status}. Check the uvicorn terminal for the error.`;
      return `Cannot reach ${C.API_URL}. Is backend running?`;
    }
    return 'Sorry, I could not reach the assistant right now. Please try again, or use the contact form below.';
  }

  function reset() {
    if (ctrl) ctrl.abort();                     // cancel an answer that is still loading (also stops retries)
    list.textContent = '';
    welcome.style.display = '';
    input.value = '';
    autoGrow();
    send.disabled = true;
    if (canHover) input.focus();
  }

    /*  contact form  */
  // function addContactForm(body) {
  //   const f = document.createElement('form');
  //   f.className = 'rb-contact';
  //   f.innerHTML = `
  //     <input name="name" placeholder="Your name" maxlength="80" required>
  //     <input name="email" type="email" placeholder="Your email" maxlength="120" required>
  //     <textarea name="message" rows="3" placeholder="Your message" maxlength="1000" required></textarea>
  //     <button type="submit">Send</button>
  //     <div role="status"></div>`;
  //   const btn = f.querySelector('button');
  //   const status = f.querySelector('[role="status"]');

  //   f.addEventListener('submit', async (e) => {
  //     e.preventDefault();
  //     const data = Object.fromEntries(new FormData(f));
  //     btn.disabled = true;
  //     status.textContent = 'Sending...';
  //     try {
  //       const res = await fetch(new URL('/contact', C.API_URL).href, {
  //         method: 'POST',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify(data),
  //         signal: AbortSignal.timeout(60000)
  //       });
  //       if (!res.ok) throw new Error('HTTP ' + res.status);
  //       f.textContent = 'Sent! Rajesh will get back to you.';
  //     } catch (err) {
  //       console.error('[Ask about me] contact failed:', err);
  //       status.textContent = 'Could not send. Please check your email address and try again.';
  //       btn.disabled = false;
  //     }
  //   });

  //   body.appendChild(f);
  // }



    /* ---------- contact by chat ---------- */
  let draft = null;

  function say(text, body) {
    body.style.whiteSpace = 'pre-wrap';
    body.textContent = text;
    toBottom();
  }

  function endContact() {
    draft = null;
    input.maxLength = C.maxLength;
  }

  async function contactStep(text, body) {
    const d = draft;
    busy = true;
    send.disabled = true;
    try {
      const res = await fetch(new URL('/contact-chat', C.API_URL).href, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, draft: d }),
        signal: AbortSignal.timeout(60000)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (draft !== d) return;        // visitor started a new chat
      say(data.answer, body);
      if (data.sent) endContact(); else draft = data.draft;
    } catch (err) {
      console.error('[Ask about me] contact failed:', err);
      say("I couldn't send that. Please try again, or type cancel.", body);
    } finally {
      busy = false;
      send.disabled = !input.value.trim();
    }
  }

  /*  call the backend  */
  async function ask(question) {
    const q = String(question).trim();
    if (!q || busy) return;
    // -------------------added------------------------
    if (draft) {
      addUser(q);
      input.value = '';
      autoGrow();
      if (q.toLowerCase() === 'cancel') {
        endContact();
        return say('Okay, nothing was sent.', addBot());
      }
      return contactStep(q, addBot());
    } // ------------------added------------------------
    busy = true;
    send.disabled = true;
    welcome.style.display = 'none';

    addUser(q);
    input.value = '';
    autoGrow();

    const body = addBot();
    body.innerHTML = '<div class="rb-dots"><i></i><i></i><i></i></div>';

    // Free servers sleep when idle, so explain a slow first reply
    const note = document.createElement('div');
    note.className = 'rb-note';
    const slowTimer = setTimeout(() => {
      note.textContent = 'The server is waking up, this can take up to a minute...';
      list.appendChild(note);
      toBottom();
    }, C.slowAfterMs);

    ctrl = new AbortController();
    const mine = ctrl;
    const killTimer = setTimeout(() => mine.abort(), C.timeoutMs);

    try {
      const res = await postWithRetry(C.API_URL, { question: q }, mine.signal);
      if (!res.ok) {
        const e = new Error('HTTP ' + res.status);
        e.status = res.status;
        throw e;
      }
      const data = await res.json();
      render(body, data.answer);
      // ----------------added--------------------------------
      if (data.action === 'contact_form') {
        draft = { name: '', email: '', message: '' };
        input.maxLength = 1000;
        await contactStep(q, body);
      }
      // -----------------added--------------------------------
    } catch (err) {
      // If the user pressed "New chat", the old bubbles are gone, so don't write an error into them
      if (!(err.name === 'AbortError' && mine !== ctrl)) {
        body.classList.add('rb-err');
        render(body, explain(err));
      }
    } finally {
      clearTimeout(slowTimer);
      clearTimeout(killTimer);
      note.remove();
      busy = false;
      send.disabled = !input.value.trim();
      toBottom();
    }
  }

  /* ---------- composer ---------- */
  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }
  input.addEventListener('input', () => {
    autoGrow();
    send.disabled = busy || !input.value.trim();
  });
  input.addEventListener('keydown', (e) => {
    // Enter sends, Shift+Enter makes a new line
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      ask(input.value);
    }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });

  /* ---------- events ---------- */
  launch.onclick = () => setOpen(true);
  $('#rb-close').onclick = () => setOpen(false);
  $('#rb-reset').onclick = reset;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
})();
