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