/* San3a Diagram Studio: library, editor, prompt flow and branded export.
 * Runs fully in the browser. Mermaid (cdnjs) renders the diagrams; everything
 * else is plain JavaScript. Data: templates.js. Blocks model: blocks.js.
 */
{
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const TEMPLATES = window.S3_TEMPLATES;
  const CATS = window.S3_CATEGORIES;
  const B = window.S3Blocks;
  const FONT_STACK = '"Source Sans 3", "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
  const CREDIT = 'Designed with San3a Academy free tool';
  const SITE = 'san3aacademy.com';
  const PLACEHOLDER = '[PASTE YOUR TEXT HERE]';

  // ---------- storage (never required) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('s3ds:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('s3ds:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem('s3ds:' + k); } catch (e) { /* ignore */ } }
  };

  // ---------- colour ----------
  const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const lum = h => { const [r, g, b] = hex2rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const isDark = h => lum(h) < 0.33;
  const onColor = h => isDark(h) ? '#FFFFFF' : '#240D18';

  const PALETTES = [
    { id: 'classic', name: 'San3a classic', accent: '#CF2027', bg: '#FFFFFF', style: 'tint' },
    { id: 'bold', name: 'San3a bold', accent: '#CF2027', bg: '#FFFFFF', style: 'solid' },
    { id: 'night', name: 'San3a night', accent: '#CF2027', bg: '#240D18', style: 'tint' },
    { id: 'blush', name: 'Blush', accent: '#781629', bg: '#F7F3F4', style: 'outline' },
    { id: 'print', name: 'Print (mono)', accent: '#240D18', bg: '#FFFFFF', style: 'outline' }
  ];
  const BRAND_SERIES = ['#CF2027', '#781629', '#E8747A', '#3D1221', '#A91B24', '#F2B8BB', '#4B2C38', '#8C7A80', '#D11E25', '#741528', '#B51E24', '#36141E'];

  function look() {
    const p = PALETTES.find(x => x.id === S.palette) || PALETTES[0];
    const bg = S.bg, accent = S.accent;
    const ink = isDark(bg) ? '#F7F3F4' : '#240D18';
    let fill, border, nodeText;
    if (p.style === 'solid') { fill = accent; border = mix(accent, '#000000', 0.25); nodeText = onColor(accent); }
    else if (p.style === 'outline') { fill = bg; border = accent; nodeText = ink; }
    else { fill = mix(bg, accent, isDark(bg) ? 0.32 : 0.12); border = accent; nodeText = ink; }
    const line = mix(accent, ink, 0.45);
    const series = accent.toUpperCase() === '#CF2027'
      ? (isDark(bg) ? ['#CF2027', '#E8747A', '#F2B8BB', '#A91B24', '#FF8A80', '#8F172A', '#F7F3F4', '#CDBEC4', '#D11E25', '#B51E24', '#FFB3B6', '#741528'] : BRAND_SERIES)
      : [0, .35, .6, .2, .5, .75, .1, .45, .3, .65, .15, .55].map((t, i) => i % 2 ? mix(accent, bg, t) : mix(accent, ink, t));
    return { bg, accent, ink, fill, border, nodeText, line, series, muted: mix(ink, bg, 0.4) };
  }

  function themeVars(L) {
    const v = {
      darkMode: isDark(L.bg), background: L.bg, fontFamily: FONT_STACK, fontSize: '16px',
      primaryColor: L.fill, primaryTextColor: L.nodeText, primaryBorderColor: L.border,
      secondaryColor: mix(L.bg, L.accent, 0.06), secondaryTextColor: L.ink, secondaryBorderColor: L.line,
      tertiaryColor: mix(L.bg, L.ink, 0.04), tertiaryTextColor: L.ink, tertiaryBorderColor: mix(L.bg, L.ink, 0.25),
      lineColor: L.line, textColor: L.ink, mainBkg: L.fill, nodeBorder: L.border, nodeTextColor: L.nodeText,
      clusterBkg: mix(L.bg, L.ink, 0.045), clusterBorder: mix(L.bg, L.ink, 0.28), titleColor: L.ink,
      edgeLabelBackground: L.bg, labelBackground: L.bg,
      noteBkgColor: mix(L.bg, L.accent, 0.1), noteTextColor: L.ink, noteBorderColor: L.accent,
      actorBkg: L.fill, actorBorder: L.border, actorTextColor: L.nodeText, actorLineColor: L.muted,
      signalColor: L.ink, signalTextColor: L.ink, labelBoxBkgColor: L.fill, labelBoxBorderColor: L.border, labelTextColor: L.nodeText,
      loopTextColor: L.ink, activationBkgColor: mix(L.bg, L.accent, 0.15), activationBorderColor: L.border,
      sequenceNumberColor: onColor(L.accent),
      pieTitleTextColor: L.ink, pieSectionTextColor: '#FFFFFF', pieLegendTextColor: L.ink, pieStrokeColor: L.bg, pieOuterStrokeColor: L.bg, pieStrokeWidth: '2px', pieOpacity: '1',
      sectionBkgColor: mix(L.bg, L.accent, 0.08), altSectionBkgColor: L.bg, sectionBkgColor2: mix(L.bg, L.ink, 0.05),
      taskBkgColor: L.accent, taskBorderColor: mix(L.accent, '#000000', 0.2), taskTextColor: onColor(L.accent), taskTextLightColor: onColor(L.accent),
      taskTextOutsideColor: L.ink, taskTextDarkColor: L.ink, activeTaskBkgColor: mix(L.bg, L.accent, 0.35), activeTaskBorderColor: L.accent,
      doneTaskBkgColor: mix(L.bg, L.ink, 0.25), doneTaskBorderColor: L.muted, critBkgColor: '#781629', critBorderColor: '#3D1221',
      gridColor: mix(L.bg, L.ink, 0.15), todayLineColor: L.accent,
      attributeBackgroundColorOdd: L.bg, attributeBackgroundColorEven: mix(L.bg, L.ink, 0.04),
      quadrant1Fill: mix(L.bg, L.accent, 0.16), quadrant2Fill: mix(L.bg, L.accent, 0.28), quadrant3Fill: mix(L.bg, L.ink, 0.05), quadrant4Fill: mix(L.bg, L.ink, 0.1),
      quadrant1TextFill: L.ink, quadrant2TextFill: L.ink, quadrant3TextFill: L.ink, quadrant4TextFill: L.ink,
      quadrantPointFill: L.accent, quadrantPointTextFill: L.ink, quadrantXAxisTextFill: L.ink, quadrantYAxisTextFill: L.ink,
      quadrantTitleFill: L.ink, quadrantInternalBorderStrokeFill: L.bg, quadrantExternalBorderStrokeFill: mix(L.bg, L.ink, 0.3),
      commitLabelColor: L.ink, commitLabelBackground: mix(L.bg, L.ink, 0.06), tagLabelColor: L.ink, tagLabelBackground: mix(L.bg, L.accent, 0.15), tagLabelBorder: L.accent,
      relationColor: L.line, relationLabelColor: L.ink, relationLabelBackground: L.bg,
      xyChart: {
        backgroundColor: L.bg, titleColor: L.ink, xAxisLabelColor: L.ink, xAxisTitleColor: L.ink, xAxisTickColor: L.muted, xAxisLineColor: L.muted,
        yAxisLabelColor: L.ink, yAxisTitleColor: L.ink, yAxisTickColor: L.muted, yAxisLineColor: L.muted, plotColorPalette: L.series.join(', ')
      }
    };
    L.series.forEach((c, i) => {
      v['pie' + (i + 1)] = c;
      v['cScale' + i] = c; v['cScaleLabel' + i] = onColor(c); v['cScalePeer' + i] = mix(c, '#000000', 0.2);
      if (i < 8) { v['git' + i] = c; v['gitBranchLabel' + i] = onColor(c); v['gitInv' + i] = onColor(c); v['fillType' + i] = c; }
    });
    return v;
  }

  // ---------- mermaid (renders run one at a time) ----------
  let renderChain = Promise.resolve();
  let renderSeq = 0;
  let lastInitKey = '';
  function ensureInit() {
    const L = look();
    const key = JSON.stringify(L);
    if (key === lastInitKey) return;
    lastInitKey = key;
    window.mermaid.initialize({
      startOnLoad: false, theme: 'base', securityLevel: 'strict', fontFamily: FONT_STACK,
      themeVariables: themeVars(L), htmlLabels: false,
      flowchart: { htmlLabels: false, curve: 'basis', padding: 14, nodeSpacing: 46, rankSpacing: 52 },
      sequence: { useMaxWidth: false, mirrorActors: false }, gantt: { useMaxWidth: false },
      journey: { useMaxWidth: false }, timeline: { useMaxWidth: false }, mindmap: { useMaxWidth: false, padding: 14 },
      pie: { useMaxWidth: false }, xyChart: { useMaxWidth: false, width: 720, height: 420 },
      quadrantChart: { useMaxWidth: false, chartWidth: 560, chartHeight: 560 },
      sankey: { useMaxWidth: false, width: 720, height: 400, showValues: true, linkColor: 'gradient' },
      er: { useMaxWidth: false }, class: { useMaxWidth: false }, state: { useMaxWidth: false },
      gitGraph: { useMaxWidth: false }, block: { useMaxWidth: false }, kanban: { useMaxWidth: false },
      architecture: { useMaxWidth: false }
    });
  }
  function render(code) {
    const job = renderChain.then(async () => {
      ensureInit();
      const id = 's3d' + (++renderSeq);
      try {
        await window.mermaid.parse(code);
        const { svg } = await window.mermaid.render(id, code);
        return /^\s*sankey/m.test(code) ? recolourSankey(svg) : svg;
      } finally {
        const junk = document.getElementById('d' + id) || document.getElementById(id);
        if (junk && !junk.closest('#preview, .thumb')) junk.remove();
      }
    });
    renderChain = job.catch(() => {});
    return job;
  }
  // Mermaid's Sankey ignores theme colours, so swap its default palette for the San3a series.
  function recolourSankey(svg) {
    const series = look().series, map = {};
    let n = 0;
    return svg.replace(/(fill|stop-color|stroke)="(#[0-9a-fA-F]{6})"/g, (m, attr, col) => {
      const c = col.toLowerCase();
      if (!(c in map)) map[c] = series[n++ % series.length];
      return `${attr}="${map[c]}"`;
    });
  }
  function cleanError(e) {
    const msg = (e && (e.message || e.str || String(e))) || 'Unknown error';
    return msg.replace(/^Error:\s*/, '').slice(0, 600);
  }

  // ---------- state ----------
  const prefs = store.get('prefs', {});
  const S = {
    tpl: null, code: '', palette: prefs.palette || 'classic', accent: prefs.accent || '#CF2027', bg: prefs.bg || '#FFFFFF',
    transparent: false, title: '', padding: prefs.padding || 40, credit: true, format: prefs.format || 'png',
    scale: prefs.scale || 2, zoom: 0, cat: 'all', q: '', lastSvg: '', blocksDirty: true, parsed: null
  };
  const savePrefs = () => store.set('prefs', { palette: S.palette, accent: S.accent, bg: S.bg, padding: S.padding, format: S.format, scale: S.scale });

  // ---------- assets for export (fonts + logo as data URIs) ----------
  const assets = { fontsCss: '', logo: 'san3a-logo.png', logoRatio: 480 / 258 };
  const toDataUrl = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  async function loadAssets() {
    const fonts = [
      ['Source Sans 3', 'fonts/source-sans-3-latin.woff2', '200 900'],
      ['IBM Plex Sans Arabic', 'fonts/ibm-plex-sans-arabic-400.woff2', '400'],
      ['IBM Plex Sans Arabic', 'fonts/ibm-plex-sans-arabic-700.woff2', '700'],
      ['Montserrat', 'fonts/montserrat-latin-800.woff2', '800']
    ];
    try {
      const parts = await Promise.all(fonts.map(async ([fam, url, w]) => {
        const r = await fetch(url); if (!r.ok) throw new Error(url);
        return `@font-face{font-family:"${fam}";src:url(${await toDataUrl(await r.blob())}) format("woff2");font-weight:${w};}`;
      }));
      assets.fontsCss = parts.join('');
    } catch (e) { assets.fontsCss = ''; }
    try { const r = await fetch('san3a-logo.png'); if (r.ok) assets.logo = await toDataUrl(await r.blob()); } catch (e) { /* keep relative url */ }
  }

  // ---------- compose the branded image ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hasArabic = s => /[\u0600-\u06FF]/.test(s);
  let measureCtx;
  function textWidth(str, font) {
    measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
    measureCtx.font = font;
    return measureCtx.measureText(str).width;
  }
  function compose(svgStr, opts) {
    const doc = new DOMParser().parseFromString(svgStr, 'image/svg+xml');
    const root = doc.documentElement;
    const vb = (root.getAttribute('viewBox') || '0 0 600 400').split(/[\s,]+/).map(Number);
    const dw = Math.ceil(vb[2]), dh = Math.ceil(vb[3]);
    root.removeAttribute('style');
    root.setAttribute('width', dw); root.setAttribute('height', dh);
    root.setAttribute('x', 0); root.setAttribute('y', 0);
    const inner = new XMLSerializer().serializeToString(root);
    const L = look();
    const pad = opts.padding;
    const titleFont = `800 28px Montserrat, "IBM Plex Sans Arabic", sans-serif`;
    const titleW = opts.title ? textWidth(opts.title, titleFont) : 0;
    const titleH = opts.title ? 52 : 0;
    const footH = opts.credit ? 44 : 0;
    const footW = opts.credit ? Math.round(30 * assets.logoRatio) + 30 + textWidth(CREDIT, '600 13px ' + FONT_STACK) + 28 + textWidth(SITE, '700 13px ' + FONT_STACK) : 0;
    const W = Math.ceil(Math.max(dw + pad * 2, footW + pad * 2, titleW + pad * 2));
    const H = Math.ceil(pad + titleH + dh + (opts.credit ? pad * 0.75 + footH : 0) + pad);
    const dx = Math.round((W - dw) / 2), dy = pad + titleH;
    const transparent = opts.transparent && opts.format !== 'jpg';
    const darkBg = !transparent && isDark(L.bg);
    let out = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="composed" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
    if (opts.embed && assets.fontsCss) out += `<style>${assets.fontsCss}</style>`;
    if (!transparent) out += `<rect width="${W}" height="${H}" fill="${L.bg}"/>`;
    if (opts.title) {
      const rtl = hasArabic(opts.title);
      out += `<text x="${rtl ? W - pad : pad}" y="${pad + 30}" ${rtl ? 'direction="rtl" unicode-bidi="plaintext"' : ''} fill="${L.ink}" style="font:${attrFont(titleFont)}">${esc(opts.title)}</text>`;
    }
    out += `<g transform="translate(${dx},${dy})">${inner}</g>`;
    if (opts.credit) {
      const fy = H - pad - footH;
      const lh = 30, lw = Math.round(lh * assets.logoRatio);
      out += `<line x1="${pad}" x2="${W - pad}" y1="${fy}" y2="${fy}" stroke="${mix(L.bg, L.ink, 0.15)}" stroke-width="1"/>`;
      const ly = fy + 10;
      if (darkBg) out += `<rect x="${pad}" y="${ly - 4}" width="${lw + 12}" height="${lh + 8}" rx="4" fill="#FFFFFF"/>`;
      const lx = pad + (darkBg ? 6 : 0);
      out += `<image x="${lx}" y="${ly}" width="${lw}" height="${lh}" href="${assets.logo}" xlink:href="${assets.logo}"/>`;
      const tx = lx + lw + (darkBg ? 18 : 12);
      const ink = transparent ? '#6B5A60' : mix(L.ink, L.bg, 0.25);
      out += `<text x="${tx}" y="${ly + 20}" fill="${ink}" style="font:600 13px ${attrFont(FONT_STACK)}">${esc(CREDIT)}</text>`;
      out += `<text x="${W - pad}" y="${ly + 20}" text-anchor="end" fill="${transparent ? '#CF2027' : (darkBg ? '#FF7A80' : '#CF2027')}" style="font:700 13px ${attrFont(FONT_STACK)}">${SITE}</text>`;
    }
    out += '</svg>';
    return { svg: out, W, H };
  }
  // Font lists go inside style="..." attributes, so they must not contain double quotes.
  function attrFont(f) { return f.replace(/"/g, "'"); 
  }
  function exportOpts(embed) {
    return { padding: S.padding, title: S.title.trim(), credit: S.credit, transparent: S.transparent, format: S.format, embed };
  }

  // ---------- library ----------
  function buildChips() {
    const all = [{ id: 'all', name: 'All diagrams' }].concat(CATS);
    $('#chips').innerHTML = all.map(c => `<button class="chip${c.id === S.cat ? ' active' : ''}" data-cat="${c.id}" role="tab" type="button">${esc(c.name)}</button>`).join('');
  }
  let thumbObserver;
  function buildGrid() {
    const q = S.q.trim().toLowerCase();
    const list = TEMPLATES.filter(t => (S.cat === 'all' || t.category === S.cat) &&
      (!q || (t.name + ' ' + t.use + ' ' + t.kind).toLowerCase().includes(q)));
    const catName = id => (CATS.find(c => c.id === id) || {}).name || '';
    $('#grid').innerHTML = list.length ? list.map(t => `
      <button class="card" data-id="${t.id}" type="button">
        <div class="thumb" data-id="${t.id}"><span class="wait">Drawing&hellip;</span></div>
        <div class="card-body"><h3>${esc(t.name)}</h3><p>${esc(t.use)}</p><span class="card-kind">${esc(catName(t.category))}</span></div>
      </button>`).join('') : '<p class="empty">No diagram matches that search.</p>';
    if (thumbObserver) thumbObserver.disconnect();
    thumbObserver = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        thumbObserver.unobserve(en.target);
        drawThumb(en.target);
      });
    }, { rootMargin: '200px' });
    $$('.thumb').forEach(el => thumbObserver.observe(el));
  }
  const thumbCache = {};
  async function drawThumb(el) {
    const t = TEMPLATES.find(x => x.id === el.dataset.id);
    const key = t.id + '|' + S.palette + S.accent + S.bg;
    try {
      const svg = thumbCache[key] || (thumbCache[key] = await render(t.code));
      el.innerHTML = svg;
      el.style.background = S.bg;
    } catch (e) { el.innerHTML = '<span class="wait">Preview unavailable</span>'; }
  }

  // ---------- editor ----------
  function openTemplate(id, codeOverride) {
    const t = TEMPLATES.find(x => x.id === id) || TEMPLATES[0];
    S.tpl = t;
    const saved = store.get('code:' + t.id, null);
    S.code = codeOverride != null ? codeOverride : (saved || t.code);
    $('#edName').textContent = t.name;
    $('#edUse').textContent = t.use;
    document.title = t.name + ' - Diagram Studio - San3a Toolkit';
    $('#code').value = S.code;
    updateGutter();
    S.blocksDirty = true;
    showTab(currentTab);
    buildQuick();
    S.lastSvg = '';
    $('#preview').innerHTML = '<p class="placeholder">Drawing&hellip;</p>';
    scheduleRender(0);
    if (codeOverride != null) store.set('code:' + t.id, S.code);
  }
  function setCode(code, from) {
    S.code = code;
    if (from !== 'code') { $('#code').value = code; updateGutter(); }
    if (from !== 'blocks') S.blocksDirty = true;
    if (S.tpl) store.set('code:' + S.tpl.id, code);
    scheduleRender();
  }
  function updateGutter() {
    const n = $('#code').value.split('\n').length;
    $('#gutter').textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
  }

  let renderTimer;
  function scheduleRender(delay = 280) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(doRender, delay);
  }
  async function doRender() {
    const code = S.code;
    if (!code.trim()) { $('#preview').innerHTML = '<p class="placeholder">The code is empty.</p>'; return; }
    try {
      const svg = await render(code);
      if (code !== S.code) return; // a newer edit is on its way
      S.lastSvg = svg;
      $('#error').hidden = true;
      paintPreview();
      maybeSwitchTemplate(code);
    } catch (e) {
      if (code !== S.code) return;
      $('#error').textContent = 'Mermaid could not read this code, so the preview shows the last version that worked.\n\n' + cleanError(e);
      $('#error').hidden = false;
      if (!S.lastSvg) $('#preview').innerHTML = '<p class="placeholder">Fix the code to see the diagram.</p>';
    }
  }
  function paintPreview() {
    if (!S.lastSvg) return;
    const { svg, W, H } = compose(S.lastSvg, exportOpts(false));
    const box = $('#preview');
    box.innerHTML = svg;
    const el = box.querySelector('svg.composed');
    if (S.zoom === 0) { el.style.width = W + 'px'; el.style.maxWidth = '100%'; }
    else { const k = Math.pow(1.25, S.zoom); el.style.width = Math.round(W * k) + 'px'; el.style.maxWidth = 'none'; }
    if (S.transparent && S.format !== 'jpg') el.style.background = 'transparent';
    $('#sizeMeta').textContent = `Exports at ${W * S.scale} × ${H * S.scale} px` + (S.format === 'svg' ? ' (SVG scales to any size)' : '');
  }
  function maybeSwitchTemplate(code) {
    const k = B.detectKind(code);
    if (!S.tpl || k === S.tpl.kind || k === 'generic') return;
    const t = TEMPLATES.find(x => x.kind === k);
    if (!t) return;
    S.tpl = t;
    $('#edName').textContent = t.name;
    $('#edUse').textContent = t.use;
    history.replaceState(null, '', '#t=' + t.id);
    store.set('code:' + t.id, code);
    buildQuick();
  }

  // ----- tabs -----
  let currentTab = 'blocks';
  function showTab(name) {
    currentTab = name;
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    $('#blocksPane').hidden = name !== 'blocks';
    $('#codePane').hidden = name !== 'code';
    if (name === 'blocks' && S.blocksDirty) buildBlocks();
  }

  // ----- blocks -----
  function buildQuick() {
    const qa = B.quickAdds(B.detectKind(S.code));
    $('#quickAdd').innerHTML = qa.map((q, i) => `<button type="button" data-q="${i}">${esc(q.label)}</button>`).join('');
  }
  function buildBlocks() {
    S.blocksDirty = false;
    const parsed = B.parse(S.code);
    S.parsed = parsed;
    const box = $('#blocks');
    box.innerHTML = '';
    parsed.lines.forEach((ln, li) => {
      const row = document.createElement('div');
      row.className = 'blk';
      row.style.marginInlineStart = Math.min(ln.indent, 12) * 2 + 'px';
      const top = document.createElement('div');
      top.className = 'blk-top';
      const kind = document.createElement('span');
      kind.className = 'blk-kind';
      kind.textContent = ln.tokens.length ? B.describe(parsed.kind, ln) + '   ' + ln.raw.trim() : ln.raw.trim();
      kind.title = ln.raw.trim();
      top.appendChild(kind);
      const ops = document.createElement('span');
      ops.className = 'blk-ops';
      [['↑', 'up', 'Move up'], ['↓', 'down', 'Move down'], ['⧉', 'dup', 'Duplicate'], ['✕', 'del', 'Delete']].forEach(([g, op, label]) => {
        if (li === 0 && op !== 'dup' && /^(\s*)(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|mindmap|timeline|journey|quadrantChart|xychart|sankey|gitGraph|block|kanban|architecture)/.test(ln.raw)) return;
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = g; b.title = label; b.setAttribute('aria-label', label);
        b.addEventListener('click', () => lineOp(ln.i, op));
        ops.appendChild(b);
      });
      top.appendChild(ops);
      row.appendChild(top);
      if (ln.tokens.length) {
        const f = document.createElement('div');
        f.className = 'blk-fields';
        ln.tokens.forEach((tok, ti) => {
          if (ti > 0) { const sep = document.createElement('span'); sep.className = 'sep'; sep.textContent = '·'; f.appendChild(sep); }
          f.appendChild(tokenInput(tok, parsed));
        });
        row.appendChild(f);
      } else {
        kind.classList.add('blk-raw');
      }
      box.appendChild(row);
    });
  }
  function tokenInput(tok, parsed) {
    let el;
    if (tok.t === 'arrow') {
      el = document.createElement('select');
      const opts = tok.opts.includes(tok.v) ? tok.opts : [tok.v].concat(tok.opts);
      const names = { '-->': 'arrow', '---': 'line', '-.->': 'dotted arrow', '==>': 'thick arrow', '<-->': 'both ways', '--o': 'circle end', '--x': 'cross end', '-.-': 'dotted line', '===': 'thick line', '~~~': 'invisible', '->>': 'message', '-->>': 'reply', '->': 'solid line', '-x': 'lost message', '--x': 'cross end', '-)': 'async', '--)': 'async reply' };
      el.innerHTML = opts.map(o => `<option value="${esc(o)}"${o === tok.v ? ' selected' : ''}>${esc(names[o] || o)} ${esc(o)}</option>`).join('');
      el.addEventListener('change', () => editToken(tok, el.value, parsed));
    } else {
      el = document.createElement('input');
      el.type = 'text';
      if (tok.t === 'num') { el.inputMode = 'decimal'; el.className = 'num'; }
      el.dir = 'auto';
      el.value = tok.v;
      el.addEventListener('input', () => editToken(tok, el.value, parsed));
    }
    el.setAttribute('aria-label', tok.t === 'num' ? 'Number' : tok.t === 'arrow' ? 'Line style' : 'Text');
    tok.el = el;
    return el;
  }
  function editToken(tok, value, parsed) {
    let raw = B.encode(value, tok, parsed.kind);
    const oldS = tok.s, oldE = tok.e;
    let code = S.code.slice(0, oldS) + raw + S.code.slice(oldE);
    let newS = oldS, newE = oldS + raw.length;
    if (tok.t === 'text' && !tok.quoted && raw.length >= 2 && raw[0] === '"' && raw[raw.length - 1] === '"') { tok.quoted = true; newS = oldS + 1; newE = oldS + raw.length - 1; }
    const delta = raw.length - (oldE - oldS);
    parsed.lines.forEach(ln => ln.tokens.forEach(t => { if (t !== tok && t.s >= oldE) { t.s += delta; t.e += delta; } }));
    tok.s = newS; tok.e = newE; tok.v = code.slice(newS, newE);
    setCode(code, 'blocks');
  }
  function lineOp(i, op) {
    const ls = S.code.split('\n');
    if (op === 'del') ls.splice(i, 1);
    if (op === 'dup') ls.splice(i + 1, 0, ls[i]);
    if (op === 'up' && i > 1) [ls[i - 1], ls[i]] = [ls[i], ls[i - 1]];
    if (op === 'down' && i < ls.length - 1) [ls[i + 1], ls[i]] = [ls[i], ls[i + 1]];
    setCode(ls.join('\n'), 'ops');
    buildBlocks();
  }

  // ----- click a label in the preview to edit it -----
  const norm = s => String(s || '').replace(/["']/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  function focusLabel(text) {
    const n = norm(text);
    if (!n) return;
    if (currentTab !== 'blocks') showTab('blocks');
    if (S.blocksDirty) buildBlocks();
    const toks = S.parsed ? S.parsed.lines.flatMap(l => l.tokens).filter(t => t.el && t.t !== 'arrow') : [];
    const hit = toks.find(t => norm(t.v) === n) || toks.find(t => norm(t.v) && n.includes(norm(t.v))) || toks.find(t => norm(t.v).includes(n));
    if (!hit) return;
    const row = hit.el.closest('.blk');
    row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    row.classList.add('flash');
    setTimeout(() => row.classList.remove('flash'), 1400);
    hit.el.focus();
    if (hit.el.select) hit.el.select();
  }

  // ---------- prompt ----------
  const KIND_NAMES = { flowchart: 'flowchart', sequence: 'sequenceDiagram', class: 'classDiagram', state: 'stateDiagram-v2', er: 'erDiagram', gantt: 'gantt', pie: 'pie', mindmap: 'mindmap', timeline: 'timeline', journey: 'journey', quadrant: 'quadrantChart', xychart: 'xychart-beta', sankey: 'sankey-beta', git: 'gitGraph', block: 'block-beta', kanban: 'kanban', architecture: 'architecture-beta' };
  function buildPrompt() {
    const t = S.tpl;
    const code = S.code.trim() || t.code;
    return [
      `You are a diagram assistant. Turn my text into a Mermaid diagram of the type "${t.name}" (Mermaid ${KIND_NAMES[t.kind] || t.kind}).`,
      '',
      `What this diagram is for: ${t.use}`,
      `How to map my text onto it: ${t.hint}`,
      '',
      'Rules:',
      '- Use Mermaid version 11 syntax. Keep the same diagram type and first line as the template below.',
      '- Follow the template\'s structure and replace its sample content with content from my text. Add or remove items as my text needs.',
      '- Keep every label short and clear. Keep the language of my text: Arabic stays Arabic, English stays English.',
      '- If a label contains punctuation such as ( ) [ ] { } : ; , # put the label in double quotes, and never use double quotes inside a label.',
      '- Do not add colours, styles, classDef, themes, %%{init}%% directives or comments. The San3a tool applies its own branding.',
      '- Reply with only one fenced ```mermaid code block and nothing else.',
      '',
      'Template:',
      '```mermaid',
      code,
      '```',
      '',
      'My text:',
      '"""',
      PLACEHOLDER,
      '"""'
    ].join('\n');
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (e) { return false; }
  }
  function extractCode(text) {
    let code = text;
    const fence = /```(?:mermaid)?[^\n]*\n([\s\S]*?)```/i.exec(text);
    if (fence) code = fence[1];
    code = code.replace(/^\s*%%\{[\s\S]*?\}%%\s*$/gm, '').replace(/^\s*%%\s*san3a-template:.*$/gm, '');
    return code.replace(/^\s*\n/, '').replace(/\s+$/, '') + '\n';
  }

  // ---------- files ----------
  let downloadsNs = null;
  if (window.claude && window.claude.use) window.claude.use('downloads').then(ns => { downloadsNs = ns; }).catch(() => {});
  async function saveFile(name, blob) {
    if (downloadsNs) {
      try { await downloadsNs.save({ filename: name, data: blob }); return true; }
      catch (e) { if (e && e.code === 'declined') return false; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 4000);
    return true;
  }
  // File names stay ASCII: some browsers drop non-Latin download names.
  const slug = () => S.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || (S.tpl ? S.tpl.id : 'diagram');
  function readCodeFile(file) {
    const r = new FileReader();
    r.onload = () => {
      const text = String(r.result || '');
      const m = /%%\s*san3a-template:\s*([\w-]+)/.exec(text);
      const code = extractCode(text);
      let id = m && TEMPLATES.some(t => t.id === m[1]) ? m[1] : null;
      if (!id) { const k = B.detectKind(code); const t = TEMPLATES.find(x => x.kind === k); id = t ? t.id : TEMPLATES[0].id; }
      location.hash = 't=' + id;
      openTemplate(id, code);
      toast('Opened ' + file.name);
    };
    r.readAsText(file);
  }
  async function downloadImage() {
    if (!S.lastSvg) { toast('Fix the diagram first: there is nothing to export yet.'); return; }
    const btn = $('#downloadBtn');
    btn.disabled = true; btn.textContent = 'Preparing…';
    try {
      const { svg, W, H } = compose(S.lastSvg, exportOpts(true));
      const name = slug() + '-san3a.' + S.format;
      if (S.format === 'svg') {
        await saveFile(name, new Blob([svg], { type: 'image/svg+xml' }));
      } else {
        const img = new Image();
        img.decoding = 'sync';
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        await img.decode();
        const k = S.scale;
        const c = document.createElement('canvas');
        c.width = Math.round(W * k); c.height = Math.round(H * k);
        const ctx = c.getContext('2d');
        if (S.format === 'jpg') { ctx.fillStyle = look().bg; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const type = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[S.format];
        const blob = await new Promise(res => c.toBlob(res, type, 0.95));
        if (!blob) throw new Error('The browser could not create the image.');
        await saveFile(name, blob);
      }
      toast('Image ready: ' + name);
    } catch (e) {
      toast('Export failed: ' + cleanError(e));
    } finally {
      btn.disabled = false; btn.textContent = 'Download image';
    }
  }

  // ---------- toast ----------
  let toastTimer;
  function toast(msg, ms = 4200) {
    const t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  // ---------- style panel ----------
  function buildSwatches() {
    $('#swatches').innerHTML = PALETTES.map(p => {
      const fillTop = p.style === 'solid' ? p.accent : p.bg;
      return `<button type="button" class="sw${p.id === S.palette ? ' active' : ''}" data-p="${p.id}" title="${esc(p.name)}" aria-label="${esc(p.name)}" style="background:${fillTop}"><span style="background:${p.accent}"></span></button>`;
    }).join('');
  }
  function syncStyleInputs() {
    $('#accent').value = S.accent; $('#bg').value = S.bg; $('#padding').value = S.padding;
    $('#padVal').textContent = S.padding + 'px'; $('#format').value = S.format; $('#scale').value = String(S.scale);
    $('#transparent').checked = S.transparent; $('#credit').checked = S.credit;
  }
  function restyle() {
    savePrefs();
    buildSwatches();
    if (S.tpl && !$('#editorView').hidden) { S.lastSvg = ''; scheduleRender(0); }
  }

  // ---------- routing ----------
  function route() {
    const m = /^#t=([\w-]+)/.exec(location.hash);
    if (m) {
      $('#libraryView').hidden = true; $('#editorView').hidden = false;
      if (!S.tpl || S.tpl.id !== m[1]) openTemplate(m[1]);
      window.scrollTo(0, 0);
    } else {
      $('#editorView').hidden = true; $('#libraryView').hidden = false;
      document.title = 'Diagram Studio - San3a Toolkit';
      S.tpl = null;
      buildGrid();
    }
  }

  // ---------- wire up ----------
  function wire() {
    $('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; S.cat = b.dataset.cat; buildChips(); buildGrid(); });
    $('#search').addEventListener('input', e => { S.q = e.target.value; buildGrid(); });
    $('#grid').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) location.hash = 't=' + c.dataset.id; });
    $('#navLibrary').addEventListener('click', e => { e.preventDefault(); location.hash = ''; });
    $('#backBtn').addEventListener('click', () => { location.hash = ''; });
    $$('.tab').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));

    const ta = $('#code');
    ta.addEventListener('input', () => { updateGutter(); setCode(ta.value, 'code'); });
    ta.addEventListener('scroll', () => { $('#gutter').scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
    });
    $('#quickAdd').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const q = B.quickAdds(B.detectKind(S.code))[+b.dataset.q];
      if (!q) return;
      setCode(q.run(S.code), 'ops');
      buildBlocks();
      const rows = $$('#blocks .blk'); const last = rows[rows.length - 1];
      if (last) { last.scrollIntoView({ block: 'nearest' }); const inp = last.querySelector('input'); if (inp) { inp.focus(); inp.select(); } }
    });
    $('#preview').addEventListener('click', e => {
      const t = e.target.closest('text, tspan, foreignObject, span, p, div.nodeLabel');
      if (t && t.closest('svg.composed') && !t.closest('svg.composed > text')) focusLabel(t.closest('text') ? t.closest('text').textContent : t.textContent);
    });
    $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { const z = +b.dataset.zoom; S.zoom = z === 0 ? 0 : Math.max(-4, Math.min(6, S.zoom + z)); paintPreview(); }));

    $('#copyPromptBtn').addEventListener('click', async () => {
      const p = buildPrompt();
      $('#promptArea').value = p;
      if (await copyText(p)) toast('Prompt copied. Paste it into ChatGPT, Claude or Gemini, replace ' + PLACEHOLDER + ' with your text, then use "Paste AI result".', 6500);
      else $('#promptDlg').showModal();
    });
    $('#promptCopy').addEventListener('click', async () => { const ok = await copyText($('#promptArea').value); toast(ok ? 'Prompt copied.' : 'Select the text and copy it with Ctrl+C.'); });
    $('#pasteBtn').addEventListener('click', () => { $('#pasteArea').value = ''; $('#pasteDlg').showModal(); setTimeout(() => $('#pasteArea').focus(), 30); });
    $('#pasteForm').addEventListener('submit', e => {
      if (e.submitter && e.submitter.value === 'use') {
        const text = $('#pasteArea').value;
        if (!text.trim()) { e.preventDefault(); toast('Paste the AI answer first.'); return; }
        const code = extractCode(text);
        setCode(code, 'paste');
        buildQuick();
        if (currentTab === 'blocks') buildBlocks();
        toast('Code updated from the AI answer.');
      }
    });
    $('#saveCodeBtn').addEventListener('click', async () => {
      const text = `%% san3a-template: ${S.tpl.id}\n%% Made with San3a Academy Diagram Studio. Open this file in the tool to keep editing.\n` + S.code;
      if (await saveFile(slug() + '-diagram.txt', new Blob([text], { type: 'text/plain' }))) toast('Code saved as a .txt file.');
    });
    ['#openFileLib', '#openFileEd'].forEach(sel => $(sel).addEventListener('change', e => { const f = e.target.files[0]; if (f) readCodeFile(f); e.target.value = ''; }));
    $('#resetBtn').addEventListener('click', () => {
      if (!S.tpl) return;
      if ($('#resetBtn').dataset.armed !== '1') {
        $('#resetBtn').dataset.armed = '1'; $('#resetBtn').textContent = 'Click again to reset';
        setTimeout(() => { $('#resetBtn').dataset.armed = ''; $('#resetBtn').textContent = 'Reset'; }, 3000);
        return;
      }
      $('#resetBtn').dataset.armed = ''; $('#resetBtn').textContent = 'Reset';
      store.del('code:' + S.tpl.id);
      openTemplate(S.tpl.id, S.tpl.code);
      toast('Back to the original template.');
    });

    $('#swatches').addEventListener('click', e => {
      const b = e.target.closest('.sw'); if (!b) return;
      const p = PALETTES.find(x => x.id === b.dataset.p);
      S.palette = p.id; S.accent = p.accent; S.bg = p.bg;
      syncStyleInputs(); restyle();
    });
    $('#accent').addEventListener('input', e => { S.accent = e.target.value.toUpperCase(); restyle(); });
    $('#bg').addEventListener('input', e => { S.bg = e.target.value.toUpperCase(); restyle(); });
    $('#transparent').addEventListener('change', e => { S.transparent = e.target.checked; paintPreview(); });
    $('#credit').addEventListener('change', e => { S.credit = e.target.checked; paintPreview(); });
    $('#imgTitle').addEventListener('input', e => { S.title = e.target.value; paintPreview(); });
    $('#padding').addEventListener('input', e => { S.padding = +e.target.value; $('#padVal').textContent = S.padding + 'px'; savePrefs(); paintPreview(); });
    $('#format').addEventListener('change', e => { S.format = e.target.value; savePrefs(); paintPreview(); });
    $('#scale').addEventListener('change', e => { S.scale = +e.target.value; savePrefs(); paintPreview(); });
    $('#downloadBtn').addEventListener('click', downloadImage);
    window.addEventListener('hashchange', route);
  }

  async function start() {
    if (!window.mermaid) {
      document.body.insertAdjacentHTML('beforeend', '<p class="toast">The diagram engine could not load. Check your internet connection and refresh the page.</p>');
      return;
    }
    wire();
    buildChips();
    buildSwatches();
    syncStyleInputs();
    try { await Promise.all([document.fonts.load('16px "Source Sans 3"'), document.fonts.load('16px "IBM Plex Sans Arabic"', 'ع'), document.fonts.load('800 20px Montserrat')]); } catch (e) { /* fonts optional */ }
    loadAssets();
    route();
  }
  start();
}
