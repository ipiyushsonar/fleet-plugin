// Injected into a copy of the page by check.mjs. Measures layout in one frame (width x theme) and posts the result.
// Query params: t = theme to force, lead = CSS selector of the page type's lead element.
addEventListener('load', () => {
  const q = new URLSearchParams(location.search), t = q.get('t'), lead = q.get('lead');
  const de = document.documentElement;
  if (t) de.dataset.theme = t;
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
    (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '');
  const snippet = e => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const visible = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  // Horizontal scrolling is allowed only where it's the intended pattern.
  const scrollOk = e => !!e.closest('pre, table, .tbl, .scroll, .tabs, svg');

  // Default state first: lead element position, tabs, stats (first view, details closed).
  let leadTop = null;
  if (lead) { const el = [...document.querySelectorAll(lead)].find(visible); leadTop = el ? Math.round(el.getBoundingClientRect().top + scrollY) : -1; }
  const tabs = document.querySelectorAll('.nav-radio').length, stats = document.querySelectorAll('.stat').length;
  const defaultHeight = de.scrollHeight;   // for screenshots, which keep <details> closed

  // A diagram the reader has to scroll sideways (usually a wide SVG in .scroll on a phone) needs a narrow layout.
  const scrolledDiagrams = [...document.querySelectorAll('svg')].filter(svg => {
    if (!visible(svg) || svg.getBoundingClientRect().width < 200) return false;
    for (let p = svg.parentElement; p && p !== de; p = p.parentElement)
      if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth * 1.3) return true;
    return false;
  }).slice(0, 2).map(name);

  document.querySelectorAll('details').forEach(d => { d.open = true; });
  const radios = [...document.querySelectorAll('.nav-radio')], views = radios.length ? radios : [null], res = [];

  for (const r of views) {
    if (r) r.checked = true;
    const all = [...document.body.querySelectorAll('*')].filter(visible);
    const inScroller = e => { for (let p = e.parentElement; p && p !== de; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return true; } return false; };

    const wide = all.filter(e => e.getBoundingClientRect().right > de.clientWidth + 1 && !inScroller(e)).slice(0, 3).map(name);

    // Text squeezed into a column too narrow to read: a few characters per line.
    const crushed = all.filter(e => {
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, '');
      if (own.length < 6 || e.closest('svg')) return false;
      const b = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight) || 20;
      return b.width < 56 && b.height > lh * 3;
    }).slice(0, 3).map(e => `${name(e)} "${snippet(e)}"`);

    // A short inline code token (a flag, a name) broken across two lines, usually at a hyphen: "-" / "e".
    const splitCode = all.filter(e => e.tagName === 'CODE' && !e.closest('pre') && (e.textContent || '').trim().length <= 20 && e.getClientRects().length > 1)
      .slice(0, 3).map(e => `"${(e.textContent || '').trim()}"`);

    // Lines cut off inside a box that scrolls or hides overflow, outside the allowed scrollers.
    const clipped = all.filter(e => {
      if (scrollOk(e)) return false;
      const o = getComputedStyle(e).overflowX;
      return (o === 'auto' || o === 'scroll' || o === 'hidden') && e.scrollWidth > e.clientWidth + 2 && (e.textContent || '').trim().length > 0;
    }).slice(0, 3).map(e => `${name(e)} (${e.scrollWidth}px of content in ${e.clientWidth}px)`);

    // A visible panel stretched by its grid or flex row to far more height than its content.
    const stretched = all.filter(e => {
      const p = e.parentElement; if (!p || e.closest('svg, [data-visual] .stage')) return false;   // marks in a drawing are sized by data
      const pd = getComputedStyle(p).display; if (!/grid|flex/.test(pd)) return false;
      const s = getComputedStyle(e);
      const boxed = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderRightWidth) > 0 || parseFloat(s.borderBottomWidth) > 0 || parseFloat(s.borderLeftWidth) > 0;
      if (!boxed) return false;
      const h = e.getBoundingClientRect().height; if (h < 160) return false;
      const range = document.createRange(); range.selectNodeContents(e);
      const content = range.getBoundingClientRect().height;
      return content < h * 0.45 && h - content > 120;
    }).slice(0, 3).map(e => `${name(e)} (${Math.round(e.getBoundingClientRect().height)}px tall)`);

    // Side-by-side cells of very different heights: the short one leaves a large empty area beside the tall one.
    const unbalanced = all.filter(e => {
      if (!/grid|flex/.test(getComputedStyle(e).display)) return false;
      const kids = [...e.children].filter(visible).map(k => ({ k, b: k.getBoundingClientRect() })).filter(x => x.b.width > 120 && !getComputedStyle(x.k).gridRowEnd.startsWith('span'));   // a cell spanning rows sits beside several cells, not one
      for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
        const a = kids[i], c = kids[j];
        if (Math.abs(a.b.top - c.b.top) > 4 || a.b.right > c.b.left + 1 && c.b.right > a.b.left + 1) continue;   // same row, not overlapping
        const range = x => { const r = document.createRange(); r.selectNodeContents(x.k); return r.getBoundingClientRect().height; };
        const ha = range(a), hc = range(c), hi = Math.max(ha, hc), lo = Math.min(ha, hc);
        if (hi - lo > 200 && lo < hi * 0.45) return true;
      }
      return false;
    }).slice(0, 3).map(e => name(e));

    // SVG diagrams: labels clipped by the viewBox, crossed by a connector, spilling out of their box, or overlapping.
    // Works in each <svg>'s user units; assumes labels and shapes aren't inside transformed groups.
    const svgIssues = [];
    for (const svg of document.querySelectorAll('svg')) {
      if (!visible(svg) || !svg.viewBox || !svg.viewBox.baseVal || !svg.viewBox.baseVal.width) continue;
      const vb = svg.viewBox.baseVal, live = el => !el.closest('defs, marker, clipPath, mask');
      const bb = el => { try { return el.getBBox(); } catch { return null; } };
      const hit = (a, b, pad = 0) => a.x + pad < b.x + b.width && b.x + pad < a.x + a.width && a.y + pad < b.y + b.height && b.y + pad < a.y + a.height;
      const texts = [...svg.querySelectorAll('text')].filter(live).map(el => ({ el, b: bb(el), s: (el.textContent || '').trim().slice(0, 28) })).filter(x => x.b && x.b.width > 0 && x.s);
      const lines = [...svg.querySelectorAll('line, path, polyline')].filter(live).map(bb).filter(b => b && (b.width < 4 || b.height < 4) && Math.max(b.width, b.height) > 10);
      const rects = [...svg.querySelectorAll('rect')].filter(e => live(e) && !e.getAttribute('transform')).map(bb).filter(b => b && b.width > 20 && b.height > 14);
      const id = name(svg);
      for (const t of texts) {
        const b = t.b;
        if (b.x < vb.x - 1 || b.y < vb.y - 1 || b.x + b.width > vb.x + vb.width + 1 || b.y + b.height > vb.y + vb.height + 1) svgIssues.push(`${id}: label "${t.s}" is outside the viewBox (clipped)`);
        if (lines.some(l => hit(b, l, 1))) svgIssues.push(`${id}: a connector runs through label "${t.s}"`);
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const box = rects.filter(r => cx > r.x && cx < r.x + r.width && cy > r.y && cy < r.y + r.height).sort((p, q) => p.width * p.height - q.width * q.height)[0];
        if (box && (b.x < box.x + 2 || b.x + b.width > box.x + box.width - 2)) svgIssues.push(`${id}: label "${t.s}" spills out of its box (needs about 12px inside each edge)`);
      }
      // A vertical connector that ends just above a label should point at that label's centre.
      for (const l of lines.filter(l => l.width < 4 && l.height > 10)) {
        const lx = l.x + l.width / 2, end = l.y + l.height;
        if (rects.some(r => Math.abs(r.y - end) < 6 && lx > r.x && lx < r.x + r.width)) continue;   // it lands on a box, not a label
        const below = texts.filter(t => t.b.y >= end - 2 && t.b.y - end < 70 && lx > t.b.x - 40 && lx < t.b.x + t.b.width + 40)
          .sort((p, q) => p.b.y - q.b.y)[0];
        if (below && Math.abs(below.b.x + below.b.width / 2 - lx) > 8) svgIssues.push(`${id}: label "${below.s}" isn't centred under its connector (off by ${Math.round(Math.abs(below.b.x + below.b.width / 2 - lx))}px); use text-anchor="middle" at the connector's x`);
      }
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++)
        if (hit(texts[i].b, texts[j].b, 1)) svgIssues.push(`${id}: labels "${texts[i].s}" and "${texts[j].s}" overlap`);
    }

    res.push({ view: r ? r.id : 'page', sw: de.scrollWidth, cw: de.clientWidth, height: de.scrollHeight, wide, crushed, clipped, stretched, unbalanced, splitCode, svgIssues: [...new Set(svgIssues)].slice(0, 8) });
  }
  parent.postMessage(JSON.stringify({ w: innerWidth, h: innerHeight, t, bg: getComputedStyle(document.body).backgroundColor, res, leadTop, tabs, stats, defaultHeight, scrolledDiagrams }), '*');
});
