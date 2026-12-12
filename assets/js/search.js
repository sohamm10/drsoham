/* Site search for GitHub Pages: no server. Jekyll builds /search.json at build time; this script
   loads it the first time the search panel opens and searches titles, tags, summaries and text. */
(function () {
  'use strict';
  var opener = document.querySelector('[data-search-open]');
  if (!opener) return;
  var indexUrl = opener.getAttribute('data-index');
  var docs = null, loading = null, active = -1, results = [], lastFocus = null;

  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[œ]/g, 'oe').replace(/[æ]/g, 'ae');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function load() {
    if (docs) return Promise.resolve(docs);
    if (!loading) {
      loading = fetch(indexUrl).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (list) {
        docs = list.map(function (d) {
          d._t = norm(d.title); d._g = norm(d.tags); d._s = norm(d.summary); d._x = norm(d.text); return d;
        });
        return docs;
      });
    }
    return loading;
  }

  // Each word must appear somewhere; title hits weigh most, then tags/summary, then body text.
  function search(q) {
    var terms = norm(q).split(/[^a-z0-9À-ɏঀ-৿]+/).filter(function (t) { return t.length > 1 || /\d/.test(t); });
    if (!terms.length) return [];
    var out = [];
    docs.forEach(function (d) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], inT = d._t.indexOf(t), inG = d._g.indexOf(t), inS = d._s.indexOf(t), inX = d._x.indexOf(t);
        if (inT < 0 && inG < 0 && inS < 0 && inX < 0) return;
        if (inT >= 0) score += inT === 0 || d._t.charAt(inT - 1) === ' ' ? 30 : 15;
        if (inG >= 0) score += 8;
        if (inS >= 0) score += 6;
        if (inX >= 0) score += Math.min(10, d._x.split(t).length - 1) + 2;
      }
      out.push({ d: d, score: score, terms: terms });
    });
    return out.sort(function (a, b) { return b.score - a.score; }).slice(0, 25);
  }

  function highlight(text, terms) {
    var h = esc(text);
    terms.forEach(function (t) {
      if (!t) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      h = h.replace(re, '<mark>$1</mark>');
    });
    return h;
  }

  // A short passage around the first match in the body text (or the summary).
  function snippet(d, terms) {
    var src = d.text || '', low = d._x, at = -1;
    for (var i = 0; i < terms.length && at < 0; i++) at = low.indexOf(terms[i]);
    if (at < 0) return d.summary || src.slice(0, 160);
    var start = Math.max(0, at - 60), end = Math.min(src.length, at + 120);
    while (start > 0 && src.charAt(start) !== ' ') start--;
    return (start > 0 ? '… ' : '') + src.slice(start, end).trim() + (end < src.length ? ' …' : '');
  }

  /* ---------- panel ---------- */
  var panel = document.createElement('div');
  panel.className = 'sx-panel'; panel.id = 'sx-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Search this site'); panel.hidden = true;
  panel.innerHTML =
    '<div class="sx-bar">' +
      '<svg class="sx-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input class="sx-input" type="search" placeholder="Search posts and pages…" aria-label="Search posts and pages" autocomplete="off" spellcheck="false" enterkeyhint="search">' +
      '<button type="button" class="sx-close" aria-label="Close search">Esc</button>' +
    '</div>' +
    '<p class="sx-status" role="status" aria-live="polite"></p>' +
    '<ol class="sx-results" role="listbox" aria-label="Search results"></ol>';
  var backdrop = document.createElement('div'); backdrop.className = 'sx-backdrop'; backdrop.hidden = true;
  document.body.appendChild(backdrop); document.body.appendChild(panel);
  var input = panel.querySelector('.sx-input'), list = panel.querySelector('.sx-results'), status = panel.querySelector('.sx-status');

  function render() {
    var q = input.value.trim();
    active = -1;
    if (!q) { list.innerHTML = ''; status.textContent = 'Type to search ' + (docs ? docs.length : '') + ' posts and pages.'; return; }
    results = search(q);
    status.textContent = results.length ? results.length + (results.length === 1 ? ' result' : ' results') : 'No results for “' + q + '”.';
    list.innerHTML = results.map(function (r, i) {
      var d = r.d;
      return '<li role="option" id="sx-opt-' + i + '"><a class="sx-hit" href="' + esc(d.url) + '">' +
        '<span class="sx-meta">' + esc(d.type) + (d.date ? ' · ' + esc(d.date) : '') + '</span>' +
        '<span class="sx-title">' + highlight(d.title, r.terms) + '</span>' +
        '<span class="sx-snip">' + highlight(snippet(d, r.terms), r.terms) + '</span></a></li>';
    }).join('');
  }

  function move(step) {
    var items = list.querySelectorAll('.sx-hit'); if (!items.length) return;
    active = (active + step + items.length) % items.length;
    items.forEach(function (a, i) { a.classList.toggle('is-active', i === active); a.parentNode.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
    items[active].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', 'sx-opt-' + active);
  }

  var timer;
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { if (docs) render(); }, 60); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { var items = list.querySelectorAll('.sx-hit'); var a = items[active >= 0 ? active : 0]; if (a) { e.preventDefault(); location.href = a.href; } }
  });

  function open() {
    lastFocus = document.activeElement;
    panel.hidden = false; backdrop.hidden = false; document.documentElement.classList.add('sx-open');
    opener.setAttribute('aria-expanded', 'true');
    input.focus();
    status.textContent = docs ? '' : 'Loading the search index…';
    load().then(function () { render(); }).catch(function () { status.textContent = 'Search could not load. Please try again.'; loading = null; });
  }
  function close() {
    panel.hidden = true; backdrop.hidden = true; document.documentElement.classList.remove('sx-open');
    opener.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  opener.setAttribute('aria-controls', 'sx-panel'); opener.setAttribute('aria-expanded', 'false');
  opener.addEventListener('click', function () { panel.hidden ? open() : close(); });
  opener.addEventListener('pointerenter', function () { load().catch(function () {}); }, { once: true }); // warm the index on hover
  backdrop.addEventListener('click', close);
  panel.querySelector('.sx-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || (document.activeElement || {}).isContentEditable;
    if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(); }
    else if (panel.hidden && !typing && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'))) { e.preventDefault(); open(); }
  });
})();
