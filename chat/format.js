/* Safe mini-formatter: **bold** and "- bullets". Never uses innerHTML on server text. */
window.AskRB = window.AskRB || {};

(() => {
  function inline(parent, text) {
    text.split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) {
        const b = document.createElement('strong');
        b.textContent = part.slice(2, -2);
        parent.appendChild(b);
      } else if (part) {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  AskRB.render = function render(el, text) {
    el.textContent = '';
    let ul = null;
        String(text).split('\n').forEach((line) => {
      const src = line.match(/^\s*\*\*Sources:\*\*\s*(.+)$/i);
      if (src) {
        ul = null;
        const box = document.createElement('div');
        box.className = 'rb-src';
        const label = document.createElement('span');
        label.className = 'rb-src-label';
        label.textContent = 'Sources';
        box.appendChild(label);
        src[1].split(',').map((s) => s.trim()).filter(Boolean).forEach((s) => {
          const c = document.createElement('span');
          c.className = 'rb-chip';
          c.textContent = s;
          box.appendChild(c);
        });
        el.appendChild(box);
        return;
      }
      const m = line.match(/^\s*[-*•]\s+(.*)/);
      if (m) {
        if (!ul) { ul = document.createElement('ul'); el.appendChild(ul); }
        const li = document.createElement('li');
        inline(li, m[1]);
        ul.appendChild(li);
      } else {
        ul = null;
        if (line.trim()) {
          const p = document.createElement('p');
          inline(p, line.trim());
          el.appendChild(p);
        }
      }
    });
  };
})();