/* Reading settings: theme, font, text size, spacing, width, alignment, accessibility modes and paper.
   Shared by the Adda and drsoham sites; each page sets window.READER_CONFIG before loading this file.
   Loaded in <head> (not deferred) so saved choices apply before the first paint. */
(function () {
  'use strict';
  var C = window.READER_CONFIG;
  if (!C) return;
  var root = document.documentElement;
  var GF = 'https://fonts.googleapis.com/css2?';

  var DEFAULTS = {
    theme: C.defaultTheme, font: 'default', size: 100, lh: C.lineHeight, ls: 0, ws: 0,
    width: 'medium', align: 'left', dys: false, contrast: false, motion: false, paper: 'none'
  };

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function clamp(v, lo, hi, d) { v = parseFloat(v); return isNaN(v) ? d : Math.min(hi, Math.max(lo, v)); }

  function load() {
    var s = {}, k;
    try { s = JSON.parse(localStorage.getItem(C.key) || '{}') || {}; } catch (e) { s = {}; }
    if (!s.theme && C.legacyThemeKey) { try { s.theme = localStorage.getItem(C.legacyThemeKey) || undefined; } catch (e) {} }
    try {
      var q = new URLSearchParams(location.search).get('theme');
      if (q) { q = (C.themeAliases && C.themeAliases[q]) || q; if (byId(C.themes, q)) s.theme = q; }
    } catch (e) {}
    var out = {};
    for (k in DEFAULTS) out[k] = s[k] === undefined ? DEFAULTS[k] : s[k];
    if (!byId(C.themes, out.theme)) out.theme = DEFAULTS.theme;
    if (!byId(C.fonts, out.font)) out.font = 'default';
    if (!byId(C.papers, out.paper)) out.paper = 'none';
    if (['narrow', 'medium', 'wide'].indexOf(out.width) < 0) out.width = 'medium';
    if (out.align !== 'justify') out.align = 'left';
    out.size = clamp(out.size, 80, 160, 100);
    out.lh = clamp(out.lh, 1.3, 2.6, C.lineHeight);
    out.ls = clamp(out.ls, 0, 0.15, 0);
    out.ws = clamp(out.ws, 0, 0.5, 0);
    out.dys = !!out.dys; out.contrast = !!out.contrast; out.motion = !!out.motion;
    return out;
  }

  var S = load();

  function save() {
    try { localStorage.setItem(C.key, JSON.stringify(S)); if (C.legacyThemeKey) localStorage.setItem(C.legacyThemeKey, S.theme); } catch (e) {}
  }

  function fontLink(id, href) {
    var el = document.getElementById(id);
    if (!href) { if (el) el.parentNode.removeChild(el); return; }
    if (!el) { el = document.createElement('link'); el.id = id; el.rel = 'stylesheet'; document.head.appendChild(el); }
    if (el.getAttribute('href') !== href) el.setAttribute('href', href);
  }

  function setAttr(name, on, val) { if (on) root.setAttribute(name, val === undefined ? '' : val); else root.removeAttribute(name); }

  function apply() {
    // theme
    root.setAttribute('data-theme', S.theme); // always marked, so any theme (not only the base look) can be the default
    // font: load only the chosen family (or the site's default pair)
    var f = byId(C.fonts, S.font);
    fontLink('rs-font', f.href ? GF + f.href + '&display=swap' : '');
    for (var i = 0; i < C.fontVars.length; i++) {
      if (S.font === 'default') root.style.removeProperty(C.fontVars[i]);
      else root.style.setProperty(C.fontVars[i], '"' + f.family + '", ' + C.fontFallback);
    }
    // dyslexia-friendly mode loads its own readable font
    fontLink('rs-dys-font', S.dys ? GF + C.dysFont.href + '&display=swap' : '');
    root.style.setProperty('--rs-dys-family', '"' + C.dysFont.family + '", ' + C.fontFallback);
    // reading controls
    root.style.setProperty('--rs-scale', String(S.size / 100));
    root.style.setProperty('--rs-lh', String(S.lh));
    root.style.setProperty('--rs-ls', S.ls ? S.ls + 'em' : 'normal');
    root.style.setProperty('--rs-ws', S.ws ? S.ws + 'em' : 'normal');
    root.setAttribute('data-rs-width', S.width);
    setAttr('data-rs-align', S.align === 'justify', 'justify');
    setAttr('data-rs-dys', S.dys);
    setAttr('data-rs-contrast', S.contrast);
    setAttr('data-rs-motion', S.motion);
    setAttr('data-paper', S.paper !== 'none', S.paper);
  }

  apply();
  if (C.defaultFontHref && S.font === 'default') fontLink('rs-font', GF + C.defaultFontHref + '&display=swap');

  function set(k, v) {
    S[k] = v; apply();
    if (k === 'font' && v === 'default' && C.defaultFontHref) fontLink('rs-font', GF + C.defaultFontHref + '&display=swap');
    save(); sync();
  }

  /* ---------------- menu ---------------- */
  var T = C.text, panel, btn, previewsLoaded = false;

  function el(tag, attrs, kids) {
    var e = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'style') e.style.cssText = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function optionButton(group, id, labelKids, extraClass) {
    var b = el('button', { type: 'button', 'class': 'rs-opt' + (extraClass ? ' ' + extraClass : ''), role: 'radio', 'data-group': group, 'data-value': id }, labelKids);
    b.addEventListener('click', function () { set(group, id); });
    return b;
  }

  function slider(key, label, min, max, step, fmt) {
    var out = el('output', { 'class': 'rs-val' });
    var input = el('input', { type: 'range', min: min, max: max, step: step, 'data-key': key, 'aria-label': label });
    input.addEventListener('input', function () { set(key, parseFloat(input.value)); });
    var row = el('div', { 'class': 'rs-row' }, [el('label', { 'class': 'rs-label' }, [document.createTextNode(label), out]), input]);
    row._sync = function () { input.value = S[key]; out.textContent = fmt(S[key]); };
    return row;
  }

  function segmented(key, label, options) {
    var wrap = el('div', { 'class': 'rs-seg', role: 'radiogroup', 'aria-label': label });
    options.forEach(function (o) { wrap.appendChild(optionButton(key, o[0], [document.createTextNode(o[1])])); });
    return el('div', { 'class': 'rs-row' }, [el('span', { 'class': 'rs-label', text: label }), wrap]);
  }

  function toggle(key, label, hint) {
    var input = el('input', { type: 'checkbox', 'data-key': key });
    input.addEventListener('change', function () { set(key, input.checked); });
    return el('label', { 'class': 'rs-toggle' }, [input, el('span', {}, [el('strong', { text: label }), hint ? el('small', { text: hint }) : null])]);
  }

  function build() {
    btn = document.querySelector('[data-rs-open]');
    if (!btn) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'rs-panel');

    // Theme tab
    var themeGrid = el('div', { 'class': 'rs-grid', role: 'radiogroup', 'aria-label': T.theme });
    C.themes.forEach(function (t) {
      var sw = el('span', { 'class': 'rs-swatch', 'aria-hidden': 'true', style: '--a:' + t.sw[0] + ';--b:' + t.sw[1] + ';--c:' + t.sw[2] + ';--d:' + t.sw[3] });
      themeGrid.appendChild(optionButton('theme', t.id, [sw, el('span', { text: t.label })]));
    });

    // Font tab
    var fontList = el('div', { 'class': 'rs-fonts', role: 'radiogroup', 'aria-label': T.font });
    C.fonts.forEach(function (f) {
      var name = el('span', { 'class': 'rs-font-name', text: f.label });
      if (f.family) name.style.fontFamily = '"' + f.family + '", ' + C.fontFallback;
      fontList.appendChild(optionButton('font', f.id, [name, el('small', { text: f.note || f.family || '' })]));
    });

    // Reading tab
    var sizeRow = slider('size', T.size, 80, 160, 5, function (v) { return Math.round(v) + '%'; });
    var aMinus = el('button', { type: 'button', 'class': 'rs-a', 'aria-label': T.smaller, text: 'A−' });
    var aPlus = el('button', { type: 'button', 'class': 'rs-a rs-a-big', 'aria-label': T.bigger, text: 'A+' });
    aMinus.addEventListener('click', function () { set('size', Math.max(80, S.size - 10)); });
    aPlus.addEventListener('click', function () { set('size', Math.min(160, S.size + 10)); });
    var sizeInput = sizeRow.querySelector('input');
    var sizeBox = el('div', { 'class': 'rs-size' });
    sizeRow.replaceChild(sizeBox, sizeInput);
    sizeBox.appendChild(aMinus); sizeBox.appendChild(sizeInput); sizeBox.appendChild(aPlus);
    var sliders = [
      sizeRow,
      slider('lh', T.lineHeight, 1.3, 2.6, 0.1, function (v) { return (+v).toFixed(1); }),
      slider('ls', T.letterSpacing, 0, 0.15, 0.01, function (v) { return (+v).toFixed(2) + 'em'; }),
      slider('ws', T.wordSpacing, 0, 0.5, 0.05, function (v) { return (+v).toFixed(2) + 'em'; })
    ];
    var reset = el('button', { type: 'button', 'class': 'rs-reset', text: T.reset });
    reset.addEventListener('click', function () {
      for (var k in DEFAULTS) S[k] = DEFAULTS[k];
      apply(); if (C.defaultFontHref) fontLink('rs-font', GF + C.defaultFontHref + '&display=swap');
      save(); sync();
    });
    var reading = el('div', {}, sliders.concat([
      segmented('width', T.width, [['narrow', T.narrow], ['medium', T.medium], ['wide', T.wide]]),
      segmented('align', T.align, [['left', T.left], ['justify', T.justify]]),
      el('div', { 'class': 'rs-toggles' }, [
        toggle('dys', T.dys, T.dysHint), toggle('contrast', T.contrast, T.contrastHint), toggle('motion', T.motion, T.motionHint)
      ]),
      reset
    ]));

    // Paper tab
    var paperGrid = el('div', { 'class': 'rs-grid rs-papers', role: 'radiogroup', 'aria-label': T.paper });
    C.papers.forEach(function (p) {
      paperGrid.appendChild(optionButton('paper', p.id, [el('span', { 'class': 'rs-paper-chip', 'data-chip': p.id, 'aria-hidden': 'true' }), el('span', { text: p.label })]));
    });

    var tabs = [['theme', T.theme, themeGrid], ['font', T.font, fontList], ['reading', T.reading, reading], ['paper', T.paper, el('div', {}, [el('p', { 'class': 'rs-note', text: T.paperNote }), paperGrid])]];
    var tabBar = el('div', { 'class': 'rs-tabs', role: 'tablist' });
    var bodies = el('div', { 'class': 'rs-bodies' });
    tabs.forEach(function (t, i) {
      var tab = el('button', { type: 'button', role: 'tab', id: 'rs-tab-' + t[0], 'aria-controls': 'rs-pane-' + t[0], 'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1', text: t[1] });
      var pane = el('div', { role: 'tabpanel', id: 'rs-pane-' + t[0], 'aria-labelledby': 'rs-tab-' + t[0], 'class': 'rs-pane' }, [t[2]]);
      if (i) pane.hidden = true;
      tab.addEventListener('click', function () { showTab(t[0]); });
      tabBar.appendChild(tab); bodies.appendChild(pane);
    });
    tabBar.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var list = [].slice.call(tabBar.children), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      var n = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
      n.click(); n.focus(); e.preventDefault();
    });

    var close = el('button', { type: 'button', 'class': 'rs-close', 'aria-label': T.close, text: '×' });
    close.addEventListener('click', function () { openPanel(false); });
    panel = el('div', { id: 'rs-panel', 'class': 'rs-panel', role: 'dialog', 'aria-label': T.title, hidden: '' }, [
      el('div', { 'class': 'rs-head' }, [el('strong', { text: T.title }), close]), tabBar, bodies
    ]);
    var backdrop = el('div', { 'class': 'rs-backdrop', hidden: '' });
    backdrop.addEventListener('click', function () { openPanel(false); });
    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    panel._backdrop = backdrop;
    panel._rows = sliders;

    btn.addEventListener('click', function () { openPanel(panel.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); btn.focus(); } });
    sync();
  }

  function showTab(id) {
    [].forEach.call(panel.querySelectorAll('[role=tab]'), function (t) {
      var on = t.id === 'rs-tab-' + id; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    [].forEach.call(panel.querySelectorAll('[role=tabpanel]'), function (p) { p.hidden = p.id !== 'rs-pane-' + id; });
    if (id === 'font') loadPreviews();
  }

  // Preview each font in its own face, downloading only the glyphs of its label.
  function loadPreviews() {
    if (previewsLoaded) return; previewsLoaded = true;
    C.fonts.forEach(function (f) {
      if (!f.family) return;
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = GF + 'family=' + f.family.replace(/ /g, '+') + '&text=' + encodeURIComponent(f.label) + '&display=swap';
      document.head.appendChild(l);
    });
  }

  function openPanel(open) {
    panel.hidden = !open; panel._backdrop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var sel = panel.querySelector('[role=tab][aria-selected=true]'); if (sel) { if (sel.id === 'rs-tab-font') loadPreviews(); sel.focus(); } }
  }

  function sync() {
    if (!panel) return;
    [].forEach.call(panel.querySelectorAll('.rs-opt'), function (b) {
      b.setAttribute('aria-checked', String(S[b.getAttribute('data-group')]) === b.getAttribute('data-value') ? 'true' : 'false');
    });
    panel._rows.forEach(function (r) { r._sync(); });
    [].forEach.call(panel.querySelectorAll('input[type=checkbox]'), function (c) { c.checked = !!S[c.getAttribute('data-key')]; });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.ReaderSettings = { get: function () { return JSON.parse(JSON.stringify(S)); }, set: set };
})();
