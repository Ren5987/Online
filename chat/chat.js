/* ===== "Ask about me" widget: side-drawer design (v5) ===== */
(() => {
  const C = AskRB.config, render = AskRB.render;
  console.info('[Ask about me] widget v5 loaded');

  const svg = (d, w = 18, extra = '') =>
    `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    spark: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    reset: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    send:  svg('<path d="M12 19V5M5 12l7-7 7 7"/>', 20, 'stroke-width="2.4"')
  };
  
  /* ---------- markup (static text only, so innerHTML is safe here) ---------- */
  const root = document.createElement('div');
  root.id = 'rb-root';
  root.innerHTML = `
    <button id="rb-launch" aria-label="Open AI assistant" aria-expanded="false" aria-controls="rb-panel">
      <span class="rb-spark">${I.spark}</span><span class="rb-label">Ask AI</span>
    </button>

    <div id="rb-panel" role="dialog" aria-label="AI assistant">
      <div class="rb-head">
        <div class="rb-logo">${I.spark}</div>
        <div class="rb-heads">
          <div class="rb-title"></div>
          <div class="rb-sub"></div>
        </div>
        <button class="rb-ibtn" id="rb-reset" aria-label="New chat" title="New chat">${I.reset}</button>
        <button class="rb-ibtn" id="rb-close" aria-label="Close chat" title="Close">${I.close}</button>
      </div>

      <div id="rb-scroll" aria-live="polite">
        <div class="rb-welcome" id="rb-welcome">
          <div class="rb-big">${I.spark.replace('width="18" height="18"', 'width="28" height="28"')}</div>
          <div class="rb-h"></div>
          <p></p>
          <div class="rb-grid" id="rb-grid"></div>
        </div>
        <div class="rb-list" id="rb-list"></div>
      </div>

      <div class="rb-foot">
        <form id="rb-form" autocomplete="off">
          <textarea id="rb-input" rows="1" placeholder="Ask anything about Rajesh..."></textarea>
          <button id="rb-send" type="submit" aria-label="Send message" disabled>${I.send}</button>
        </form>
        <p class="rb-hint">AI-generated answers can contain mistakes.</p>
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

  C.suggestions.forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rb-card';
    const ico = document.createElement('div'); ico.className = 'rb-ico'; ico.textContent = s.icon;
    const t = document.createElement('b'); t.textContent = s.title;
    const q = document.createElement('span'); q.textContent = s.q;
    b.append(ico, t, q);
    b.onclick = () => ask(s.q);
    grid.appendChild(b);
  });

  /* ---------- keep the sheet inside the visible area on phones (keyboard-safe) ---------- */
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
  mq.addEventListener?.('change', () => {
    if (!mq.matches) document.documentElement.classList.remove('rb-lock');
    sync();
  });

  /* ---------- helpers ---------- */
  const toBottom = () => { scroll.scrollTop = scroll.scrollHeight; };

  function setOpen(o) {
    panel.classList.toggle('rb-open', o);
    launch.classList.toggle('rb-gone', o);
    launch.setAttribute('aria-expanded', o);
    document.documentElement.classList.toggle('rb-lock', o && mq.matches);
    fit();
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
    av.innerHTML = I.spark.replace('width="18" height="18"', 'width="15" height="15"');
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
    if (ctrl) ctrl.abort();                     // cancel an answer that is still loading
    list.textContent = '';
    welcome.style.display = '';
    input.value = '';
    autoGrow();
    send.disabled = true;
    if (canHover) input.focus();
  }

  /* ---------- call the backend ---------- */
  async function ask(question) {
    const q = String(question).trim();
    if (!q || busy) return;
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
      const res = await fetch(C.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
        signal: mine.signal
      });
      if (!res.ok) {
        const e = new Error('HTTP ' + res.status);
        e.status = res.status;
        throw e;
      }
      const data = await res.json();
      render(body, data.answer);
    } catch (err) {
      body.classList.add('rb-err');
      render(body, explain(err));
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